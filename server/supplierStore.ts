import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

export interface SupplierStore {
  get(key: string): Promise<string | null>;
  cas(key: string, expected: string | null, next: string | null, ttlSeconds?: number): Promise<boolean>;
  increment(key: string, ttlSeconds: number): Promise<number>;
}

// Small files stay in a single key. For large files the same key holds the
// last part and the preceding parts have already been staged with a TTL.
export type FileChange = {
  key: string;
  value: string | null;
  remove?: string[];
  promote?: { key: string; value: string }[];
};
export interface SupplierDirectory extends SupplierStore {
  listAccounts(offset: number, limit: number): Promise<string[]>;
  listAdminIds(): Promise<string[]>;
  saveAdmin(id: string, expected: string | null, next: string): Promise<boolean>;
  commit(key: string, expected: string | null, next: string, file?: FileChange): Promise<boolean>;
}

export interface RecordBackend {
  read(key: string): Promise<string | null>;
  write(key: string, expectedTag: string, sealed: string | null, ttl: number,
    newAccount: string | null, file?: FileChange): Promise<boolean>;
  increment(key: string, seconds: number): Promise<number>;
  listAccounts(offset: number, limit: number): Promise<string[]>;
  listAdminIds(): Promise<string[]>;
  saveAdmin(id: string, expectedTag: string, sealed: string): Promise<boolean>;
}

// Bind ciphertext to its storage key. A keyed revision tag lets both engines
// compare records atomically without handing plaintext to the database.
export function encryptedDirectory(backend: RecordBackend, secret: string): SupplierDirectory {
  if (secret.length < 32) throw new Error("Supplier key unavailable");
  const encryptionKey = createHmac("sha256", secret).update("supplier-aes-v1").digest();
  const tag = (key: string, value: string) =>
    createHmac("sha256", secret).update("supplier-tag-v1:" + key + ":").update(value).digest("hex");
  function seal(key: string, value: string | null) {
    if (value === null) return null;
    const version = tag(key, value);
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", encryptionKey, iv);
    cipher.setAAD(Buffer.from(key + version));
    // Files arrive base64 encoded. Encrypt the bytes, avoiding a second layer of base64.
    const bytes = Buffer.from(value, key.startsWith("file:") ? "base64" : "utf8");
    const encrypted = Buffer.concat([cipher.update(bytes), cipher.final()]);
    return version + Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64");
  }
  function write(key: string, previous: string | null, next: string | null, ttl = 0, file?: FileChange) {
    const account = key.startsWith("account:") && !previous && next ? key.slice(8) : null;
    return backend.write(key, previous === null ? "" : tag(key, previous), seal(key, next), ttl, account,
      file && {
        key: file.key, value: seal(file.key, file.value), remove: file.remove,
        promote: file.promote?.map(part => ({ key: part.key, value: tag(part.key, part.value) })),
      });
  }
  return {
    async get(key) {
      const raw = await backend.read(key);
      if (raw === null) return null;
      const payload = Buffer.from(raw.slice(64), "base64");
      const decipher = createDecipheriv("aes-256-gcm", encryptionKey, payload.subarray(0, 12));
      decipher.setAAD(Buffer.from(key + raw.slice(0, 64)));
      decipher.setAuthTag(payload.subarray(12, 28));
      return Buffer.concat([decipher.update(payload.subarray(28)), decipher.final()])
        .toString(key.startsWith("file:") ? "base64" : "utf8");
    },
    cas: write,
    commit: (key, previous, next, file) => write(key, previous, next, 0, file),
    increment: (key, seconds) => backend.increment(key, seconds),
    listAccounts: (offset, limit) => backend.listAccounts(offset, limit),
    listAdminIds: () => backend.listAdminIds(),
    async saveAdmin(id, expected, next) {
      // Only the opaque account HMAC belongs in the index.
      if (!/^[a-f0-9]{64}$/.test(id)) throw new Error("Invalid administrator ID");
      const key = "account:" + id;
      return backend.saveAdmin(id, expected === null ? "" : tag(key, expected), seal(key, next)!);
    },
  };
}

