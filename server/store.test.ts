import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAllianceTrial, createStoreTrial } from "../scripts/allianceTrial";
import { MAX_STORE_REQUEST_BYTES } from "../src/lib/storeEnquiry";
import { handleAlliance } from "./alliance";
import { handleStore } from "./store";

const redis = "https://redis.example.test";
const resend = "https://api.resend.com/emails";
const env = {
  RESEND_API_KEY: "test-key", ALLIANCE_FROM: "notify@example.test",
  UPSTASH_REDIS_REST_URL: redis, UPSTASH_REDIS_REST_TOKEN: "test-token",
};
const url = "https://example.test/api/store";
const issue = { action: "code", email: "buyer@example.test", _honey: "" };
const enquiry = {
  ...issue, action: "enquire", code: "024680", name: "  Buyer Test  ", company: "  Example Company  ",
  product: "diesel-truck", message: "  请提供报价。\nPlease include delivery.  ", language: "zh",
};
function request(data: unknown, headers: Record<string, string> = {}) {
  return new Request(url, {
    method: "POST", headers: { "content-type": "application/json; charset=utf-8", ...headers },
    body: typeof data === "string" ? data : JSON.stringify(data),
  });
}
const post = (data: unknown) => handleStore(request(data), env);
const http = vi.fn<typeof fetch>();
const endpoints = () => http.mock.calls.map(([endpoint]) => endpoint);
const body = (index: number) => JSON.parse(String(http.mock.calls[index][1]?.body));
function queue(...results: (number | string | null | Response)[]) {
  for (const result of results) http.mockResolvedValueOnce(result instanceof Response ? result : Response.json({ result }));
}
const accepted = () => Response.json({ id: "message-id" });
async function failure(response: Response, status: number, error: string) {
  expect(response.status).toBe(status);
  expect(await response.json()).toEqual({ error });
}

beforeEach(() => {
  http.mockReset();
  vi.stubGlobal("fetch", http);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Store verification and delivery", () => {
  it("emails the code in English, then sends only the verified enquiry to the fixed inbox", async () => {
    queue(1, accepted(), 1);
    const response = await post({ ...issue, email: "  Buyer@Example.Test " });
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ success: true });
    const verification = body(1);
    expect(verification).toEqual({
      from: env.ALLIANCE_FROM, to: issue.email, subject: "Your ASTRAQ enquiry verification code",
      text: expect.stringMatching(/^Enter this code on the ASTRAQ Contact Us page.*\n\n\d{6}\n\nThis code expires in 10 minutes\./),
    });
    const code = verification.text.split("\n\n")[1];
    const [, , , key, id, digest] = body(2);
    expect(key).toMatch(/^store:[a-f0-9]{64}$/);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
    queue(id, 1, accepted());
    const sent = await post({ ...enquiry, code });
    expect(await sent.json()).toEqual({ success: true });
    expect(endpoints()).toEqual([redis, resend, redis, redis, redis, resend]);
    expect(body(3).slice(3)).toEqual([key, digest]);
    expect(body(4).slice(3)).toEqual([key, id]);
    expect(http.mock.calls[5][1]?.headers).toMatchObject({ "Idempotency-Key": "store/" + id });
    expect(body(5)).toEqual({
      from: env.ALLIANCE_FROM, to: "contact@astraq.com.au", reply_to: issue.email,
      subject: "ASTRAQ | buyer@example.test | Buyer Test | Diesel Truck",
      text: [
        "ASTRAQ | Contact Us enquiry", "", "Name: Buyer Test", "Email (verified): buyer@example.test",
        "Company: Example Company", "Product: Diesel Truck", "Language: Chinese",
        "Page: https://www.astraq.com.au/store", "", "Message", enquiry.message.trim(),
      ].join("\n"),
    });
  });

  it.each([undefined, "  "])("allows an optional company and maps the English product label (%s)", async company => {
    queue("verified", 1, accepted());
    expect((await post({ ...enquiry, company, product: "electric-truck", language: "en" })).status).toBe(200);
    expect(body(2).text).toContain("Company: Not provided\nProduct: Electric Truck\nLanguage: English");
  });

  it("separates Store and partner codes and cooldowns but shares hourly limits", async () => {
    queue(1, accepted(), 1, 1, accepted(), 1);
    expect((await post(issue)).status).toBe(200);
    expect((await handleAlliance(request({ action: "code", email: issue.email }), env)).status).toBe(200);
    expect(body(0)[3]).not.toEqual(body(3)[3]);
    expect(body(0).slice(4, 6)).toEqual(body(3).slice(4, 6));
    expect(body(2)[3]).not.toEqual(body(5)[3]);
  });

  it.each([
    { results: [0], status: 429, error: "rateLimit" },
    { results: [Response.json({ error: "unavailable" })], status: 503, error: "unavailable" },
    { results: [1, Response.json({ error: "not accepted" })], status: 502, error: "delivery" },
    { results: [1, accepted(), 0], status: 503, error: "unavailable" },
  ])("stops issuing a code on $error after $results.length calls", async ({ results, status, error }) => {
    queue(...results);
    await failure(await post(issue), status, error);
    expect(endpoints()).toEqual([redis, resend, redis].slice(0, results.length));
  });

  it("never sends on missing credentials, rejected verification or a lost consumption race", async () => {
    await failure(await handleStore(request(enquiry), {}), 503, "unavailable");
    queue(null, "verified", 0);
    await failure(await post(enquiry), 422, "invalidCode");
    await failure(await post(enquiry), 422, "invalidCode");
    expect(endpoints()).toEqual([redis, redis, redis]);
  });

  it.each([200, 502])("consumes the code before sending and never retries unconfirmed delivery (HTTP %s)", async status => {
    queue("verified", 1, Response.json({ error: "provider detail" }, { status }), null);
    await failure(await post(enquiry), 502, "delivery");
    await failure(await post(enquiry), 422, "invalidCode");
    expect(endpoints()).toEqual([redis, redis, resend, redis]);
  });

  it("does not expose provider exception details or retry a failed mail request", async () => {
    queue("verified", 1);
    http.mockRejectedValueOnce(new TypeError("Network error at provider"));
    await failure(await post(enquiry), 502, "delivery");
    expect(endpoints()).toEqual([redis, redis, resend]);
  });
});

