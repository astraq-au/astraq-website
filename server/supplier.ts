import { randomUUID } from "node:crypto";
import { z } from "zod";
import { noticeVersion } from "../src/i18n/supplierNotice.js";
import { companyErrors, type CompanyDetails } from "../src/lib/supplierApplication.js";
import { categoriesFor, validSelections } from "../src/lib/supplierCategories.js";
import { PASSWORD_INPUT_LIMIT } from "../src/lib/supplierPassword.js";
import { validRegionChoice } from "../src/lib/supplierRegions.js";
import { emptySurvey, isSurveySlotAllowed, parseSurvey, surveyComplete } from "../src/lib/supplierSurvey.js";
import { SUPPLIER_BODY_LIMIT, type SupplierRecord, type SupplierSummary } from "../src/lib/supplierWorkspace.js";
import { AuthError, createSupplierAuth, procurementInbox, superAdminEmail, type AuthUser } from "./supplierAuth.js";
import { adminDirectory } from "./supplierAdmins.js";
import { supplierReviewEmail } from "./supplierReviewEmail.js";
import { supplierCodeEmail, supplierSubmissionEmail } from "./supplierEmails.js";
import { partIndex, precedingKeys, receiveFile, uploadFile } from "./supplierTransfers.js";
import { redisDirectory, SupplierCapacityError, type FileChange, type SupplierDirectory } from "./supplierStore.js";

export type SupplierEmail = { subject: string; text: string; html?: string };

type Services = {
  secret: string;
  admins: string[];
  local: boolean;
  store: SupplierDirectory;
  send: (email: string, message: SupplierEmail, deliveryKey?: string) => Promise<void>;
};

const field = (size: number) => z.string().trim().min(1).max(size).regex(/^[^\x00-\x1f\x7f]+$/);
const registration = z.strictObject({
  country: z.string().refine(code => validRegionChoice("country", code)),
  currency: z.string().refine(code => validRegionChoice("currency", code)),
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
const decision = z.enum(["approved", "rejected", "returned"]);
const reviewEvent = z.object({
  at: z.iso.datetime({ offset: true }), decision, reviewer: id.optional().catch(undefined),
});
const password = z.string().max(PASSWORD_INPUT_LIMIT);
const role = z.enum(["supplier", "admin"]).optional();
const credentials = { email: z.string(), password, role };
const locale = z.enum(["en", "zh"]).default("en");
// Exact entitlement depends on the saved product IDs and the supplier type.
const slot = z.string().regex(/^[a-z][a-z0-9-]{0,31}$/);
const payload = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("session") }),
  z.strictObject({ action: z.literal("code"), email: z.string(), purpose: z.enum(["register", "reset"]), locale, role })
    .refine(data => data.purpose === "reset" || data.role === undefined),
  z.strictObject({ action: z.literal("register"), company: registration, code: z.string(), password,
    noticeVersion: z.string(), agreed: z.literal(true), locale }),
  z.strictObject({ action: z.literal("login"), ...credentials }),
  z.strictObject({ action: z.literal("reset"), ...credentials, code: z.string() }),
  z.strictObject({ action: z.literal("logout") }),
  z.strictObject({ action: z.literal("admins") }),
  z.strictObject({ action: z.literal("manageAdmin"), operation: z.enum(["add", "disable", "enable"]),
    email: z.string().trim().max(254).toLowerCase().pipe(z.email()), version: z.string().max(64).optional() }),
  z.strictObject({ action: z.literal("directory"), offset: z.number().int().min(0).max(1_000_000) }),
  z.strictObject({ action: z.literal("record"), id: id.optional() }),
  z.strictObject({ action: z.literal("save"), id, revision, survey: z.unknown(), submit: z.boolean() }),
  z.strictObject({ action: z.literal("upload"), id, revision, slot, file: uploadFile.nullable() }),
  z.strictObject({ action: z.literal("download"), id, revision, slot, index: partIndex.optional() }),
  z.strictObject({ action: z.literal("review"), id, revision, decision,
    reviewerEmail: z.string().trim().max(254).toLowerCase().pipe(z.email()).optional(),
    feedback: z.string().trim().max(1500) }),
]);

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const fail = (error: string, status = 400) => Response.json({ error }, { status, headers });
const ok = (data: object = { success: true }, cookie?: string) =>
  Response.json(data, { headers: cookie ? { ...headers, "Set-Cookie": cookie } : headers });

