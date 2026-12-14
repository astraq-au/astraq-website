import {
  ALLIANCE_API, errorCodes, fileSlots, MAX_FILE_BYTES, MAX_TOTAL_BYTES, UPLOAD_PART_BYTES, type AllianceError,
} from "./alliance";
import { documents, extension, isDocument, matchesDocument } from "./allianceFiles";

export const trialMode = import.meta.env.DEV && import.meta.env.MODE === "alliance-trial";
export type TrialPreview = { code: string } | { to: string; text: string; files: string[] };

async function request(
  body: Record<string, unknown> | FormData,
  preview?: (value: TrialPreview) => void,
): Promise<AllianceError | null> {
  const multipart = body instanceof FormData;
  const uploading = multipart && body.get("action") === "part";
  const fallback = uploading ? "upload" : "delivery";
  try {
    const response = await fetch(ALLIANCE_API, {
      method: "POST",
      headers: multipart ? undefined : { "Content-Type": "application/json" },
      body: multipart ? body : JSON.stringify(body),
      // Issuing a code can involve three consecutive 15-second service calls.
      signal: AbortSignal.timeout(multipart ? 120_000 : 55_000),
    });
    const result = await response.json();
    if (response.ok && result?.success === true) {
      if (trialMode && result.trial) preview?.(result.trial);
      return null;
    }
    return errorCodes.includes(result?.error) ? result.error : fallback;
  } catch {
    return fallback;
  }
}

export async function postAlliance(
  body: Record<string, unknown> | FormData,
  progress?: (completed: number, count: number) => void,
  preview?: (value: TrialPreview) => void,
): Promise<AllianceError | null> {
  if (!(body instanceof FormData)) return request(body, preview);
  const files = fileSlots.flatMap(slot => {
    const file = body.get(slot);
    return file instanceof File ? [{ slot, file }] : [];
  });
  if (files.some(({ file }) => file.size > MAX_FILE_BYTES)) return "fileSize";
  const total = files.reduce((sum, { file }) => sum + file.size, 0);
  if (total > MAX_TOTAL_BYTES) return "totalSize";
  if (total <= UPLOAD_PART_BYTES) return request(body, preview);

  const upload = Array.from(crypto.getRandomValues(new Uint8Array(16)),
    byte => byte.toString(16).padStart(2, "0")).join("");
  const combined = new Blob(files.map(({ file }) => file));
  const count = Math.ceil(total / UPLOAD_PART_BYTES);
  // Only send the next part after the server has verified and saved this one.
  for (let index = 0; index < count; index++) {
    progress?.(index, count);
    const part = new FormData();
    part.set("action", "part");
    part.set("upload", upload);
    part.set("email", String(body.get("email")));
    part.set("code", String(body.get("code")));
    part.set("index", String(index));
    const offset = index * UPLOAD_PART_BYTES;
    part.set("bytes", combined.slice(offset, offset + UPLOAD_PART_BYTES), "part");
    const error = await request(part);
    if (error) return error;
  }
  progress?.(count, count);
  const fields = new FormData();
  for (const [name, value] of body) {
    if (typeof value === "string") fields.set(name, value);
  }
  fields.set("upload", upload);
  for (const { slot, file } of files) {
    fields.set(slot, extension(file.name) + ":" + file.size);
  }
  return request(fields, preview);
}

const inputImages = ["jpg", "jpeg", "png", "webp"];
export const fileAccept = [
  ...[...documents, ...inputImages].map(ext => "." + ext),
  "application/pdf", "image/jpeg", "image/png", "image/webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
].join(",");

export async function prepareFile(file: File): Promise<File> {
  const ext = extension(file.name);
  if (!file.size || !ext) throw new Error("file");
  if (file.size > MAX_FILE_BYTES) throw new Error("fileSize");
  if (isDocument(ext)) {
    if (!matchesDocument(ext, new Uint8Array(await file.arrayBuffer()))) throw new Error("file");
    return file;
  }
  if (!inputImages.includes(ext) || (file.type && !["image/jpeg", "image/webp", "image/png"].includes(file.type))) {
    throw new Error("file");
  }
  return compressImage(file);
}

// Re-encode rather than forwarding the original file and its camera metadata.
async function compressImage(file: File): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const photo = new Image();
    photo.src = url;
    await photo.decode();
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context || !photo.naturalWidth || !photo.naturalHeight) throw new Error("file");
    // Retain small print in certificates. Lower resolution only for unusually
    // large images, rather than enforcing the old thumbnail-sized budget.
    for (const edge of [3200, 2800, 2400]) {
      const scale = Math.min(1, edge / Math.max(photo.naturalWidth, photo.naturalHeight));
      canvas.width = Math.max(1, Math.round(photo.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(photo.naturalHeight * scale));
      context.imageSmoothingQuality = "high";
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(photo, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.92));
      if (blob && (blob.size <= 3_500_000 || (edge === 2400 && blob.size <= MAX_FILE_BYTES))) {
        return new File([blob], "photo.jpg", { type: "image/jpeg" });
      }
    }
    throw new Error("file");
  } finally {
    URL.revokeObjectURL(url);
  }
}
