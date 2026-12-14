import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import { MAX_TOTAL_BYTES, UPLOAD_PART_BYTES } from "../src/lib/alliance.js";

type Redis = (script: string, keys: string[], ...args: string[]) => Promise<string | number | null>;

// Only one set of parts per verified code. A new attempt replaces stale parts
// without letting an older finalisation request remove the newer data.
const storePart = `
  redis.call("SET", KEYS[1], ARGV[1] .. ARGV[2], "EX", 600)
  return 1
`;
const takePart = `
  local value = redis.call("GET", KEYS[1])
  if not value or string.sub(value, 1, #ARGV[1]) ~= ARGV[1] then return false end
  redis.call("DEL", KEYS[1])
  return string.sub(value, #ARGV[1] + 1)
`;

export function createUploadStore(redis: Redis, secret: string) {
  const cacheKey = (id: string, index: number) => "alliance:part:" + id + ":" + index;
  // Domain separation keeps part keys distinct from the one-time code hashes.
  const key = (id: string, upload: string, index: number) =>
    createHmac("sha256", secret).update("alliance:encryption:" + id + ":" + upload + ":" + index).digest();

  return {
    async save(id: string, upload: string, index: number, file: File) {
      const iv = randomBytes(12);
      const cipher = createCipheriv("aes-256-gcm", key(id, upload, index), iv);
      const encrypted = cipher.update(new Uint8Array(await file.arrayBuffer()));
      const value = Buffer.concat([iv, encrypted, cipher.final(), cipher.getAuthTag()]);
      const result = await redis(storePart, [cacheKey(id, index)], upload, value.toString("base64"));
      if (result !== 1) throw new Error("Upload failed");
    },

    async take(id: string, upload: string, size: number) {
      if (size <= UPLOAD_PART_BYTES || size > MAX_TOTAL_BYTES) throw new Error("Invalid upload size");
      const count = Math.ceil(size / UPLOAD_PART_BYTES);
      const parts = await Promise.all(Array.from({ length: count }, async (_, index) => {
        const result = await redis(takePart, [cacheKey(id, index)], upload);
        if (typeof result !== "string") throw new Error("Missing upload part");
        const bytes = Buffer.from(result, "base64");
        const expected = Math.min(UPLOAD_PART_BYTES, size - index * UPLOAD_PART_BYTES);
        if (bytes.length !== expected + 28) throw new Error("Invalid upload part");
        const decipher = createDecipheriv("aes-256-gcm", key(id, upload, index), bytes.subarray(0, 12));
        decipher.setAuthTag(bytes.subarray(-16));
        return Buffer.concat([decipher.update(bytes.subarray(12, -16)), decipher.final()]);
      }));
      return Buffer.concat(parts);
    },
  };
}