type Application = Omit<SupplierRecord, "id" | "createdAt" | "noticeVersion" | "company" | "reviewHistory">;
type ReviewLog = z.infer<typeof reviewEvent> & { feedback?: string };
type Stored = Application & { reviews: ReviewLog[]; fileParts?: Record<string, string> };
function application(raw: string | null, owner: AuthUser): Stored {
  if (raw === null) return {
    revision: 0, status: "draft", feedback: "", files: [], reviews: [],
    survey: emptySurvey(owner.company!.type), updatedAt: owner.createdAt,
  };
  const data: Stored = JSON.parse(raw);
  if (!Array.isArray(data.reviews)) data.reviews = [];
  // Preserve a legacy decision when the next submission clears reviewedAt.
  // The outcome and date alone cannot tell us who made it.
  if (data.reviewedAt && !data.reviews.some(entry => reviewEvent.safeParse(entry).success)) {
    const last = reviewEvent.safeParse({ at: data.reviewedAt, decision: data.status });
    if (last.success) data.reviews.push(last.data);
  }
  return data;
}
function summary(owner: AuthUser, data: Stored): SupplierSummary {
  return { id: owner.id, company: owner.company!, createdAt: owner.createdAt,
    updatedAt: data.updatedAt, revision: data.revision, status: data.status };
}
function record(owner: AuthUser, data: Stored): SupplierRecord {
  // Keep private storage fields and reviewer identities out of supplier responses and emails.
  return { ...summary(owner, data), noticeVersion: owner.noticeVersion, survey: data.survey,
    files: data.files, feedback: data.feedback, submittedAt: data.submittedAt, reviewedAt: data.reviewedAt };
}

