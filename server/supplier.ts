import { z } from "zod";
import { noticeVersion } from "../src/i18n/supplierNotice.js";
import { companyErrors, type CompanyDetails } from "../src/lib/supplierApplication.js";
import { categoriesFor, validSelections } from "../src/lib/supplierCategories.js";
import { PASSWORD_INPUT_LIMIT } from "../src/lib/supplierPassword.js";
import { countriesFor, currenciesFor } from "../src/lib/supplierRegions.js";
import { emptySurvey, isSurveySlotAllowed, parseSurvey, surveyComplete } from "../src/lib/supplierSurvey.js";
import { SUPPLIER_BODY_LIMIT, type SupplierRecord, type SupplierSummary } from "../src/lib/supplierWorkspace.js";
import { AuthError, createSupplierAuth, type AuthUser } from "./supplierAuth.js";
import { supplierReviewEmail } from "./supplierReviewEmail.js";
import { redisDirectory, SupplierCapacityError, type SupplierDirectory } from "./supplierStore.js";

export type SupplierEmail = { subject: string; text: string; html?: string };

type Services = {
  secret: string;
  admins: string[];
  local: boolean;
  store: SupplierDirectory;
  send: (email: string, message: SupplierEmail) => Promise<void>;
};

const field = (size: number) => z.string().trim().min(1).max(size).regex(/^[^\x00-\x1f\x7f]+$/);
const registration = z.strictObject({
  country: z.string().refine(code => countriesFor("en").some(item => item.value === code)),
  currency: z.string().refine(code => currenciesFor("en").some(item => item.value === code)),
  company: field(254), registration: field(64),
  type: z.enum(["parts", "indirect"]), models: z.array(z.enum(["AT01D", "AT01E"])).max(2),
  categories: z.array(field(150)).min(1).max(300), products: z.string().trim().max(1000),
  name: field(254), phone: field(32), email: z.string().trim().max(254).toLowerCase().pipe(z.email()),
}).refine((company: CompanyDetails) =>
  !Object.keys(companyErrors(company, "en")).length &&
  new Set(company.models).size === company.models.length &&
  validSelections(company.categories, categoriesFor(company.type, company.models)).length === company.categories.length
);

const revision = z.number().int().nonnegative();
const id = z.string().regex(/^[a-f0-9]{64}$/);
const password = z.string().max(PASSWORD_INPUT_LIMIT);
const credentials = { email: z.string(), password };
const locale = z.enum(["en", "zh"]).default("en");
// Exact entitlement depends on the saved product IDs and the supplier type.
const slot = z.string().regex(/^[a-z][a-z0-9-]{0,31}$/);
const payload = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("session") }),
  z.strictObject({ action: z.literal("code"), email: z.string(), purpose: z.enum(["register", "reset"]), locale }),
  z.strictObject({ action: z.literal("register"), company: registration, code: z.string(), password,
    noticeVersion: z.string(), agreed: z.literal(true), locale }),
  z.strictObject({ action: z.literal("login"), ...credentials }),
  z.strictObject({ action: z.literal("reset"), ...credentials, code: z.string() }),
  z.strictObject({ action: z.literal("logout") }),
  z.strictObject({ action: z.literal("directory"), offset: z.number().int().min(0).max(1_000_000) }),
  z.strictObject({ action: z.literal("record"), id: id.optional() }),
  z.strictObject({ action: z.literal("save"), id, revision, survey: z.unknown(), submit: z.boolean() }),
  z.strictObject({ action: z.literal("upload"), id, revision, slot, file: z.strictObject({
    name: field(255), content: z.string().max(2_796_204),
  }).nullable() }),
  z.strictObject({ action: z.literal("download"), id, revision, slot }),
  z.strictObject({ action: z.literal("review"), id, revision,
    decision: z.enum(["approved", "rejected", "returned"]), feedback: z.string().trim().max(1500) }),
]);

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const fail = (error: string, status = 400) => Response.json({ error }, { status, headers });
const ok = (data: object = { success: true }, cookie?: string) =>
  Response.json(data, { headers: cookie ? { ...headers, "Set-Cookie": cookie } : headers });

