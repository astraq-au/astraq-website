// Only forward these document formats and JPEGs produced by the image compressor.
const officeContents = {
  docx: "word/document.xml",
  xlsx: "xl/workbook.xml",
  pptx: "ppt/presentation.xml",
} as const;

export const documents = ["pdf", "docx", "xlsx", "pptx"] as const;
type DocumentExtension = (typeof documents)[number];

export function extension(name: string) {
  return /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase();
}

export function isDocument(ext?: string): ext is DocumentExtension {
  return documents.some(value => ext === value);
}

const decoder = new TextDecoder();

// Read ZIP directory entries without unpacking any user-provided data. An
// archive's PK signature alone cannot distinguish Word, Excel and PowerPoint.
function matchesOffice(bytes: Uint8Array, mainPart: string) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (at: number) => view.getUint16(at, true);
  const u32 = (at: number) => view.getUint32(at, true);
  if (bytes.length < 22 || u32(0) !== 0x04034b50) return false;
  let end = bytes.length - 22;
  const earliest = Math.max(0, end - 65535);
  while (end >= earliest && (u32(end) !== 0x06054b50 || end + 22 + u16(end + 20) !== bytes.length)) end--;
  if (end < earliest) return false;
  let cursor = u32(end + 16);
  if (cursor + u32(end + 12) !== end) return false;
  const count = u16(end + 10);
  let hasTypes = false;
  let hasMain = false;
  for (let i = 0; i < count; i++) {
    if (cursor + 46 > end || u32(cursor) !== 0x02014b50 || (u16(cursor + 8) & 1)) return false;
    const length = u16(cursor + 28);
    const start = cursor + 46;
    const local = u32(cursor + 42);
    if (start + length > end || local + 30 + length > cursor || u32(local) !== 0x04034b50) return false;
    const name = decoder.decode(bytes.subarray(start, start + length));
    if (/vbaproject\.bin$/i.test(name)) return false;
    if (name === mainPart || name === "[Content_Types].xml") {
      if (u16(local + 26) !== length || decoder.decode(bytes.subarray(local + 30, local + 30 + length)) !== name) return false;
      if (name === mainPart) hasMain = true;
      else hasTypes = true;
    }
    cursor = start + length + u16(cursor + 30) + u16(cursor + 32);
  }
  return cursor === end && hasTypes && hasMain;
}

export function matchesDocument(ext: DocumentExtension, bytes: Uint8Array) {
  if (ext === "pdf") {
    return /^%PDF-[12]\.\d/.test(decoder.decode(bytes.subarray(0, 8))) &&
      decoder.decode(bytes.subarray(-1024)).includes("%%EOF");
  }
  return matchesOffice(bytes, officeContents[ext]);
}
