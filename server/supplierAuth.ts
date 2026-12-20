import { createHmac, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { CompanyDetails } from "../src/lib/supplierApplication.js";
import { checkNewPassword, validLoginPassword } from "../src/lib/supplierPassword.js";
import type { SupplierStore } from "./supplierStore.js";
import type { AdminRow } from "../src/lib/supplierWorkspace.js";

export const procurementInbox = "wei.zhang@astraq.com.au";
export const superAdminEmail = (local: boolean) => local ? "procurement@example.test" : procurementInbox;

export type AuthUser = {
  id: string;
  email: string;
  role: "admin" | "supplier";
  company?: CompanyDetails;
  createdAt: string;
  noticeVersion?: string;
  // Private account metadata. Never accept an access grant from the browser.
  adminAccess?: {
    managed: boolean;
    status: AdminRow["status"];
    version: string;
    changedBy: string;
    updatedAt: string;
  };
};

type Purpose = "register" | "reset";
export type AuthDeps = {
  store: SupplierStore;
  secret: string;
  admins: string[];
  local: boolean;
  ip: string;
  mail: (email: string, purpose: Purpose, code: string) => Promise<void>;
};

export class AuthError extends Error {
  constructor(readonly code: "invalid" | "invalidCode" | "credentials" | "wrongPortal" | "weakPassword" | "rateLimit" | "unavailable" | "duplicate") {
    super(code);
  }
}

const CODE_SECONDS = 600;
const SESSION_SECONDS = 8 * 60 * 60;
const emailSchema = z.string().trim().max(254).toLowerCase().pipe(z.email());
export type Account = { user: AuthUser; salt: string; passwordHash: string | null };
type Challenge = { nonce: string; digest: string; accessVersion?: string };
type Session = { id: string; version: string };

function normaliseEmail(value: string) {
  const result = emailSchema.safeParse(value);
  if (!result.success) throw new AuthError("invalid");
  return result.data;
}

// scrypt uses about 32 MiB per derivation. Keep the expensive work off the event loop.
function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, result) => {
      if (error) reject(new AuthError("unavailable"));
      else resolve(result);
    });
  });
}

async function encodeAccount(user: AuthUser, password: string): Promise<Account> {
  const salt = randomBytes(16).toString("hex");
  const passwordHash = (await derive(password, salt)).toString("hex");
  return { user, salt, passwordHash };
}

