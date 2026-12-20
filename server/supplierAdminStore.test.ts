import { randomBytes } from "node:crypto";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sqliteBackend } from "../scripts/supplierTrial";
import { encryptedDirectory, redisDirectory } from "./supplierStore";

vi.mock("node:sqlite", () => process.getBuiltinModule("node:sqlite"));
afterEach(() => { vi.unstubAllGlobals(); });

const secret = randomBytes(48).toString("hex");
const id = "a".repeat(64);
const legacyId = "b".repeat(64);
const key = "account:" + id;
const email = "procurement@example.test";
const admin = JSON.stringify({ email, enabled: true });
const disabled = JSON.stringify({ email, enabled: false });

describe("Supplier administrator storage", () => {
  it("persists an encrypted account and a separate ID index across SQLite restarts", async () => {
    const path = join(tmpdir(), "astraq-admin-" + randomBytes(16).toString("hex") + ".sqlite");
    let db = new DatabaseSync(path);
    try {
      const store = encryptedDirectory(sqliteBackend(db), secret);
      expect(await store.saveAdmin(id, null, admin)).toBe(true);
      db.close();
      db = new DatabaseSync(path);
      const backend = sqliteBackend(db);
      const reopened = encryptedDirectory(backend, secret);
      expect(await backend.read(key)).not.toContain(email);
      expect(db.prepare("SELECT * FROM admins").all()).toEqual([{ id }]);
      expect(await reopened.listAdminIds()).toEqual([id]);
      expect(await reopened.listAccounts(0, 10)).toEqual([]);
      expect(await reopened.get(key)).toBe(admin);
      await expect(encryptedDirectory(backend, "x".repeat(48)).get(key)).rejects.toThrow();
      expect(await reopened.cas(key, admin, disabled)).toBe(true);
      expect(await reopened.saveAdmin(id, disabled, admin)).toBe(true);
      expect(await reopened.listAdminIds()).toEqual([id]);
    } finally {
      if (db.isOpen) db.close();
      rmSync(path, { force: true });
    }
  });

  it("rejects stale writes, allows only one winner and preserves legacy supplier listings", async () => {
    const db = new DatabaseSync(":memory:");
    try {
      const store = encryptedDirectory(sqliteBackend(db), secret);
      await expect(store.saveAdmin(email, null, admin)).rejects.toThrow();
      expect(await store.cas("account:" + legacyId, null, "original")).toBe(true);
      expect(await store.saveAdmin(legacyId, null, admin)).toBe(false);
      expect(await store.listAdminIds()).toEqual([]);
      expect(await store.get("account:" + legacyId)).toBe("original");
      expect(await store.saveAdmin(legacyId, "original", "updated")).toBe(true);
      expect(await store.saveAdmin(id, null, admin)).toBe(true);
      const results = await Promise.all([
        store.saveAdmin(id, admin, disabled),
        store.saveAdmin(id, admin, "another change"),
      ]);
      expect(results.filter(Boolean)).toHaveLength(1);
      expect(await store.get(key)).toBe(results[0] ? disabled : "another change");
      expect(await store.listAdminIds()).toEqual([id, legacyId]);
      expect(await store.listAccounts(0, 10)).toEqual([legacyId]);
    } finally { db.close(); }
  });

  it("rolls back the account when the SQLite index write fails", async () => {
    const db = new DatabaseSync(":memory:");
    try {
      const store = encryptedDirectory(sqliteBackend(db), secret);
      db.exec("CREATE TRIGGER fail BEFORE INSERT ON admins BEGIN SELECT RAISE(ABORT, 'index failure'); END");
      await expect(store.saveAdmin(id, null, admin)).rejects.toThrow("index failure");
      expect(await store.get(key)).toBeNull();
      expect(await store.listAdminIds()).toEqual([]);
    } finally { db.close(); }
  });

  it("uses a single Redis script for each encrypted CAS and set insertion", async () => {
    const prefix = "astraq:sp:v1:";
    const calls: (string | number)[][] = [];
    const responses = [1, 0, [legacyId, id]];
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      calls.push(JSON.parse(String(init.body)));
      return Response.json({ result: responses.shift() });
    });
    const store = redisDirectory("https://kv.example.test", "test-only", secret);
    expect(await store.saveAdmin(id, null, admin)).toBe(true);
    expect(await store.saveAdmin(id, admin, disabled)).toBe(false);
    expect(await store.listAdminIds()).toEqual([id, legacyId]);
    expect(calls).toHaveLength(3);
    const [create, update, list] = calls;
    expect(create).toEqual(["EVAL", expect.stringContaining("SADD"), 2,
      prefix + key, prefix + "admins", "", expect.any(String), id]);
    expect(update).toEqual([...create.slice(0, 5), String(create[6]).slice(0, 64), expect.any(String), id]);
    expect(list).toEqual(["SMEMBERS", prefix + "admins"]);
    expect(JSON.stringify(calls)).not.toContain(email);
    expect(JSON.stringify(calls)).not.toContain(prefix + "accounts");
  });
});
