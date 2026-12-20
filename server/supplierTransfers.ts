import { createHash } from "node:crypto";
import { z } from "zod";
import { allowedFileName, fileKind, MAX_FILE_BYTES } from "../src/lib/supplierFiles.js";
import { FILE_PART_BYTES } from "../src/lib/supplierWorkspace.js";
import { validFile } from "./supplierFiles.js";
import type { SupplierDirectory } from "./supplierStore.js";

export const partIndex = z.number().int().min(0).max(Math.ceil(MAX_FILE_BYTES / FILE_PART_BYTES) - 1);
export const uploadFile = z.strictObject({
  name: z.string().min(1).max(255),
  content: z.string().max(Math.ceil(FILE_PART_BYTES / 3) * 4),
  part: z.strictObject({
    id: z.uuid(), index: partIndex,
    size: z.number().int().gt(FILE_PART_BYTES).max(MAX_FILE_BYTES),
  }).optional(),
});

// The original file key always contains the final part, including for legacy files.
export function precedingKeys(key: string, transfer: string | undefined, size: number) {
  if (!transfer || size <= FILE_PART_BYTES) return [];
  return Array.from({ length: Math.ceil(size / FILE_PART_BYTES) - 1 },
    (_, i) => key + ":" + transfer + ":" + i);
}

export async function receiveFile(store: SupplierDirectory, owner: string, key: string, slot: string,
  revision: number, file: z.infer<typeof uploadFile>) {
  const { name, content, part } = file;
  if (!allowedFileName(fileKind(slot), name)) return "file";
  const chunk = Buffer.from(content, "base64");
  if (!chunk.length || chunk.length > FILE_PART_BYTES || chunk.toString("base64") !== content) return "file";
  if (!part) return validFile(slot, name, chunk) ? { size: chunk.length } : "file";

  const { id, index, size } = part;
  if (chunk.length !== Math.min(size - FILE_PART_BYTES * index, FILE_PART_BYTES)) return "file";
  // Staged parts cannot be reused across revisions, file names, slots or suppliers.
  const transfer = createHash("sha256").update(JSON.stringify([revision, id, name, size])).digest("hex");
  const keys = precedingKeys(key, transfer, size);
  if (index < keys.length) {
    if (await store.increment("parts:" + owner, 600) > 120) return "rateLimit";
    return await store.cas(keys[index], null, content, 600) ? "staged" : "conflict";
  }

  const promote = await Promise.all(keys.map(async key => ({ key, value: await store.get(key) ?? "" })));
  const bytes = promote.map(p => Buffer.from(p.value, "base64"));
  if (bytes.some(b => b.length !== FILE_PART_BYTES)) return "conflict";
  if (!validFile(slot, name, Buffer.concat([...bytes, chunk]))) return "file";
  return { size, transfer, promote };
}
