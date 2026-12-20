import { scryptSync } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { createSupplierAuth, type AuthDeps } from "./supplierAuth";
import type { CompanyDetails } from "../src/lib/supplierApplication";

const email = "office@example.test";
const admin = "team@example.test";
const password = "Test password 123!";
const notice = "2026-12-17";
const company: CompanyDetails = {
  country: "AU", currency: "AUD", company: "Demo", registration: "123456789",
  type: "parts", models: ["AT01D"], categories: ["d-engine/engine/complete"],
  products: "", name: "Contact", phone: "+61 3 5550 0000", email,
};

function fixture() {
  let time = 0;
  const entries = new Map<string, { value: string; expiry: number }>();
  function read(key: string) {
    const entry = entries.get(key);
    if (entry && entry.expiry <= time) entries.delete(key);
    return entries.get(key);
  }
  const mail = vi.fn<AuthDeps["mail"]>().mockResolvedValue(undefined);
  const deps: AuthDeps = {
    secret: "local-test-secret-for-supplier-accounts",
    admins: [admin.toUpperCase()], ip: "127.0.0.1", local: false, mail,
    store: {
      async get(key) { return read(key)?.value ?? null; },
      async cas(key, expected, next, ttl = Infinity) {
        if ((read(key)?.value ?? null) !== expected) return false;
        if (next === null) entries.delete(key);
        else entries.set(key, { value: next, expiry: time + ttl });
        return true;
      },
      async increment(key, ttl) {
        const old = read(key);
        const count = Number(old?.value ?? 0) + 1;
        entries.set(key, { value: String(count), expiry: old?.expiry ?? time + ttl });
        return count;
      },
    },
  };
  const auth = createSupplierAuth(deps);
  const code = () => mail.mock.calls.at(-1)![2];
  async function register() {
    await auth.issue(email, "register");
    return auth.register(company, password, code(), notice);
  }
  return { auth, deps, mail, code, entries, register, advance(seconds: number) { time += seconds; } };
}

const request = (cookie: string) => new Request("https://example.test/api/supplier", {
  headers: { cookie: "language=en; " + cookie.split(";")[0] },
});

describe("Supplier email verification", () => {
  it("scopes six-digit codes to email and purpose and expires them after ten minutes", async () => {
    const { auth, mail, code, advance, entries } = fixture();
    await expect(auth.issue("not an email", "register")).rejects.toMatchObject({ code: "invalid" });
    await expect(auth.issue("  Office@Example.Test ", "register")).resolves.toBeUndefined();
    expect(mail).toHaveBeenCalledWith(email, "register", expect.stringMatching(/^\d{6}$/));
    const challenge = [...entries].find(([key]) => key.startsWith("code:register:"))![1];
    expect(JSON.parse(challenge.value)).toEqual({ digest: expect.stringMatching(/^[a-f0-9]{64}$/), nonce: expect.any(String) });
    await expect(auth.reset(email, password, code())).rejects.toMatchObject({ code: "invalidCode" });
    await expect(auth.register({ ...company, email: "other@example.test" }, password, code(), notice))
      .rejects.toMatchObject({ code: "invalidCode" });
    advance(600);
    await expect(auth.register(company, password, code(), notice)).rejects.toMatchObject({ code: "invalidCode" });
  });

  it("invalidates a challenge after five concurrent wrong guesses and on delivery failure", async () => {
    const { auth, mail, code } = fixture();
    await auth.issue(email, "register");
    const wrong = code() === "123456" ? "654321" : "123456";
    await Promise.all(Array.from({ length: 5 }, () =>
      expect(auth.register(company, password, wrong, notice)).rejects.toMatchObject({ code: "invalidCode" })));
    await expect(auth.register(company, password, code(), notice)).rejects.toMatchObject({ code: "invalidCode" });
    mail.mockRejectedValueOnce(new Error("mail provider error"));
    await expect(auth.issue(email, "reset")).rejects.toMatchObject({ code: "unavailable" });
    await expect(auth.reset(email, password, code())).rejects.toMatchObject({ code: "invalidCode" });
  });

  it("limits resend by purpose and applies aggregate limits for email and IP", async () => {
    const { auth, advance, mail } = fixture();
    await auth.issue(email, "register");
    await expect(auth.issue(email, "register")).rejects.toMatchObject({ code: "rateLimit" });
    await auth.issue(email, "reset");
    for (let i = 0; i < 3; ++i) {
      advance(60);
      await auth.issue(email, "register");
    }
    advance(60);
    await expect(auth.issue(email, "register")).rejects.toMatchObject({ code: "rateLimit" });
    expect(mail).toHaveBeenCalledTimes(5);
    advance(3600);
    for (let i = 0; i < 20; ++i) await auth.issue(i + "@example.test", "reset");
    await expect(auth.issue(email, "reset")).rejects.toMatchObject({ code: "rateLimit" });
  });

  it("validates password length by code point before consuming the code", async () => {
    const { auth, code } = fixture();
    await auth.issue(email, "register");
    for (const weak of ["Aa1!" + "🚚".repeat(3), " ".repeat(8), "Aa1!" + "🚚".repeat(125),
      "missing1!", "MISSING1!", "Missing!", "Missing1", "Missing1 ", "Missing1字"]) {
      await expect(auth.register(company, weak, code(), notice)).rejects.toMatchObject({ code: "weakPassword" });
    }
    const minimum = "Aa1!" + "🚚".repeat(4);
    await expect(auth.register(company, minimum, code(), notice)).resolves.toHaveProperty("user.role", "supplier");
    await expect(auth.login(email, minimum)).resolves.toHaveProperty("user.role", "supplier");
  });

  it("checks administrator passwords before consuming the code and accepts both length limits", async () => {
    const { auth, code, advance } = fixture();
    for (const next of ["Abcdef1!", "Aa1＃" + "🚚".repeat(124)]) {
      await auth.issue(admin, "reset");
      for (const weak of ["Abcde1!", "abcdefg1!", "ABCDEFG1!", "Abcdefg!", "Abcdefg1"]) {
        await expect(auth.reset(admin, weak, code())).rejects.toMatchObject({ code: "weakPassword" });
      }
      await auth.reset(admin, next, code());
      await expect(auth.login(admin, next)).resolves.toHaveProperty("user.role", "admin");
      advance(60);
    }
  });
});

