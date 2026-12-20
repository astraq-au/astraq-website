import { supplierRequest } from "./supplierClient";
import { allowedFileName, fileKind, MAX_FILE_BYTES, photoMime } from "./supplierFiles";
import { FILE_PART_BYTES, type SupplierRecord } from "./supplierWorkspace";

type Version = Pick<SupplierRecord, "id" | "revision">;
type Progress = (part: number, total: number) => void;

function encode(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("file"));
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.readAsDataURL(blob);
  });
}

export async function uploadAttachment(version: Version, slot: string, file: File | null, progress: Progress) {
  if (!file) return supplierRequest<SupplierRecord>("upload", { ...version, slot, file: null });
  if (!allowedFileName(fileKind(slot), file.name) || !file.size || file.size > MAX_FILE_BYTES) throw new Error("file");
  const count = Math.ceil(file.size / FILE_PART_BYTES);
  const id = count > 1 ? crypto.randomUUID() : undefined;
  for (let index = 0; index < count; index++) {
    progress(index + 1, count);
    const content = await encode(file.slice(index * FILE_PART_BYTES, (index + 1) * FILE_PART_BYTES));
    const part = id ? { id, index, size: file.size } : undefined;
    const result = await supplierRequest<SupplierRecord | { staged: true }>("upload", {
      ...version, slot, file: { name: file.name, content, part },
    });
    if (index === count - 1 && "files" in result) return result;
    if (!("staged" in result && result.staged)) throw new Error("file");
  }
  throw new Error("file");
}

export async function downloadAttachment(record: SupplierRecord, slot: string, progress: Progress) {
  const file = record.files.find(item => item.slot === slot);
  if (!file || !file.size || file.size > MAX_FILE_BYTES) throw new Error("file");
  const count = Math.ceil(file.size / FILE_PART_BYTES);
  const chunks: BlobPart[] = [];
  for (let index = 0; index < count; index++) {
    progress(index + 1, count);
    const result = await supplierRequest<{ name: string; content: string }>("download", {
      id: record.id, revision: record.revision, slot, index: count > 1 ? index : undefined,
    });
    const bytes = Uint8Array.from(atob(result.content), c => c.charCodeAt(0));
    if (file.name !== result.name || bytes.length !== Math.min(FILE_PART_BYTES, file.size - index * FILE_PART_BYTES)) {
      throw new Error("conflict");
    }
    chunks.push(bytes);
  }
  const type = fileKind(slot) === "photo" ? photoMime(file.name) : "application/octet-stream";
  return { name: file.name, url: URL.createObjectURL(new Blob(chunks, { type })) };
}