async function reviewHistory(data: Stored, lookup: (id: string) => Promise<AuthUser | null>) {
  const events = data.reviews.flatMap(entry => {
    const parsed = reviewEvent.safeParse(entry);
    return parsed.success ? [parsed.data] : [];
  });
  events.reverse().sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return Promise.all(events.map(async ({ reviewer, at, decision }) => {
    const user = reviewer && await lookup(reviewer).catch(() => null);
    return { email: user && user.role === "admin" ? user.email : null, at, decision };
  }));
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
        await cfg.send(email, supplierCodeEmail(purpose, code));
      },
    });
    switch (data.action) {
      case "code":
        // Both portals share the same challenge and cooldown. Check roles only after verification.
        await auth.issue(data.email, data.purpose);
        return ok(local ? { testCode } : { success: true });
      case "register": {
        if (data.noticeVersion !== noticeVersion) return fail("notice");
        const session = await auth.register(data.company, data.password, data.code, data.noticeVersion);
        return ok({ success: true }, session.cookie);
      }
      case "login":
        return ok({ success: true }, (await auth.login(data.email, data.password, data.role)).cookie);
      case "logout":
        return ok({ success: true }, await auth.logout(request));
      case "reset":
        await auth.reset(data.email, data.password, data.code, data.role);
        return ok();
    }

    const user = await auth.current(request);
    const ownerEmail = superAdminEmail(local);
    const superAdmin = user?.role === "admin" && user.email === ownerEmail && cfg.admins.includes(ownerEmail);
    if (data.action === "session") return ok({ local, user: user && {
      email: user.email, role: user.role, superAdmin: superAdmin || undefined,
    } });
    if (!user) return fail("unauthorised", 401);
    if (data.action === "admins" || data.action === "manageAdmin") {
      if (!superAdmin) return fail("forbidden", 403);
      const directory = adminDirectory(store, cfg.admins, ownerEmail, auth.accountId);
      if (data.action === "admins") return ok({ rows: await directory.list() });
      const result = await directory.change(data.operation, data.email, data.version);
      if (result === "ok") return ok();
      return fail(result, result === "conflict" ? 409 : result === "forbidden" ? 403 : 400);
    }
    const admin = user.role === "admin";
    // A reviewer may occur on several records in one page. Share in-flight lookups
    // for this request only, including the account verified by the current session.
    const accounts = new Map<string, Promise<AuthUser | null>>([[user.id, Promise.resolve(user)]]);
    function lookup(key: string) {
      const existing = accounts.get(key);
      if (existing) return existing;
      const pending = auth.userById(key);
      accounts.set(key, pending);
      return pending;
    }
    if (data.action === "directory") {
      if (!admin) return fail("forbidden", 403);
      const ids = await store.listAccounts(data.offset, 21);
      const rows = await Promise.all(ids.slice(0, 20).map(async key => {
        const [account, raw] = await Promise.all([lookup(key), store.get("survey:" + key)]);
        if (!account?.company || account.role !== "supplier") return null;
        const item = application(raw, account);
        return { ...summary(account, item), reviewHistory: await reviewHistory(item, lookup) };
      }));
      return ok({ rows: rows.filter(Boolean), next: ids.length > 20 ? data.offset + 20 : null });
    }

    if (!admin && data.id && data.id !== user.id) return fail("forbidden", 403);
    const owner = admin ? (data.id && await lookup(data.id)) : user;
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
    if (data.action === "record") {
      const result = record(owner, current);
      if (admin) result.reviewHistory = await reviewHistory(current, lookup);
      return ok(result);
    }
    if (current.revision !== data.revision) return fail("conflict", 409);

    const now = new Date().toISOString();
    const next = { ...current, updatedAt: now, revision: current.revision + 1 };
    let attachment: FileChange | undefined;
    if (data.action === "upload" || data.action === "download") {
      if ((raw === null && data.slot.startsWith("product-")) ||
          !isSurveySlotAllowed(type, current.survey, data.slot)) return fail("invalid");
      const fileKey = "file:" + owner.id + ":" + data.slot;
      const existing = current.files.find(file => file.slot === data.slot);
      const preceding = precedingKeys(fileKey, current.fileParts?.[data.slot], existing?.size ?? 0);
      if (data.action === "download") {
        if (!existing) return fail("file", 404);
        if (preceding.length && data.index === undefined) return fail("file");
        const index = data.index ?? 0;
        if (index > preceding.length) return fail("file");
        const content = await store.get(preceding[index] ?? fileKey);
        // Do not return a newly replaced draft after the initial authorisation check.
        if (!content || await store.get(key) !== raw) return fail("conflict", 409);
        return ok({ name: existing.name, content });
      }
      if (admin || !editable) return fail("forbidden", 403);
      const received = data.file && await receiveFile(store, owner.id, fileKey, data.slot, data.revision, data.file);
      if (received === "staged") return ok({ staged: true });
      if (received === "conflict") return fail("conflict", 409);
      if (received === "rateLimit") return fail("rateLimit", 429);
      if (received === "file") return fail("file");
      if (await store.increment("uploads:" + user.id, 3600) > 30) return fail("rateLimit", 429);
      next.files = current.files.filter(file => file.slot !== data.slot);
      next.fileParts = { ...current.fileParts };
      delete next.fileParts[data.slot];
      if (data.file && received) {
        next.files.push({ slot: data.slot, name: data.file.name, size: received.size, uploadedAt: now });
        if (received.transfer) next.fileParts[data.slot] = received.transfer;
      }
      attachment = { key: fileKey, value: data.file?.content ?? null, remove: preceding, promote: received?.promote };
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
      if (data.reviewerEmail !== undefined && data.reviewerEmail !== user.email) return fail("conflict", 409);
      if (data.decision !== "approved" && !data.feedback) return fail("invalid");
      next.status = data.decision;
      next.feedback = data.feedback;
      next.reviewedAt = now;
      next.reviews = [...current.reviews, { reviewer: user.id, at: now, decision: data.decision, feedback: data.feedback }];
    }
    if (!await store.commit(key, raw, JSON.stringify(next), attachment)) return fail("conflict", 409);
    if (!local && data.action === "save" && data.submit) {
      // A stale revision cannot send a duplicate. Never forward a draft or a
      // submission to a recipient chosen by the browser or a former reviewer.
      const submitted = record(owner, next);
      try {
        if (!cfg.admins.includes(procurementInbox)) throw new Error("Recipient not authorised");
        const message = supplierSubmissionEmail(submitted);
        const deliveryKey = "supplier-submission/" + randomUUID();
        const deliver = () => cfg.send(procurementInbox, message, deliveryKey);
        await deliver().catch(deliver);
      } catch {
        console.warn("Supplier submission saved, procurement email unavailable");
        return ok({ ...submitted, submissionMailFailed: true });
      }
      return ok(submitted);
    }
    if (data.action === "review") {
      let notified = false;
      if (!local) {
        try {
          await cfg.send(owner.email, supplierReviewEmail(data.decision));
          notified = true;
        } catch { /* The decision is already committed. Report delivery separately. */ }
      }
      return ok({ notified, summary: { ...summary(owner, next), reviewHistory: await reviewHistory(next, lookup) } });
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
      async send(to, { subject, text, html }, deliveryKey) {
        const headers: Record<string, string> = { Authorization: "Bearer " + key, "Content-Type": "application/json" };
        if (deliveryKey) headers["Idempotency-Key"] = deliveryKey;
        const result = await fetch("https://api.resend.com/emails", {
          method: "POST", headers,
          body: JSON.stringify({ from, to, subject, text, html }), signal: AbortSignal.timeout(12000), redirect: "error",
        });
        if (!result.ok || !(await result.json())?.id) throw new Error("Mail delivery failed");
      },
    };
  });
}
