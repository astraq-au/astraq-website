import { crc32, inflateRawSync } from "node:zlib";
import { extension, isDocument, matchesDocument } from "../src/lib/allianceFiles.js";
import { allowedFileName, fileKind, MAX_FILE_BYTES } from "../src/lib/supplierFiles.js";

const officeType = {
  docx: "wordprocessingml.document",
  xlsx: "spreadsheetml.sheet",
  pptx: "presentationml.presentation",
};

// Only unpack the content-type manifest. Never extract the other entries or
// follow relationships in an uploaded document.
function validOffice(ext: keyof typeof officeType, bytes: Buffer) {
  const seen = new Set<string>();
  const maxManifest = 1024 * 1024;
  const mime = "application/vnd.openxmlformats-officedocument." + officeType[ext] + ".main+xml";
  let total = 0;
  const accepted = matchesDocument(ext, bytes, ({ name, mainPart, method, packed, size, crc }) => {
    total += size;
    if (seen.size >= 4096 || total > 128 * 1024 * 1024 || !name || name.length > 1024) return false;
    if (/^\/|[\\\p{Cc}]|(?:^|\/)\.\.?(?:\/|$)|vbaproject|macrosheets\//iu.test(name)) return false;
    if (seen.has(name.toLowerCase()) || (method !== 0 && method !== 8)) return false;
    seen.add(name.toLowerCase());
    if ((method === 0 && size !== packed.length) || (size && !packed.length)) return false;
    if (name === mainPart || name === "_rels/.rels") return size > 0;
    if (name !== "[Content_Types].xml") return true;
    if (!size || size > maxManifest) return false;
    try {
      const manifest = method === 0 ? packed : inflateRawSync(packed, { maxOutputLength: size });
      if (manifest.length !== size || crc32(manifest) !== crc) return false;
      const xml = new TextDecoder("utf-8", { fatal: true }).decode(manifest);
      if (/<!|&#|macroenabled|macrosheet|vbaproject|vbadata/i.test(xml)) return false;
      for (const [tag] of xml.matchAll(/<(?:[\w.-]+:)?Override\s[^<>]*>/g)) {
        const part = /\sPartName\s*=\s*["']([^"']+)["']/.exec(tag)?.[1];
        const type = /\sContentType\s*=\s*["']([^"']+)["']/.exec(tag)?.[1];
        if (part === "/" + mainPart && type === mime) return true;
      }
    } catch { /* Truncated, malformed or oversized manifest. */ }
    return false;
  });
  return accepted && seen.has("_rels/.rels");
}

function validWebP(bytes: Buffer) {
  if (bytes.length < 26 || bytes.toString("latin1", 0, 4) !== "RIFF" ||
      bytes.readUInt32LE(4) + 8 !== bytes.length || bytes.toString("latin1", 8, 12) !== "WEBP") return false;
  // A VP8X header can precede metadata and the actual image or animation frame.
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const chunk = bytes.toString("latin1", offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (start + size > bytes.length) return false;
    if (chunk === "VP8L") return size >= 5 && bytes[start] === 0x2f;
    if (chunk === "VP8 ") return size >= 10 && bytes.toString("hex", start + 3, start + 6) === "9d012a";
    if (offset === 12 && (chunk !== "VP8X" || size !== 10)) return false;
    if (chunk === "ANMF") return size >= 24 && /^VP8[ L]$/.test(bytes.toString("latin1", start + 16, start + 20));
    offset = start + size + (size % 2);
  }
  return false;
}

export function validFile(slot: string, name: string, bytes: Buffer) {
  if (bytes.length < 10 || bytes.length > MAX_FILE_BYTES || !allowedFileName(fileKind(slot), name)) return false;
  const ext = extension(name);
  if (isDocument(ext)) return ext === "pdf" ? matchesDocument(ext, bytes) : validOffice(ext, bytes);
  if (ext === "webp") return validWebP(bytes);
  if (ext === "jpg" || ext === "jpeg") return bytes.toString("hex", 0, 3) === "ffd8ff" && bytes.readUInt16BE(bytes.length - 2) === 0xffd9;
  return ext === "png" && bytes.toString("hex", 0, 8) === "89504e470d0a1a0a"
    && bytes.toString("hex", bytes.length - 8) === "49454e44ae426082";
}