function checkFile(slot: string, { name, content }: { name: string; content: string }) {
  if (/[\\/:*?"<>|\u202a-\u202e\u2066-\u2069]/.test(name)) return false;
  const bytes = Buffer.from(content, "base64");
  if (bytes.length < 10 || bytes.length > 2 * 1024 * 1024 || bytes.toString("base64") !== content) return false;
  if (/\.pdf$/i.test(name)) return !slot.endsWith("-photo") &&
    bytes.subarray(0, 5).toString() === "%PDF-" && bytes.subarray(-1024).includes("%%EOF");
  if (slot.endsWith("-sheet")) return false;
  if (/\.jpe?g$/i.test(name)) return bytes.subarray(0, 3).toString("hex") === "ffd8ff" && bytes.subarray(-2).toString("hex") === "ffd9";
  return /\.png$/i.test(name) && bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
    && bytes.subarray(-8).toString("hex") === "49454e44ae426082";
}

type Application = Omit<SupplierRecord, "id" | "createdAt" | "noticeVersion" | "company">;
type ReviewLog = { reviewer: string; at: string; decision: string; feedback: string };
type Stored = Application & { reviews: ReviewLog[] };
function application(raw: string | null, owner: AuthUser): Stored {
  return raw === null ? {
    revision: 0, status: "draft", feedback: "", files: [], reviews: [],
    survey: emptySurvey(owner.company!.type), updatedAt: owner.createdAt,
  } : JSON.parse(raw);
}
function summary(owner: AuthUser, data: Stored): SupplierSummary {
  return { id: owner.id, company: owner.company!, createdAt: owner.createdAt,
    updatedAt: data.updatedAt, revision: data.revision, status: data.status };
}
function record(owner: AuthUser, data: Stored): SupplierRecord {
  const { reviews: _reviews, ...rest } = data;
  return { ...summary(owner, data), ...rest, noticeVersion: owner.noticeVersion };
}

export async function processSupplier(request: Request, services: () => Services): Promise<Response> {
  if (request.method !== "POST") return fail("invalid", 405);
  const origin = new URL(request.url).origin;
  const site = request.headers.get("sec-fetch-site");
  if (request.headers.get("origin") !== origin || (site && site !== "same-origin") ||
    request.headers.get("x-astraq-portal") !== "1" ||
    request.headers.get("content-type")?.split(";")[0] !== "application/json") return fail("forbidden", 403);
  if (Number(request.headers.get("content-length")) > SUPPLIER_BODY_LIMIT) return fail("file", 413);
  const buffer = await request.arrayBuffer().catch(() => null);
  if (!buffer || buffer.byteLength > SUPPLIER_BODY_LIMIT) return fail("invalid", 413);
  let body: unknown;
  try { body = JSON.parse(new TextDecoder().decode(buffer)); } catch { return fail("invalid"); }
  const parsed = payload.safeParse(body);
  if (!parsed.success) return fail("invalid");
  const data = parsed.data;
  try {
    const cfg = services();
    const { store, local } = cfg;
    let testCode: string | undefined;
    const auth = createSupplierAuth({
      ...cfg, ip: local ? "local" : request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim()
        || request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown",
      mail: async (email, purpose, code) => {
        if (local) { testCode = code; return; }
        const zh = data.action === "code" && data.locale === "zh";
        const title = purpose === "register" ? (zh ? "供应商注册" : "Supplier registration")
          : (zh ? "重设密码" : "Password reset");
        await cfg.send(email, {
          subject: "ASTRAQ | " + title,
          text: zh
            ? title + "验证码为 " + code + "，10 分钟内有效。请勿转发。如非本人操作，请忽略此邮件。"
            : "Your verification code for " + title + " is " + code + ". It expires in 10 minutes. Do not share it. Ignore this email if you did not request it.",
        });
      },
    });
    switch (data.action) {
      case "code":
        await auth.issue(data.email, data.purpose);
        return ok(local ? { testCode } : { success: true });
      case "register": {
        if (data.noticeVersion !== noticeVersion) return fail("notice");
        const session = await auth.register(data.company, data.password, data.code, data.noticeVersion);
        return ok({ success: true }, session.cookie);
      }
      case "login":
        return ok({ success: true }, (await auth.login(data.email, data.password)).cookie);
      case "logout":
        return ok({ success: true }, await auth.logout(request));
      case "reset":
        await auth.reset(data.email, data.password, data.code);
        return ok();
    }

    const user = await auth.current(request);
    if (data.action === "session") return ok({ local, user: user && { email: user.email, role: user.role } });
    if (!user) return fail("unauthorised", 401);
    const admin = user.role === "admin";
    if (data.action === "directory") {
      if (!admin) return fail("forbidden", 403);
      const ids = await store.listAccounts(data.offset, 21);
      const rows = await Promise.all(ids.slice(0, 20).map(async key => {
        const [account, raw] = await Promise.all([auth.userById(key), store.get("survey:" + key)]);
        if (!account?.company || account.role !== "supplier") return null;
        return summary(account, application(raw, account));
      }));
      return ok({ rows: rows.filter(Boolean), next: ids.length > 20 ? data.offset + 20 : null });
    }

    if (!admin && data.id && data.id !== user.id) return fail("forbidden", 403);
    const owner = admin ? (data.id && await auth.userById(data.id)) : user;
    if (!owner || owner.role !== "supplier" || !owner.company) return fail("forbidden", 403);
    const type = owner.company.type;
    const key = "survey:" + owner.id;
    const raw = await store.get(key);
    const current = application(raw, owner);
    const editable = current.status === "draft" || current.status === "returned";
    if (admin && editable) return fail("forbidden", 403);
    // Normalise legacy product rows only when the questionnaire is accessed.
    // An unreadable survey must not be overwritten or block the entire directory.
    const restored = parseSurvey(current.survey);
    if (!restored) return fail("unavailable", 503);
    current.survey = restored;
    if (data.action === "record") return ok(record(owner, current));
    if (current.revision !== data.revision) return fail("conflict", 409);

    const now = new Date().toISOString();
    const next = { ...current, updatedAt: now, revision: current.revision + 1 };
    let attachment: { key: string; value: string | null } | undefined;
    if (data.action === "upload" || data.action === "download") {
      if ((raw === null && data.slot.startsWith("product-")) ||
          !isSurveySlotAllowed(type, current.survey, data.slot)) return fail("invalid");
      const fileKey = "file:" + owner.id + ":" + data.slot;
      const existing = current.files.find(file => file.slot === data.slot);
      if (data.action === "download") {
        if (!existing) return fail("file", 404);
        const content = await store.get(fileKey);
        // Do not return a newly replaced draft after the initial authorisation check.
        if (!content || await store.get(key) !== raw) return fail("conflict", 409);
        return ok({ name: existing.name, content });
      }
      if (admin || !editable) return fail("forbidden", 403);
      if (data.file && !checkFile(data.slot, data.file)) return fail("file");
      if (await store.increment("uploads:" + user.id, 3600) > 30) return fail("rateLimit", 429);
      next.files = current.files.filter(file => file.slot !== data.slot);
      if (data.file) next.files.push({ slot: data.slot, name: data.file.name,
        size: Buffer.byteLength(data.file.content, "base64"), uploadedAt: now });
      attachment = { key: fileKey, value: data.file?.content ?? null };
    } else if (data.action === "save") {
      if (admin || !editable) return fail("forbidden", 403);
      const survey = parseSurvey(data.survey);
      // Removing a product requires deleting its files first. A reorder keeps the same IDs.
      if (!survey || current.files.some(file => !isSurveySlotAllowed(type, survey, file.slot))) return fail("invalid");
      next.survey = survey;
      if (data.submit) {
        if (!surveyComplete(survey, owner.company, next.files)) return fail("incomplete", 422);
        next.status = "submitted";
        next.submittedAt = now;
        next.reviewedAt = undefined;
        next.feedback = "";
      }
    } else {
      if (!admin || (current.status !== "submitted" && data.decision !== "returned")) return fail("forbidden", 403);
      if (data.decision !== "approved" && !data.feedback) return fail("invalid");
      next.status = data.decision;
      next.feedback = data.feedback;
      next.reviewedAt = now;
      next.reviews = [...current.reviews, { reviewer: user.id, at: now, decision: data.decision, feedback: data.feedback }];
    }
    if (!await store.commit(key, raw, JSON.stringify(next), attachment)) return fail("conflict", 409);
    if (data.action === "review") {
      let notified = false;
      if (!local) {
        try {
          await cfg.send(owner.email, supplierReviewEmail(data.decision));
          notified = true;
        } catch { /* The decision is already committed. Report delivery separately. */ }
      }
      return ok({ notified, summary: summary(owner, next) });
    }
    return ok(record(owner, next));
  } catch (error) {
    if (error instanceof SupplierCapacityError) return fail("capacity", 507);
    if (error instanceof AuthError) {
      return fail(error.code, error.code === "rateLimit" ? 429 : error.code === "unavailable" ? 503 : 400);
    }
    return fail("unavailable", 503);
  }
}

export function handleSupplier(request: Request, env: Record<string, string | undefined>) {
  return processSupplier(request, () => {
    const [url, token] = env.KV_REST_API_URL && env.KV_REST_API_TOKEN
      ? [env.KV_REST_API_URL, env.KV_REST_API_TOKEN]
      : [env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN];
    const key = env.RESEND_API_KEY;
    const from = env.ALLIANCE_FROM;
    const secret = env.SUPPLIER_SECRET;
    const admins = env.SUPPLIER_ADMIN_EMAILS?.split(",").map(email => email.trim().toLowerCase()).filter(Boolean);
    if ((env.VERCEL_ENV && env.VERCEL_ENV !== "production") ||
        !url?.startsWith("https://") || !token || !secret || !key || !from ||
        !admins?.length || admins.some(email => !z.email().safeParse(email).success) ||
        new URL(request.url).protocol !== "https:") throw new Error("Supplier configuration unavailable");
    return {
      secret, admins, store: redisDirectory(url, token, secret), local: false,
      async send(to, { subject, text, html }) {
        const result = await fetch("https://api.resend.com/emails", {
          method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
          body: JSON.stringify({ from, to, subject, text, html }), signal: AbortSignal.timeout(12000), redirect: "error",
        });
        if (!result.ok || !(await result.json())?.id) throw new Error("Mail delivery failed");
      },
    };
  });
}