export function createSupplierAuth({ store, secret, local, admins, ip, mail }: AuthDeps) {
  if (!secret) throw new AuthError("unavailable");
  const allowed = new Set(admins.map(value => value.trim().toLowerCase()));
  const owner = superAdminEmail(local);
  function authorised(user: AuthUser, settingPassword = false) {
    if (user.role === "supplier") return !user.adminAccess;
    if (user.role !== "admin") return false;
    const access = user.adminAccess;
    if (access && access.status !== "active" && !(settingPassword && access.status === "pending")) return false;
    if (access?.managed) return user.email !== owner && allowed.has(owner);
    return allowed.has(user.email);
  }
  const digest = (value: string) => createHmac("sha256", secret).update(value).digest("hex");
  const accountId = (email: string) => digest("account:" + email);
  const ipId = digest("ip:" + ip);
  const cookieName = local ? "astraq_supplier_local" : "__Host-astraq_supplier";
  const cookie = (token: string) => cookieName + "=" + token + "; Path=/; HttpOnly; SameSite=Strict"
    + (local ? "" : "; Secure") + "; Max-Age=" + (token ? SESSION_SECONDS : 0);

  async function limit(key: string, seconds: number, maximum: number) {
    if (await store.increment(key, seconds) > maximum) throw new AuthError("rateLimit");
  }

  async function issue(input: string, purpose: Purpose) {
    const email = normaliseEmail(input);
    if (purpose !== "register" && purpose !== "reset") throw new AuthError("invalid");
    const id = accountId(email);
    const key = "code:" + purpose + ":" + id;
    if (!await store.cas("cooldown:" + key, null, "1", 60)) throw new AuthError("rateLimit");
    await limit("mail:ip:" + ipId, 3600, 20);
    await limit("mail:account:" + id, 3600, 5);

    // Issue the same response and verification email regardless of account or role.
    // Only an email owner can reach the account checks in register/reset.
    const code = String(randomInt(1_000_000)).padStart(6, "0");
    const nonce = randomBytes(16).toString("hex");
    // A code issued before an account was added, disabled or re-enabled cannot
    // be used to claim its new grant. The email and public response stay the same.
    const accessVersion = purpose === "reset" ? (await account(id))?.user.adminAccess?.version : undefined;
    const value = JSON.stringify({ nonce, digest: digest(key + ":" + nonce + ":" + code), accessVersion });
    const previous = await store.get(key);
    if (!await store.cas(key, previous, value, CODE_SECONDS)) throw new AuthError("rateLimit");
    try {
      await mail(email, purpose, code);
    } catch {
      await store.cas(key, value, null);
      throw new AuthError("unavailable");
    }
  }

  async function consume(id: string, purpose: Purpose, code: string) {
    if (typeof code !== "string" || !/^\d{6}$/.test(code)) throw new AuthError("invalidCode");
    const key = "code:" + purpose + ":" + id;
    const value = await store.get(key);
    if (!value) throw new AuthError("invalidCode");
    const challenge: Challenge = JSON.parse(value);
    const attempts = await store.increment("attempts:" + challenge.nonce, CODE_SECONDS);
    const submitted = digest(key + ":" + challenge.nonce + ":" + code);
    if (attempts > 5 || !timingSafeEqual(Buffer.from(challenge.digest), Buffer.from(submitted))) {
      if (attempts >= 5) await store.cas(key, value, null);
      throw new AuthError("invalidCode");
    }
    // Concurrent requests and a newer code must never let the same challenge win twice.
    if (!await store.cas(key, value, null)) throw new AuthError("invalidCode");
    return challenge;
  }

  async function account(id: string) {
    if (!/^[a-f0-9]{64}$/.test(id)) return null;
    const value = await store.get("account:" + id);
    if (!value) return null;
    const record: Account = JSON.parse(value);
    if (record.user.id !== id || accountId(record.user.email) !== id) throw new AuthError("unavailable");
    return record;
  }

  async function signIn(record: Account) {
    const token = randomBytes(32).toString("base64url");
    // A fresh salt on password reset invalidates every old session, including
    // logins that were still computing their password hash during the reset.
    const session: Session = { id: record.user.id, version: record.salt };
    if (!await store.cas("session:" + digest(token), null, JSON.stringify(session), SESSION_SECONDS)) {
      throw new AuthError("unavailable");
    }
    return { user: record.user, cookie: cookie(token) };
  }

  async function register(company: CompanyDetails, password: string, code: string, noticeVersion: string) {
    const email = normaliseEmail(company.email);
    if (!checkNewPassword(password).valid) throw new AuthError("weakPassword");
    if (!noticeVersion) throw new AuthError("invalid");
    const id = accountId(email);
    await consume(id, "register", code);
    if (allowed.has(email) || email === owner || await account(id)) throw new AuthError("duplicate");
    const { country, currency, company: name, registration, type, models, categories, products, name: contact, phone } = company;
    const user: AuthUser = {
      id, email, role: "supplier", createdAt: new Date().toISOString(), noticeVersion,
      company: { country, currency, company: name, registration, type, models, categories, products, name: contact, phone, email },
    };
    const record = await encodeAccount(user, password);
    if (!await store.cas("account:" + id, null, JSON.stringify(record))) throw new AuthError("duplicate");
    return signIn(record);
  }

  async function login(input: string, password: string, role?: AuthUser["role"]) {
    const email = normaliseEmail(input);
    if (!validLoginPassword(password)) throw new AuthError("credentials");
    const id = accountId(email);
    await limit("login:ip:" + ipId, 900, 60);
    await limit("login:account:" + id, 900, 12);
    const record = await account(id);
    const hash = await derive(password, record?.salt ?? randomBytes(16).toString("hex"));
    if (!record?.passwordHash || !timingSafeEqual(hash, Buffer.from(record.passwordHash, "hex")) || !authorised(record.user)) {
      throw new AuthError("credentials");
    }
    // A portal mismatch is disclosed only to an authenticated, authorised account owner.
    if (role !== undefined && role !== record.user.role) throw new AuthError("wrongPortal");
    return signIn(record);
  }

  async function reset(input: string, password: string, code: string, role?: AuthUser["role"]) {
    const email = normaliseEmail(input);
    if (!checkNewPassword(password).valid) throw new AuthError("weakPassword");
    const id = accountId(email);
    const challenge = await consume(id, "reset", code);
    const key = "account:" + id;
    const previous = await store.get(key);
    // Allowlisted staff may initialise an account through email verification.
    // An existing supplier always retains its original role.
    const user: AuthUser | undefined = previous === null
      ? { id, email, role: "admin", createdAt: new Date().toISOString() }
      : JSON.parse(previous).user;
    if (!user || user.email !== email || user.id !== id || !authorised(user, true)) throw new AuthError("credentials");
    if (challenge.accessVersion !== user.adminAccess?.version) throw new AuthError("invalidCode");
    if (role !== undefined && role !== user.role) throw new AuthError("wrongPortal");
    if (user.adminAccess?.status === "pending") {
      user.adminAccess = { ...user.adminAccess, status: "active", updatedAt: new Date().toISOString(), version: randomUUID() };
    }
    const record = await encodeAccount(user, password);
    if (!await store.cas(key, previous, JSON.stringify(record))) throw new AuthError("invalidCode");
  }

  function sessionKey(request: Request) {
    const cookies = request.headers.get("cookie")?.split(";").map(entry => entry.trim())
      .filter(entry => entry.startsWith(cookieName + "="));
    if (cookies?.length !== 1) return null;
    const token = cookies[0].slice(cookieName.length + 1);
    return /^[A-Za-z0-9_-]{43}$/.test(token) ? "session:" + digest(token) : null;
  }

  async function current(request: Request) {
    const key = sessionKey(request);
    const raw = key && await store.get(key);
    if (!raw) return null;
    const session: Session = JSON.parse(raw);
    const record = await account(session.id);
    if (!record?.passwordHash || record.salt !== session.version) return null;
    if (!authorised(record.user)) return null;
    return record.user;
  }

  async function logout(request: Request) {
    const key = sessionKey(request);
    if (key) {
      const value = await store.get(key);
      if (value) await store.cas(key, value, null);
    }
    return cookie("");
  }

  async function userById(id: string) {
    return (await account(id))?.user ?? null;
  }

  return { issue, register, login, reset, current, logout, userById, accountId };
}
