import { z } from "zod";
import { allianceCopy } from "../src/i18n/alliance.js";
import {
  ALLIANCE_EMAIL, BUSINESS_NUMBER_MAX_LENGTH, BUSINESS_NUMBER_PATTERN,
  fileSlots, MAX_FILE_BYTES, MAX_REQUEST_BYTES, MAX_TOTAL_BYTES, UPLOAD_PART_BYTES,
  states, type AllianceError,
} from "../src/lib/alliance.js";
import { extension, isDocument, matchesDocument } from "../src/lib/allianceFiles.js";
import { allianceServices, ServiceError, type Mail } from "./allianceServices.js";

const text = (max: number) => z.string().trim().min(1).max(max).regex(/^[^\x00-\x1f\x7f\u2028\u2029]+$/);
const email = z.string().trim().max(254).toLowerCase().pipe(z.email());
const language = z.enum(Object.keys(allianceCopy) as (keyof typeof allianceCopy)[]);
const yesNo = z.enum(["yes", "no"]);
const uploadId = z.string().regex(/^[a-f0-9]{32}$/);
const code = z.string().regex(/^[0-9]{6}$/);
// Small applications contain files. Large ones contain only the format and
// byte count for each slot, in the same fixed order used by the browser.
const attachment = z.union([
  z.file().min(1),
  z.string().regex(/^(jpg|pdf|docx|xlsx|pptx):[1-9]\d{0,7}$/).transform(value => {
    const [ext, size] = value.split(":");
    return { ext, size: Number(size) };
  }),
]);
const part = z.strictObject({
  action: z.literal("part"), email, code, upload: uploadId,
  index: z.string().regex(/^\d+$/).transform(Number)
    .pipe(z.number().int().min(0).lt(Math.ceil(MAX_TOTAL_BYTES / UPLOAD_PART_BYTES))),
  bytes: z.file().min(1).max(UPLOAD_PART_BYTES),
});

const application = z.strictObject({
  action: z.literal("apply"),
  email, language,
  code,
  upload: uploadId.optional(),
  business: text(160),
  // Keep the existing field name so both normal and multipart submissions use the same contract.
  abn: z.string().max(BUSINESS_NUMBER_MAX_LENGTH).regex(new RegExp(`^${BUSINESS_NUMBER_PATTERN}$`)).trim(),
  contact: text(120),
  phone: z.string().trim().max(30).regex(/^\+?[\d ()-]+$/).refine(s => /^\d{8,15}$/.test(s.replace(/\D/g, ""))),
  state: z.enum(Object.keys(states) as (keyof typeof states)[]),
  address: text(300),
  gst: text(80),
  repairs: z.enum(["diesel", "electric", "both"]),
  truckBrands: text(200),
  partsBrands: text(200),
  charging: yesNo,
  electrician: yesNo,
  consent: z.literal("yes"),
  registration: attachment,
  qualification: attachment,
  repairLicence: attachment.optional(),
  insurance: attachment.optional(),
  licence: attachment.optional(),
  frontage: attachment,
  site: attachment,
  workshop: attachment,
}).refine(data => (data.electrician === "yes") === (data.licence !== undefined), { path: ["licence"] });

// Older forms may still include their display language. Verification emails are always in English.
const codeRequest = z.strictObject({ action: z.literal("code"), email, language: language.optional() });
type Application = z.infer<typeof application>;

async function readAttachments(data: Application, load?: (size: number) => Promise<Buffer>) {
  const files = fileSlots.flatMap(slot => {
    const file = data[slot];
    return file ? [{ slot, file }] : [];
  });
  if (files.some(({ file }) => file.size > MAX_FILE_BYTES)) throw new ServiceError("fileSize");
  const total = files.reduce((sum, { file }) => sum + file.size, 0);
  if (total > MAX_TOTAL_BYTES) throw new ServiceError("totalSize");
  if (files.some(({ file }) => (file instanceof File) === !!load)) {
    throw new ServiceError("file");
  }
  const combined = await load?.(total);
  let offset = 0;
  const entries = files.map(({ slot, file }) => {
    const bytes = combined?.subarray(offset, offset + file.size);
    offset += file.size;
    return { slot, file, bytes };
  });
  return Promise.all(entries.map(async ({ slot, file, bytes: partBytes }) => {
    const ext = file instanceof File ? extension(file.name) : file.ext;
    const bytes = file instanceof File ? Buffer.from(await file.arrayBuffer()) : partBytes;
    if (!bytes || bytes.length !== file.size) throw new ServiceError("upload");
    const valid = isDocument(ext)
      ? matchesDocument(ext, bytes)
      : ext === "jpg" && bytes.length >= 100 &&
        bytes.readUIntBE(0, 3) === 0xffd8ff && bytes.readUInt16BE(bytes.length - 2) === 0xffd9;
    if (!valid) throw new ServiceError("file");
    // User-supplied names never become mail headers or attachment names.
    return { slot, filename: slot + "." + ext, content: bytes.toString("base64") };
  }));
}

