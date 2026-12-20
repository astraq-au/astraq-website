import { readFileSync } from "node:fs";
import { crc32, deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { matchesDocument } from "../src/lib/allianceFiles";
import { allowedFileName, fileAccept, fileFormats, fileKind, MAX_FILE_BYTES, photoMime } from "../src/lib/supplierFiles";
import { validFile } from "./supplierFiles";

const photo = "product-1-photo";
const sheet = "product-1-sheet";
const cert = "quality";

// Minimal, in-memory ZIP fixture. Include both stored and compressed entries.
function office(main: string, type: string, extra?: string) {
  const manifest = '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Override ContentType="application/vnd.openxmlformats-officedocument.' + type +
    '.main+xml" PartName="/' + main + '"/></Types>';
  const parts = [["[Content_Types].xml", manifest], ["_rels/.rels", "<Relationships/>"], [main, "<part/>"]];
  if (extra) parts.push([extra, "extra part"]);
  const files: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const [name, text] of parts) {
    const method = name === "[Content_Types].xml" ? 8 : 0;
    const raw = Buffer.from(text);
    const data = method === 8 ? deflateRawSync(raw) : raw;
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(method, 8);
    header.writeUInt32LE(crc32(raw), 14);
    header.writeUInt32LE(data.length, 18);
    header.writeUInt32LE(raw.length, 22);
    header.writeUInt16LE(name.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50);
    header.copy(entry, 6, 4);
    entry.writeUInt32LE(offset, 42);
    directory.push(entry, Buffer.from(name));
    files.push(header, Buffer.from(name), data);
    offset += header.length + name.length + data.length;
  }
  const index = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(parts.length, 8);
  end.writeUInt16LE(parts.length, 10);
  end.writeUInt32LE(index.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...files, index, end]);
}

describe("Supplier file formats", () => {
  it("uses one extension list for file pickers, hints and filename validation", () => {
    for (const slot of [photo, sheet, cert]) {
      const kind = fileKind(slot);
      const extensions = fileAccept(kind).split(",");
      expect(fileFormats(kind)).toBe(extensions.map(ext => ext.slice(1).toUpperCase()).join(" / "));
      for (const ext of extensions) expect(allowedFileName(kind, "测试 A-1" + ext.toUpperCase())).toBe(true);
      for (const invalid of ["../x.jpg", "C:\\a.jpg", ".png", " .jpg", "x\u202ejpg.jpg", "a\0.png", "file.svg",
        "x.pdf.exe", "a".repeat(256) + ".png", "x.xlsm", "x.docm", "x.xls"]) {
        expect(allowedFileName(kind, invalid)).toBe(false);
      }
    }
    expect(photoMime("A.JpEg")).toBe("image/jpeg");
    expect(photoMime("B.PNG")).toBe("image/png");
    expect(photoMime("C.WEBP")).toBe("image/webp");
    expect(photoMime("x.svg")).toBe("application/octet-stream");
  });

  it("accepts a 10 MiB document and rejects even one additional byte", () => {
    expect(MAX_FILE_BYTES).toBe(10 * 1024 * 1024);
    const pdf = Buffer.alloc(MAX_FILE_BYTES + 1);
    pdf.write("%PDF-1.7");
    pdf.write("%%EOF", MAX_FILE_BYTES - 5);
    expect(validFile(cert, "certificate.pdf", pdf.subarray(0, MAX_FILE_BYTES))).toBe(true);
    expect(validFile(sheet, "spec.pdf", pdf)).toBe(false);
    expect(validFile(photo, "photo.pdf", pdf.subarray(0, MAX_FILE_BYTES))).toBe(false);
    expect(validFile(cert, "x.pdf", Buffer.from("%PDF-1.7 corrupt"))).toBe(false);
  });

  it("checks WebP, JPEG and PNG signatures for all three upload types", () => {
    const webp = readFileSync(new URL("../public/images/supplier/at01d-at01e-port.webp", import.meta.url));
    const jpeg = Buffer.from("ffd8ffe000104a4649460001ffd9", "hex");
    const png = Buffer.from("89504e470d0a1a0a0000000049454e44ae426082", "hex");
    for (const slot of [photo, sheet, cert]) {
      expect(validFile(slot, "image.WeBp", webp)).toBe(true);
      expect(validFile(slot, "image.JPEG", jpeg)).toBe(true);
      expect(validFile(slot, "image.png", png)).toBe(true);
      expect(validFile(slot, "image.webp", jpeg)).toBe(false);
      expect(validFile(slot, "image.jpg", png)).toBe(false);
      expect(validFile(slot, "image.png", webp)).toBe(false);
      expect(validFile(slot, "image.webp", webp.subarray(0, -1))).toBe(false);
    }
  });

  it("checks the Office package and restricts presentations to product specifications", () => {
    const word = readFileSync(new URL("../public/specifications/AT01D-specification.docx", import.meta.url));
    const excel = office("xl/workbook.xml", "spreadsheetml.sheet");
    const powerpoint = office("ppt/presentation.xml", "presentationml.presentation");
    for (const slot of [sheet, cert]) {
      expect(validFile(slot, "spec.DOCX", word)).toBe(true);
      expect(validFile(slot, "spec.xlsx", excel)).toBe(true);
      expect(validFile(slot, "spec.xlsx", word)).toBe(false);
      expect(validFile(slot, "renamed.docx", excel)).toBe(false);
    }
    expect(validFile(photo, "spec.docx", word)).toBe(false);
    expect(validFile(cert, "deck.pptx", powerpoint)).toBe(false);
    expect(validFile(sheet, "deck.pptx", powerpoint)).toBe(true);
    expect(matchesDocument("docx", word)).toBe(true);
    expect(matchesDocument("xlsx", word)).toBe(false);
  });

  it("rejects malformed, macro-enabled and oversized Office packages without unpacking documents", () => {
    const main = "xl/workbook.xml";
    const type = "spreadsheetml.sheet";
    const excel = office(main, type);
    const directory = excel.readUInt32LE(excel.length - 6);
    const corrupt = Buffer.from(excel);
    corrupt[30 + "[Content_Types].xml".length + 1] ^= 0x40;
    const encrypted = Buffer.from(excel);
    encrypted.writeUInt16LE(1, directory + 8);
    const oversized = Buffer.from(excel);
    oversized.writeUInt32LE(2 ** 24, directory + 24);
    const truncated = Buffer.from(excel);
    truncated.writeUInt32LE(1, directory + 24);
    const mismatched = office(main, "wordprocessingml.document");
    // The opt-in supplier manifest check must not change the legacy alliance validator.
    expect(matchesDocument("xlsx", mismatched)).toBe(true);
    for (const invalid of [office(main, type, "xl/vbaProject.bin"), office(main, type, "xl/macrosheets/sheet1.xml"),
      office(main, type, "../external.xml"), office(main, type, main), office(main, "sheet.macroEnabled"),
      office("not-office.txt", type), excel.subarray(0, -1), Buffer.from("PK malformed zip file"),
      mismatched, encrypted, oversized, truncated, corrupt]) {
      expect(validFile(sheet, "workbook.xlsx", invalid)).toBe(false);
    }
  });
});