// Attachment replacement and the parent revision must succeed together.
// Keep a ceiling on encrypted attachments in the shared Redis database.
const writeScript = `
local current = redis.call("GET", KEYS[1])
if (current and string.sub(current, 1, 64) or "") ~= ARGV[1] then return 0 end
if #KEYS >= 4 then
  local bytes = tonumber(redis.call("GET", KEYS[4]) or "0") - redis.call("STRLEN", KEYS[3]) + #ARGV[5]
  local lastOld = 5 + tonumber(ARGV[6] or "0")
  for i=6,lastOld do bytes = bytes - redis.call("STRLEN", KEYS[i]) end
  for i=lastOld+1,#KEYS do
    if redis.call("TTL", KEYS[i]) < 0 or redis.call("GETRANGE", KEYS[i], 0, 63) ~= ARGV[6+i-lastOld] then return 0 end
    bytes = bytes + redis.call("STRLEN", KEYS[i])
  end
  if bytes > 128 * 1024 * 1024 then return -1 end
  for i=6,lastOld do redis.call("DEL", KEYS[i]) end
  for i=lastOld+1,#KEYS do
    redis.call("PERSIST", KEYS[i])
    redis.call("ZREM", KEYS[5], KEYS[i])
  end
  if ARGV[5] == "" then redis.call("DEL", KEYS[3]) else redis.call("SET", KEYS[3], ARGV[5]) end
  redis.call("SET", KEYS[4], bytes)
end
if ARGV[2] == "" then redis.call("DEL", KEYS[1])
elseif tonumber(ARGV[3]) > 0 then redis.call("SET", KEYS[1], ARGV[2], "EX", ARGV[3])
else redis.call("SET", KEYS[1], ARGV[2]) end
if ARGV[4] ~= "" then redis.call("LPUSH", KEYS[2], ARGV[4]) end
return 1`;
// Reserve at most 20 temporary 2 MiB parts across the shared free database.
// Incomplete transfers expire automatically, without touching any saved files.
const stageScript = `
local now = tonumber(ARGV[3])
redis.call("ZREMRANGEBYSCORE", KEYS[2], "-inf", now)
if redis.call("EXISTS", KEYS[1]) == 1 then return 0 end
if redis.call("ZCARD", KEYS[2]) >= 20 then return -1 end
redis.call("SET", KEYS[1], ARGV[1], "EX", ARGV[2])
redis.call("ZADD", KEYS[2], now + tonumber(ARGV[2]), KEYS[1])
redis.call("EXPIRE", KEYS[2], ARGV[2])
return 1`;
const countScript = `
local n = redis.call("INCR", KEYS[1])
if n == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end
return n`;
const adminScript = `
local current = redis.call("GET", KEYS[1])
if (current and string.sub(current, 1, 64) or "") ~= ARGV[1] then return 0 end
redis.call("SADD", KEYS[2], ARGV[3])
redis.call("SET", KEYS[1], ARGV[2])
return 1`;

export class SupplierCapacityError extends Error {}

export function redisDirectory(url: string, token: string, secret: string) {
  const prefix = "astraq:sp:v1:";
  async function command<T>(...args: (string | number)[]): Promise<T> {
    const response = await fetch(url, {
      method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(args), signal: AbortSignal.timeout(15_000), redirect: "error",
    });
    if (!response.ok) throw new Error("Supplier storage unavailable");
    const data = await response.json();
    if (data.error || data.result === undefined) throw new Error("Supplier storage unavailable");
    return data.result as T;
  }
  return encryptedDirectory({
    read: key => command<string | null>("GET", prefix + key),
    async write(key, expected, value, ttl, account, file) {
      const staging = prefix + "pending-files";
      if (key.startsWith("file:") && ttl && !expected && value) {
        const result = await command<number>("EVAL", stageScript, 2, prefix + key, staging,
          value, ttl, Math.floor(Date.now() / 1000));
        if (result === -1) throw new SupplierCapacityError();
        return result === 1;
      }
      const keys = [prefix + key, prefix + "accounts"];
      const args: (string | number)[] = [expected, value ?? "", ttl, account ?? "", file?.value ?? ""];
      if (file) keys.push(prefix + file.key, prefix + "attachment-bytes");
      if (file?.remove?.length || file?.promote?.length) {
        const { remove = [], promote = [] } = file;
        keys.push(staging, ...remove.map(k => prefix + k), ...promote.map(p => prefix + p.key));
        args.push(remove.length, ...promote.map(p => p.value));
      }
      const result = await command<number>("EVAL", writeScript, keys.length, ...keys, ...args);
      if (result === -1) throw new SupplierCapacityError();
      return result === 1;
    },
    increment: (key, seconds) => command<number>("EVAL", countScript, 1, prefix + key, seconds),
    listAccounts: (offset, limit) => command<string[]>("LRANGE", prefix + "accounts", offset, offset + limit - 1),
    listAdminIds: async () => (await command<string[]>("SMEMBERS", prefix + "admins")).sort(),
    async saveAdmin(id, expected, sealed) {
      return await command<number>("EVAL", adminScript, 2, prefix + "account:" + id, prefix + "admins",
        expected, sealed, id) === 1;
    },
  }, secret);
}