function verificationEmail(to: string, code: string): Mail {
  return {
    to,
    subject: "Your ASTRAQ service partner verification code",
    text: [
      "Use this code to verify your email address for your ASTRAQ service partner application.",
      code,
      "This code expires in 10 minutes. Do not share it with anyone.",
      "If you did not request this code, please ignore this email.",
    ].join("\n\n"),
  };
}

function applicationEmail(data: Application, files: Awaited<ReturnType<typeof readAttachments>>): Mail {
  const labels = allianceCopy.en;
  return {
    to: ALLIANCE_EMAIL,
    reply_to: data.email,
    subject: ["ASTRAQ", "Service partner application", data.state, data.business].join(" | "),
    text: [
      "ASTRAQ | Australian service partner application", "",
      "Business: " + data.business,
      (data.abn.replaceAll(" ", "").length === 11 ? "ABN: " : "ACN: ") + data.abn,
      "Contact: " + data.contact,
      "Phone: " + data.phone,
      "Email (verified): " + data.email,
      "State or territory: " + states[data.state][0] + " (" + data.state + ")",
      "Workshop address: " + data.address, "",
      "GST: " + data.gst,
      "Repair expertise: " + labels[data.repairs],
      "Truck brands serviced: " + data.truckBrands,
      "Component brands serviced: " + data.partsBrands,
      "Charging or battery swap equipment: " + labels[data.charging],
      "Licensed electrician on staff: " + labels[data.electrician], "",
      data.insurance
        ? "Public liability Certificate of Currency attached. Verify the insured business, cover limit and expiry."
        : "Public liability Certificate of Currency not supplied. Request it during follow-up.",
      "Language: " + data.language,
      "Consent: Yes — " + labels.consent,
      "", "Attachments (" + files.length + ")",
      ...files.map(({ slot, filename }) => labels.files[slot] + ": " + filename),
    ].join("\n"),
    attachments: files.map(({ filename, content }) => ({ filename, content })),
  };
}

const headers = { "Cache-Control": "no-store" };
function failure(error: AllianceError) {
  const status = { validation: 400, file: 400, fileSize: 400, totalSize: 413, upload: 503, invalidCode: 422, rateLimit: 429, unavailable: 503, delivery: 502 }[error];
  return Response.json({ error }, { status, headers });
}

export function handleAlliance(request: Request, env: Record<string, string | undefined>) {
  return processAlliance(request, () => allianceServices(env));
}

export async function processAlliance(request: Request, getService: () => ReturnType<typeof allianceServices>) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  if (request.headers.get("sec-fetch-site") === "cross-site") return failure("validation");
  if (Number(request.headers.get("content-length")) > MAX_REQUEST_BYTES) return failure("totalSize");
  const type = request.headers.get("content-type")?.split(";")[0];
  let parsed;
  if (type === "multipart/form-data") {
    const form = await request.formData().catch(() => null);
    if (!form) return failure("validation");
    const fields = Object.fromEntries(form);
    if (Object.keys(fields).length !== Array.from(form.keys()).length) return failure("validation");
    parsed = fields.action === "part" ? part.safeParse(fields) : application.safeParse(fields);
  } else if (type === "application/json") {
    parsed = codeRequest.safeParse(await request.json().catch(() => null));
  } else {
    return failure("validation");
  }
  if (!parsed.success) {
    return failure(parsed.error.issues.some(issue => fileSlots.some(slot => issue.path[0] === slot)) ? "file" : "validation");
  }
  const data = parsed.data;
  try {
    const service = getService();
    if (data.action === "code") {
      const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
      await service.issue(data.email, ip, code => service.mail(verificationEmail(data.email, code)));
    } else if (data.action === "part") {
      const id = await service.verify(data.email, data.code);
      try {
        await service.uploads.save(id, data.upload, data.index, data.bytes);
      } catch {
        return failure("upload");
      }
    } else {
      const { upload } = data;
      const verifiedId = upload ? await service.verify(data.email, data.code) : null;
      const files = await readAttachments(data, upload && verifiedId
        ? size => service.uploads.take(verifiedId, upload, size).catch(() => { throw new ServiceError("upload"); })
        : undefined);
      const id = verifiedId ?? await service.verify(data.email, data.code);
      await service.mail(applicationEmail(data, files), id);
      await service.consume(data.email, id);
    }
    return Response.json({ success: true }, { headers });
  } catch (error) {
    return failure(error instanceof ServiceError ? error.code : "delivery");
  }
}