describe("Supplier account and sessions", () => {
  it("checks a supplier's credentials before disclosing a wrong portal, including for an allowlisted supplier", async () => {
    const { register, entries, deps, code, advance } = fixture();
    const { user, cookie } = await register();
    const listed = createSupplierAuth({ ...deps, admins: [email] });
    const original = entries.get("account:" + user.id)!.value;
    const changed = "Another password 456#";
    await expect(listed.login(email, changed, "admin")).rejects.toMatchObject({ code: "credentials" });
    await expect(listed.login(email, password, "admin")).rejects.toMatchObject({ code: "wrongPortal" });
    expect([...entries.keys()].filter(key => key.startsWith("session:"))).toHaveLength(1);
    await listed.issue(email, "reset");
    const wrong = code() === "123456" ? "654321" : "123456";
    await expect(listed.reset(email, changed, wrong, "admin")).rejects.toMatchObject({ code: "invalidCode" });
    await expect(listed.reset(email, changed, code(), "admin")).rejects.toMatchObject({ code: "wrongPortal" });
    await expect(listed.reset(email, changed, code(), "supplier")).rejects.toMatchObject({ code: "invalidCode" });
    expect(entries.get("account:" + user.id)!.value).toBe(original);
    expect(await listed.current(request(cookie))).toEqual(user);
    advance(60);
    await listed.issue(email, "reset");
    await listed.reset(email, changed, code(), "supplier");
    expect(await listed.current(request(cookie))).toBeNull();
    expect((await listed.login(email, changed, "supplier")).user).toEqual(user);
  }, 15000);

  it("prevents first-time staff setup through the supplier portal and hides missing or revoked accounts", async () => {
    const { auth, entries, deps, code, advance } = fixture();
    await auth.issue(admin, "reset");
    await expect(auth.reset(admin, password, code(), "supplier")).rejects.toMatchObject({ code: "wrongPortal" });
    await auth.issue(email, "reset");
    await expect(auth.reset(email, password, code(), "supplier")).rejects.toMatchObject({ code: "credentials" });
    expect([...entries.keys()].some(key => key.startsWith("account:"))).toBe(false);
    advance(60);
    await auth.issue(admin, "reset");
    await auth.reset(admin, password, code(), "admin");
    const removed = createSupplierAuth({ ...deps, admins: [] });
    await expect(removed.login(admin, password, "supplier")).rejects.toMatchObject({ code: "credentials" });
    advance(60);
    await removed.issue(admin, "reset");
    await expect(removed.reset(admin, password, code(), "supplier")).rejects.toMatchObject({ code: "credentials" });
  });

  it("accepts an existing password at login without allowing it as a new password", async () => {
    const { auth, register, entries, code } = fixture();
    const { user } = await register();
    const old = "plainletters";
    const entry = entries.get("account:" + user.id)!;
    const stored = JSON.parse(entry.value);
    stored.passwordHash = scryptSync(old, stored.salt, 32, {
      N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024,
    }).toString("hex");
    entry.value = JSON.stringify(stored);
    await expect(auth.login(email, old)).resolves.toHaveProperty("user.id", user.id);
    await auth.issue(email, "reset");
    await expect(auth.reset(email, old, code())).rejects.toMatchObject({ code: "weakPassword" });
  });

  it("has one registration winner, a clean account DTO, and opaque revocable cookies", async () => {
    const { auth, code, entries, advance } = fixture();
    await auth.issue(email, "register");
    const input = { ...company, email: " Office@Example.Test ", role: "admin", password, code: code() };
    const submit = () => auth.register(input, password, code(), notice);
    const results = await Promise.allSettled([submit(), submit()]);
    expect(results.filter(item => item.status === "rejected")).toMatchObject([{ reason: { code: "invalidCode" } }]);
    const { cookie, user } = results.find(item => item.status === "fulfilled")!.value;
    expect(user).toEqual({
      email, company, role: "supplier", noticeVersion: notice,
      id: expect.stringMatching(/^[0-9a-f]{64}$/), createdAt: expect.any(String),
    });
    expect(cookie).toMatch(/^__Host-[^=]+=[a-zA-Z0-9_-]{43}; Path=\/; HttpOnly; SameSite=Strict; Secure; Max-Age=28800$/);
    const token = cookie.split(";")[0].split("=")[1];
    const stored = JSON.stringify([...entries]);
    expect(stored).not.toContain(password);
    expect(stored).not.toContain(token);
    expect(entries.get("account:" + user.id)?.expiry).toBe(Infinity);
    expect(await auth.userById(user.id)).toEqual(user);
    expect(await auth.userById("session:" + user.id)).toBeNull();
    expect(await auth.current(request(cookie))).toEqual(user);
    expect(await auth.current(request(cookie.replace(token, "invalid")))).toBeNull();
    advance(60);
    await auth.issue(email, "register");
    await expect(submit()).rejects.toMatchObject({ code: "duplicate" });
    expect(await auth.logout(request(cookie))).toContain("Max-Age=0");
    expect(await auth.current(request(cookie))).toBeNull();
  });

  it("rotates sessions, enforces the server TTL and signs out all sessions on password reset", async () => {
    const { auth, register, code, advance, entries } = fixture();
    const { user, cookie } = await register();
    const login = await auth.login(email, password);
    expect(login.cookie).not.toEqual(cookie);
    expect(login.user).toEqual(user);
    const initial = JSON.parse(entries.get("account:" + user.id)!.value);
    await auth.issue(email, "reset");
    const changed = "Another password 456#";
    await auth.reset(email, changed, code());
    await expect(auth.reset(email, password, code())).rejects.toMatchObject({ code: "invalidCode" });
    expect(await auth.current(request(cookie))).toBeNull();
    expect(await auth.current(request(login.cookie))).toBeNull();
    const final = JSON.parse(entries.get("account:" + user.id)!.value);
    expect(final.salt).not.toEqual(initial.salt);
    expect(final.passwordHash).not.toEqual(initial.passwordHash);
    await expect(auth.login(email, password)).rejects.toMatchObject({ code: "credentials" });
    const updated = await auth.login(email, changed);
    expect(updated.user).toEqual(user);
    advance(8 * 3600);
    expect(await auth.current(request(updated.cookie))).toBeNull();
    expect(await auth.userById(user.id)).toEqual(user);
  }, 15000);

  it("rejects missing accounts and rate-limits subsequent login attempts", async () => {
    const { auth, code, entries } = fixture();
    await auth.issue(email, "reset");
    await expect(auth.reset(email, password, code())).rejects.toMatchObject({ code: "credentials" });
    await expect(auth.login(email, password)).rejects.toMatchObject({ code: "credentials" });
    const counter = [...entries].find(([key]) => key.startsWith("login:account:"))![1];
    counter.value = "12";
    await expect(auth.login(email, password)).rejects.toMatchObject({ code: "rateLimit" });
  });

  it("reserves staff emails and revokes staff access as soon as the allowlist changes", async () => {
    const { auth, deps, code } = fixture();
    await auth.issue(admin, "register");
    await expect(auth.register({ ...company, email: admin }, password, code(), notice)).rejects.toMatchObject({ code: "duplicate" });
    await auth.issue(admin, "reset");
    await auth.reset(admin, password, code());
    const { cookie, user } = await auth.login(admin, password);
    expect(user.role).toBe("admin");
    expect(user.company).toBeUndefined();
    expect(await auth.current(request(cookie))).toEqual(user);
    const removed = createSupplierAuth({ ...deps, admins: [] });
    expect(await removed.current(request(cookie))).toBeNull();
    await expect(removed.login(admin, password)).rejects.toMatchObject({ code: "credentials" });
  }, 10000);

  it("never promotes an existing supplier via the allowlist, including through reset", async () => {
    const { register, deps, code } = fixture();
    const { user } = await register();
    const listed = createSupplierAuth({ ...deps, admins: [email], local: true });
    await listed.issue(email, "reset");
    await listed.reset(email, password, code());
    const login = await listed.login(email, password);
    expect(login.user).toEqual(user);
    expect(login.cookie).not.toContain("Secure");
    expect(await createSupplierAuth(deps).current(request(login.cookie))).toBeNull();
  }, 10000);
});
