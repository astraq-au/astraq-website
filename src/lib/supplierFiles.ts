import { extension } from "./allianceFiles.js";

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

const photos = ["jpg", "jpeg", "png", "webp"];
const formats = {
  photo: photos,
  sheet: ["pdf", "docx", "xlsx", "pptx", ...photos],
  certificate: ["pdf", "docx", "xlsx", ...photos],
};
export type FileKind = keyof typeof formats;

export function fileKind(slot: string): FileKind {
  return slot.endsWith("-photo") ? "photo" : slot.endsWith("-sheet") ? "sheet" : "certificate";
}

export function fileAccept(kind: FileKind) {
  return formats[kind].map(ext => "." + ext).join(",");
}

export function fileFormats(kind: FileKind) {
  return formats[kind].join(" / ").toUpperCase();
}

export function allowedFileName(kind: FileKind, name: string) {
  if (name.length > 255 || name !== name.trim() || /[\\/:*?"<>|\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(name)) return false;
  const ext = extension(name);
  return !!ext && formats[kind].includes(ext) && !!name.slice(0, -ext.length - 1).replace(/[.\s]/g, "");
}

export function photoMime(name: string) {
  switch (extension(name)) {
    case "jpg":
    case "jpeg": return "image/jpeg";
    case "png": return "image/png";
    case "webp": return "image/webp";
    default: return "application/octet-stream";
  }
}
