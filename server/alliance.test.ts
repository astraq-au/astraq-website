import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleAlliance } from "./alliance";
import { createAllianceTrial } from "../scripts/allianceTrial";
import { postAlliance } from "../src/lib/allianceClient";
import { ALLIANCE_API } from "../src/lib/alliance";

const redis = "https://redis.example.test";
const resend = "https://api.resend.com/emails";
const env = {
  RESEND_API_KEY: "test-key",
  ALLIANCE_FROM: "partners@example.test",
  UPSTASH_REDIS_REST_URL: redis,
  UPSTASH_REDIS_REST_TOKEN: "test-token",
};
const codeRequest = { action: "code", email: "applicant@example.test", language: "zh" };
const jpeg = (slot: string, id: number, size = 105) => new File([
  new Uint8Array([0xff, 0xd8, 0xff]), new Uint8Array(size - 5).fill(id), new Uint8Array([0xff, 0xd9]),
], slot + ".jpg", { type: "image/jpeg" });
const images = {
  registration: jpeg("registration", 1), licence: jpeg("licence", 2), frontage: jpeg("frontage", 3),
  site: jpeg("site", 4), workshop: jpeg("workshop", 5),
};
const pdf = readFileSync(new URL("../public/specifications/AT01D-specification.pdf", import.meta.url));
const docx = readFileSync(new URL("../public/specifications/AT01D-specification.docx", import.meta.url));
const wordType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const excelType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const application = {
  ...codeRequest, action: "apply", code: "024680", business: "Example Truck Repairs",
  abn: "12 345 678 901", contact: "Alex Smith", phone: "+61 2 5550 0100",
  state: "NSW", address: "1 Example St, Sydney NSW 2000", gst: "Registered since July 2021", repairs: "both",
  truckBrands: "ASTRAQ", partsBrands: "Example Parts", charging: "no", electrician: "yes",
  consent: "yes", ...images,
};

function makeRequest(data: Record<string, string | File | undefined>) {
  let body: FormData | string;
  if (data.action === "apply" || data.action === "part") {
    body = new FormData();
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) body.append(key, value);
    }
  } else {
    body = JSON.stringify(data);
  }
  return new Request("https://example.test/api/alliance", {
    method: "POST", body,
    headers: typeof body === "string" ? { "Content-Type": "application/json" } : undefined,
  });
}

function post(data: Record<string, string | File | undefined>, config: Partial<typeof env> = env) {
  return handleAlliance(makeRequest(data), config);
}

const http = vi.fn<typeof fetch>();
beforeEach(() => {
  http.mockReset();
  vi.stubGlobal("fetch", http);
});
afterEach(() => { vi.unstubAllGlobals(); });

// The first Redis call authorises the send. Only accepted emails get a Redis update.
function allowSend(result: number | string, mailResponse = Response.json({ id: "message-id" })) {
  http.mockResolvedValueOnce(Response.json({ result }))
    .mockResolvedValueOnce(mailResponse)
    .mockResolvedValueOnce(Response.json({ result: 1 }));
}
const endpoints = () => http.mock.calls.map(([url]) => url);
const mail = () => JSON.parse(String(http.mock.calls[1][1]?.body));

