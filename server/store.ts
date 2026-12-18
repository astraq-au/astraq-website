import { z } from "zod";
import {
  MAX_STORE_REQUEST_BYTES, productNames, STORE_ENQUIRY_EMAIL, STORE_ENQUIRY_PAGE_URL,
  type StoreError,
} from "../src/lib/storeEnquiry.js";
import { ServiceError, storeServices, type Mail, type StoreServices } from "./allianceServices.js";

const common = {
  email: z.string().trim().max(254).toLowerCase().pipe(z.email()),
  _honey: z.literal("").optional(),
};
const line = (max: number) => z.string().trim().max(max).regex(/^[^\x00-\x1f\x7f\u2028\u2029]*$/);
const enquiry = z.strictObject({
  ...common,
  action: z.literal("enquire"),
  code: z.string().regex(/^\d{6}$/),
  name: line(120).min(1),
  company: line(160).optional().default(""),
  product: z.enum(Object.keys(productNames) as (keyof typeof productNames)[]),
  message: z.string().trim().min(1).max(5000),
  language: z.enum(["en", "zh"]),
});
const storeRequest = z.discriminatedUnion("action", [
  z.strictObject({ ...common, action: z.literal("code") }),
  enquiry,
]);

function verificationEmail(to: string, code: string): Mail {
  return {
    to,
    subject: "Your ASTRAQ enquiry verification code",
    text: [
      "Enter this code on the ASTRAQ Contact Us page to send your enquiry.",
      code,
      "This code expires in 10 minutes. Do not share it with anyone.",
      "If you did not request this code, please ignore this email.",
    ].join("\n\n"),
  };
}

function enquiryEmail(data: z.infer<typeof enquiry>): Mail {
  const product = productNames[data.product];
  return {
    to: STORE_ENQUIRY_EMAIL,
    reply_to: data.email,
    subject: ["ASTRAQ", data.email, data.name, product].join(" | "),
    text: [
      "ASTRAQ | Contact Us enquiry", "",
      "Name: " + data.name,
      "Email (verified): " + data.email,
      "Company: " + (data.company || "Not provided"),
      "Product: " + product,
      "Language: " + (data.language === "zh" ? "Chinese" : "English"),
      "Page: " + STORE_ENQUIRY_PAGE_URL,
      "", "Message", data.message,
    ].join("\n"),
  };
}

const headers = { "Cache-Control": "no-store" };
function failure(error: StoreError) {
  const status = { validation: 400, invalidCode: 422, rateLimit: 429, unavailable: 503, delivery: 502 };
  return Response.json({ error }, { status: status[error], headers });
}

export function handleStore(request: Request, env: Record<string, string | undefined>) {
  return processStore(request, () => storeServices(env));
}

export async function processStore(request: Request, getService: () => StoreServices) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json" || request.headers.get("sec-fetch-site") === "cross-site") {
    return failure("validation");
  }
  if (Number(request.headers.get("content-length")) > MAX_STORE_REQUEST_BYTES) return failure("validation");
  const body = await request.arrayBuffer().catch(() => null);
  if (!body || body.byteLength > MAX_STORE_REQUEST_BYTES) return failure("validation");
  let payload: unknown;
  try {
    payload = JSON.parse(new TextDecoder().decode(body));
  } catch {
    return failure("validation");
  }
  const parsed = storeRequest.safeParse(payload);
  if (!parsed.success) return failure("validation");
  const data = parsed.data;
  try {
    const service = getService();
    if (data.action === "code") {
      const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
      await service.issue(data.email, ip, code => service.mail(verificationEmail(data.email, code)));
    } else {
      const id = await service.verify(data.email, data.code);
      // Only one request can consume this ID, even if submissions arrive simultaneously.
      await service.consume(data.email, id);
      await service.mail(enquiryEmail(data), id);
    }
    return Response.json({ success: true }, { headers });
  } catch (error) {
    if (error instanceof ServiceError) {
      const { code } = error;
      if (code === "rateLimit" || code === "invalidCode" || code === "unavailable") return failure(code);
    }
    return failure("delivery");
  }
}