describe("Store request validation", () => {
  it.each([
    ["name", "  "], ["name", "Buyer\r\nBcc: x@example.test"], ["name", "a".repeat(121)],
    ["company", "a".repeat(161)], ["company", "Example\nCo"], ["message", "\n "], ["message", "a".repeat(5001)],
    ["email", "bad"], ["email", "buyer@example.test\r\nBcc: x@example.test"], ["email", "a".repeat(250) + "@x.test"],
    ["product", "unknown"], ["product", "constructor"], ["product", "__proto__"], ["language", "unknown"],
    ["code", "12345"], ["code", "abcdef"], ["_honey", "bot"], ["to", "other@example.test"], ["action", "apply"],
  ])("rejects invalid enquiry field %s before verification", async (key, value) => {
    await failure(await post({ ...enquiry, [key]: value }), 400, "validation");
    expect(http).not.toHaveBeenCalled();
  });

  it("rejects malformed, cross-site, non-JSON and invalid code requests without contacting providers", async () => {
    expect((await handleStore(new Request(url), env)).status).toBe(405);
    for (const input of [
      request("{"), request(issue, { "sec-fetch-site": "cross-site" }), request(issue, { "content-type": "text/plain" }),
      request({ ...issue, email: "bad" }), request({ ...issue, _honey: "bot" }), request({ ...issue, language: "zh" }),
      request(issue, { "content-length": String(MAX_STORE_REQUEST_BYTES + 1) }),
    ]) await failure(await handleStore(input, env), 400, "validation");
    expect(http).not.toHaveBeenCalled();
  });

  it("checks actual UTF-8 bytes as well as declared size and accepts exact limits", async () => {
    const raw = JSON.stringify({ ...enquiry, name: "a".repeat(120), company: "b".repeat(160), message: "车".repeat(5000) });
    const full = raw + " ".repeat(MAX_STORE_REQUEST_BYTES - Buffer.byteLength(raw));
    await failure(await post(full + " "), 400, "validation");
    expect(http).not.toHaveBeenCalled();
    queue("verified", 1, accepted());
    expect((await post(full)).status).toBe(200);
  });
});

describe("offline Store trial", () => {
  it("binds the code to the form and email, previews one concurrent winner and denies replay", async () => {
    const store = createStoreTrial();
    const partner = await createAllianceTrial()(request({ action: "code", email: issue.email }));
    const partnerCode = (await partner.json()).trial.code;
    await failure(await store(request({ ...enquiry, code: partnerCode })), 422, "invalidCode");
    const { trial: { code } } = await (await store(request(issue))).json();
    await failure(await store(request(issue)), 429, "rateLimit");
    await failure(await store(request({ ...enquiry, code, email: "other@example.test" })), 422, "invalidCode");
    const submit = () => store(request({ ...enquiry, code }));
    const results = await Promise.all([submit(), submit()]);
    expect(results.map(r => r.status).sort()).toEqual([200, 422]);
    expect(await results.find(r => r.ok)!.json()).toEqual({
      success: true, trial: { to: "contact@astraq.com.au", text: expect.stringContaining(enquiry.message.trim()) },
    });
    await failure(await submit(), 422, "invalidCode");
    expect(http).not.toHaveBeenCalled();
  });

  it.each([[4, 0, 200], [5, 0, 422], [0, 600_000, 422]])(
    "checks the code after %i mistakes and %i ms", async (attempts, elapsed, expected) => {
      vi.useFakeTimers();
      const store = createStoreTrial();
      const { trial: { code } } = await (await store(request(issue))).json();
      const wrong = code === "000000" ? "999999" : "000000";
      for (let i = 0; i < attempts; i++) await failure(await store(request({ ...enquiry, code: wrong })), 422, "invalidCode");
      vi.advanceTimersByTime(elapsed);
      expect((await store(request({ ...enquiry, code }))).status).toBe(expected);
      expect(http).not.toHaveBeenCalled();
    },
  );
});
