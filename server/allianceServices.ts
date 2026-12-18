import { createHmac, randomInt, randomUUID } from "node:crypto";
import { RESEND_SECONDS, type AllianceError } from "../src/lib/alliance.js";
import { createUploadStore } from "./allianceUploads.js";

export class ServiceError extends Error {
  constructor(readonly code: AllianceError) {
    super(code);
  }
}

export type Mail = {
  to: string;
  subject: string;
  text: string;
  reply_to?: string;
  attachments?: { filename: string; content: string }[];
};

export type AllianceServices = {
  issue: (email: string, ip: string, notify: (code: string) => Promise<void>) => Promise<void>;
  verify: (email: string, code: string) => Promise<string>;
  consume: (email: string, id: string) => Promise<void>;
  uploads: ReturnType<typeof createUploadStore>;
  mail: (message: Mail, id?: string) => Promise<void>;
};

// Redis executes each script atomically, including across parallel serverless instances.
const reserve = `
  if redis.call("EXISTS", KEYS[1]) == 1 then return 0 end
  local function count(key)
    local n = redis.call("INCR", key)
    if n == 1 then redis.call("EXPIRE", key, 3600) end
    return n
  end
  if count(KEYS[2]) > 20 or count(KEYS[3]) > 5 then return 0 end
  redis.call("SET", KEYS[1], "1", "EX", ARGV[1])
  return 1
`;

const save = `
  redis.call("HSET", KEYS[1], "id", ARGV[1], "digest", ARGV[2], "attempts", 0)
  return redis.call("EXPIRE", KEYS[1], 600)
`;

const check = `
  local digest = redis.call("HGET", KEYS[1], "digest")
  if not digest then return false end
  if digest == ARGV[1] then return redis.call("HGET", KEYS[1], "id") end
  if redis.call("HINCRBY", KEYS[1], "attempts", 1) >= 5 then redis.call("DEL", KEYS[1]) end
  return false
`;

const consume = `
  if redis.call("HGET", KEYS[1], "id") == ARGV[1] then return redis.call("DEL", KEYS[1]) end
  return 0
`;

export function allianceServices(env: Record<string, string | undefined>): AllianceServices {
  return createServices(env, "alliance");
}

export type StoreServices = Omit<AllianceServices, "uploads">;

export function storeServices(env: Record<string, string | undefined>): StoreServices {
  return createServices(env, "store");
}

function createServices(env: Record<string, string | undefined>, purpose: "alliance" | "store"): AllianceServices {
  const key = env.RESEND_API_KEY;
  const from = env.ALLIANCE_FROM;
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
  if (!key || !from || !url?.startsWith("https://") || !token) {
    throw new ServiceError("unavailable");
  }

  const digest = (value: string) => createHmac("sha256", key).update(value).digest("hex");
  // The route determines the purpose. Existing partner sessions retain their original keys.
  const session = (email: string) => purpose + ":" + digest(email);
  const codeDigest = (email: string, code: string) =>
    digest((purpose === "store" ? "store:" : "") + email + ":" + code);
  const redis = async (script: string, keys: string[], ...args: string[]) => {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", script, keys.length, ...keys, ...args]),
      signal: AbortSignal.timeout(15_000),
    });
    const data = await response.json();
    if (!response.ok || data?.error || data?.result === undefined) {
      throw new ServiceError("unavailable");
    }
    return data.result as string | number | null;
  };

  return {
    async issue(email, ip, notify) {
      const prefix = session(email);
      // Separate resend timers, with shared hourly limits across both forms.
      const allowed = await redis(reserve, [
        prefix + ":cooldown", "alliance:ip:" + digest(ip), "alliance:" + digest(email) + ":hour",
      ], String(RESEND_SECONDS));
      if (allowed !== 1) throw new ServiceError("rateLimit");
      const code = String(randomInt(1_000_000)).padStart(6, "0");
      await notify(code);
      const saved = await redis(save, [prefix], randomUUID(), codeDigest(email, code));
      if (saved !== 1) throw new ServiceError("unavailable");
    },
    uploads: createUploadStore(redis, key),
    async verify(email, code) {
      const id = await redis(check, [session(email)], codeDigest(email, code));
      if (typeof id !== "string" || !id) throw new ServiceError("invalidCode");
      return id;
    },
    async consume(email, id) {
      const deleted = await redis(consume, [session(email)], id);
      // A Store enquiry must win the atomic compare-and-delete before it can send.
      if (purpose === "store" && deleted !== 1) throw new ServiceError("invalidCode");
    },
    async mail(message, id) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          ...(id && { "Idempotency-Key": `${purpose}/${id}` }),
        },
        body: JSON.stringify({ from, ...message }),
        signal: AbortSignal.timeout(id ? 60_000 : 15_000),
      });
      if (!response.ok) throw new ServiceError("delivery");
      const result = await response.json();
      if (typeof result?.id !== "string" || !result.id) throw new ServiceError("delivery");
    },
  };
}