describe("local application trial", () => {
  it("previews one verified submission without sending either message or enabling the live route", async () => {
    const trial = createAllianceTrial();
    const { trial: { code } } = await (await trial(makeRequest(codeRequest))).json();
    expect(code).toMatch(/^\d{6}$/);
    const data = { ...application, code };
    expect((await post(data, {})).status).toBe(503);
    expect((await trial(makeRequest({ ...data, email: "other@example.test" }))).status).toBe(422);
    const result = await (await trial(makeRequest(data))).json();
    expect(result.trial.to).toBe("info@astraq.com.au");
    expect(result.trial.text).toContain(application.business);
    expect(result.trial.files).toEqual(Object.values(images).map(file => file.name));
    expect(result.trial).not.toHaveProperty("code");
    expect((await trial(makeRequest(data))).status).toBe(422);
    expect(http).not.toHaveBeenCalled();
  });

  it("rejects rapid reissues and expired test codes", async () => {
    vi.useFakeTimers();
    try {
      const trial = createAllianceTrial();
      const result = await (await trial(makeRequest(codeRequest))).json();
      expect((await trial(makeRequest(codeRequest))).status).toBe(429);
      vi.advanceTimersByTime(600_000);
      expect((await trial(makeRequest({ ...application, code: result.trial.code }))).status).toBe(422);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("service partner applications", () => {
  it.each([undefined, "zh", "en", "es", "ar", "fr", "pt", "vi"])(
    "emails the applicant an English verification code for page language %s",
    async language => {
      allowSend(1);
      const response = await post({ ...codeRequest, email: "  Applicant@Example.Test ", language });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ success: true });
      expect(endpoints()).toEqual([redis, resend, redis]);
      const message = mail();
      expect(message).toMatchObject({
        from: env.ALLIANCE_FROM, to: codeRequest.email,
        subject: "Your ASTRAQ service partner verification code",
      });
      expect(message.text.split("\n\n")).toEqual([
        "Use this code to verify your email address for your ASTRAQ service partner application.",
        expect.stringMatching(/^\d{6}$/),
        "This code expires in 10 minutes. Do not share it with anyone.",
        "If you did not request this code, please ignore this email.",
      ]);
    },
  );

  it("rejects invalid email addresses before requesting a code", async () => {
    const response = await post({ ...codeRequest, email: "bad-address" });
    expect(response.status).toBe(400);
    expect(http).not.toHaveBeenCalled();
  });

  it("sends all verified application details and images to the fixed inbox", async () => {
    allowSend("verification-id");
    const response = await post(application);
    expect(await response.json()).toEqual({ success: true });
    expect(endpoints()).toEqual([redis, resend, redis]);
    expect(http.mock.calls[1][1]?.headers).toMatchObject({ "Idempotency-Key": "alliance/verification-id" });
    const message = mail();
    expect(message).toMatchObject({
      to: "info@astraq.com.au", reply_to: application.email, from: env.ALLIANCE_FROM,
      subject: expect.stringContaining(application.business),
    });
    expect(message.attachments).toEqual(await Promise.all(Object.values(images).map(async file => ({
      filename: file.name, content: Buffer.from(await file.arrayBuffer()).toString("base64"),
    }))));
    for (const detail of [
      application.business, "ABN: " + application.abn, application.contact, application.phone, application.email,
      "New South Wales (NSW)", application.address, "GST: " + application.gst, "Diesel and electric trucks",
      "Truck brands serviced: ASTRAQ", application.partsBrands, "Charging or battery swap equipment: No",
      "Licensed electrician on staff: Yes", "Language: zh", "Consent: Yes",
    ]) expect(message.text).toContain(detail);
    expect(message.text).not.toContain(application.code);
  });

  it("delivers the original PDF and Word bytes alongside workshop photos", async () => {
    allowSend("verification-id");
    const response = await post({
      ...application,
      registration: new File([pdf], "registration.pdf", { type: "application/pdf" }),
      licence: new File([docx], "licence.docx", { type: wordType }),
    });
    expect(response.status).toBe(200);
    const message = mail();
    expect(message.to).toBe("info@astraq.com.au");
    expect(message.attachments).toHaveLength(5);
    expect(message.attachments).toEqual(expect.arrayContaining([
      { filename: "registration.pdf", content: pdf.toString("base64") },
      { filename: "licence.docx", content: docx.toString("base64") },
      ...["frontage.jpg", "site.jpg", "workshop.jpg"].map(filename => expect.objectContaining({ filename })),
    ]));
  });

  it("accepts an ACN instead of an ABN for a diesel-only workshop without an electrician", async () => {
    allowSend("verification-id");
    const response = await post({
      ...application, abn: "001 234 567", repairs: "diesel", charging: "no", electrician: "no",
      licence: undefined,
    });
    expect(response.status).toBe(200);
    const message = mail();
    expect(message.to).toBe("info@astraq.com.au");
    expect(message.attachments).toHaveLength(4);
    expect(message.text).toContain("ACN: 001 234 567");
    expect(message.text).not.toContain("ABN:");
    expect(message.text).toContain("Repair expertise: Diesel trucks");
    expect(message.text).toContain("Licensed electrician on staff: No");
  });

  it.each([
    ["12345678901", "ABN"],
    ["001234567", "ACN"],
  ])("identifies an unspaced business number %s as %s", async (abn, kind) => {
    allowSend("verification-id");
    expect((await post({ ...application, abn })).status).toBe(200);
    expect(mail().text).toContain(kind + ": " + abn);
  });

  it.each([
    { abn: undefined }, { abn: "" }, { abn: "   " }, { abn: "12345678" },
    { abn: "1234567890" }, { abn: "123456789012" }, { abn: "123 45A 789" },
    { abn: "12 345 678 901 001 234 567" },
    { state: "CA" }, { email: "invalid" }, { contact: " " }, { abn: "123" }, { phone: "123" },
    { gst: "   " }, { gst: "a".repeat(81) },
    { business: "Example\r\nBcc: other@example.test" }, { repairs: "unknown" }, { consent: "no" },
    { code: "123" }, { to: "other@example.test" },
  ])("rejects invalid application data before verification: %j", async fields => {
    const response = await post({ ...application, ...fields });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "validation" });
    expect(http).not.toHaveBeenCalled();
  });

  it.each(Object.keys(images))("requires the %s file", async key => {
    const response = await post({ ...application, [key]: undefined });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "file" });
    expect(http).not.toHaveBeenCalled();
  });

  it.each([
    { reason: "fake JPEG", registration: new File([new Uint8Array(150)], "registration.jpg", { type: "image/jpeg" }) },
    { reason: "fake PDF", registration: new File(["Not a PDF"], "registration.pdf", { type: "application/pdf" }) },
    { reason: "PDF renamed to Word", registration: new File([pdf], "registration.docx", { type: wordType }) },
    { reason: "Word renamed to Excel", registration: new File([docx], "registration.xlsx", { type: excelType }) },
    { reason: "unsupported type", registration: new File(["text"], "registration.txt", { type: "text/plain" }) },
  ])("rejects $reason before verification", async ({ registration }) => {
    const response = await post({ ...application, registration });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "file" });
    expect(http).not.toHaveBeenCalled();
  });

  it("rejects a single file of 10,000,001 bytes before verification", async () => {
    const response = await post({ ...application, site: jpeg("site", 4, 10_000_001) });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "fileSize" });
    expect(http).not.toHaveBeenCalled();
  });

  describe("multipart uploads", () => {
    const upload = "0123456789abcdef0123456789abcdef";
    const part = {
      action: "part", upload, email: application.email, code: application.code,
      index: "1", bytes: new File([new Uint8Array([0xd9])], "part"),
    };
    const manifest = {
      ...application, upload, registration: "pdf:3999601", licence: "jpg:100",
      frontage: "jpg:100", site: "jpg:100", workshop: "jpg:100",
    };

    it.each([false, true])("reassembles mixed files only if the encrypted parts are intact (damaged: %s)", async damaged => {
      // Exercise the browser transport and the server together. Only provider I/O is mocked.
      const staged = new Map<string, string>();
      const lengths: number[] = [];
      const sent: string[] = [];
      http.mockImplementation(async (url, init) => {
        if (url === ALLIANCE_API) {
          const request = new Request("https://example.test" + url, init);
          lengths.push((await request.clone().arrayBuffer()).byteLength);
          return handleAlliance(request, env);
        }
        const body = JSON.parse(String(init?.body));
        if (url === resend) {
          sent.push(...body.attachments.map((item: { content: string }) => item.content));
          return Response.json({ id: "message-id" });
        }
        const [, , , key, batch, encrypted] = body;
        if (!key.startsWith("alliance:part:")) return Response.json({ result: "verification-id" });
        const partKey = key + batch;
        if (encrypted) {
          staged.set(partKey, encrypted);
          return Response.json({ result: 1 });
        }
        const bytes = Buffer.from(staged.get(partKey)!, "base64");
        staged.delete(partKey);
        if (damaged) bytes[20] ^= 1;
        return Response.json({ result: bytes.toString("base64") });
      });
      const form = new FormData();
      const files = {
        ...images,
        registration: new File([pdf], "registration.pdf"),
        licence: new File([docx], "licence.docx"),
        frontage: jpeg("frontage", 3, 2_500_000),
      };
      for (const [name, value] of Object.entries({ ...application, ...files })) form.set(name, value);
      expect(await postAlliance(form)).toBe(damaged ? "upload" : null);
      expect(lengths).toHaveLength(3);
      expect(Math.max(...lengths)).toBeLessThan(4_100_000);
      expect(staged.size).toBe(0);
      if (damaged) expect(sent).toHaveLength(0);
      else expect(sent).toEqual(await Promise.all(Object.values(files).map(async file =>
        Buffer.from(await file.arrayBuffer()).toString("base64")
      )));
    });

    it("rejects 20,000,001 bytes across files before retrieving any parts", async () => {
      http.mockResolvedValueOnce(Response.json({ result: "verification-id" }));
      const response = await post({
        ...manifest, registration: "pdf:10000000", licence: "docx:9999701",
      });
      expect(response.status).toBe(413);
      expect(await response.json()).toEqual({ error: "totalSize" });
      expect(endpoints()).toEqual([redis]);
    });

    it("rejects a 4,000,001-byte part before verification", async () => {
      const response = await post({ ...part, bytes: new File([new Uint8Array(4_000_001)], "part") });
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: "validation" });
      expect(http).not.toHaveBeenCalled();
    });

    it.each(["-1", "1.5", "5", "abc"])("rejects invalid part index %s", async index => {
      const response = await post({ ...part, index });
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: "validation" });
      expect(http).not.toHaveBeenCalled();
    });

    it("never stores a part when the verification code is wrong", async () => {
      http.mockResolvedValueOnce(Response.json({ result: null }));
      const response = await post(part);
      expect(response.status).toBe(422);
      expect(await response.json()).toEqual({ error: "invalidCode" });
      expect(endpoints()).toEqual([redis]);
    });

    it("does not email an incomplete upload or consume the verification code", async () => {
      // Only the final byte of a two-part upload reached the store.
      http.mockResolvedValueOnce(Response.json({ result: "verification-id" }))
        .mockResolvedValueOnce(Response.json({ result: 1 }));
      expect((await post(part)).status).toBe(200);
      const encrypted = JSON.parse(String(http.mock.calls[1][1]?.body)).at(-1);
      http.mockResolvedValueOnce(Response.json({ result: "verification-id" }))
        .mockResolvedValueOnce(Response.json({ result: null }))
        .mockResolvedValueOnce(Response.json({ result: encrypted }));
      const response = await post(manifest);
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ error: "upload" });
      expect(endpoints()).toEqual([redis, redis, redis, redis, redis]);
    });
  });

  it("never forwards an application with an incorrect or expired code", async () => {
    http.mockResolvedValueOnce(Response.json({ result: null }));
    const response = await post(application);
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ error: "invalidCode" });
    expect(endpoints()).toEqual([redis]);
  });

  it("does not send another code when rate limited", async () => {
    http.mockResolvedValueOnce(Response.json({ result: 0 }));
    expect((await post(codeRequest)).status).toBe(429);
    expect(endpoints()).toEqual([redis]);
  });

  it.each([200, 502])("does not consume the code if email delivery lacks acceptance (HTTP %s)", async status => {
    allowSend("verification-id", Response.json({ error: "not accepted" }, { status }));
    const response = await post(application);
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "delivery" });
    expect(endpoints()).toEqual([redis, resend]);
  });

  it("does not save a code when the verification email fails", async () => {
    allowSend(1, Response.json({ error: "not accepted" }, { status: 400 }));
    const response = await post(codeRequest);
    expect(await response.json()).toEqual({ error: "delivery" });
    expect(endpoints()).toEqual([redis, resend]);
  });

  it("fails closed without server credentials", async () => {
    const response = await post(codeRequest, {});
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "unavailable" });
    expect(http).not.toHaveBeenCalled();
  });
});
