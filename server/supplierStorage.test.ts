import { randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sqliteBackend } from "../scripts/supplierTrial";
import { handleSupplier } from "./supplier";
import { encryptedDirectory, redisDirectory, SupplierCapacityError } from "./supplierStore";

vi.mock("node:sqlite", () => process.getBuiltinModule("node:sqlite"));
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

const secret = randomBytes(48).toString("hex");

describe("Supplier storage and cloud configuration", () => {
  it("fails closed outside the configured production environment, with no local code fallback", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const origin = "https://portal.example.test";
    const configured = {
      SUPPLIER_SECRET: secret, SUPPLIER_ADMIN_EMAILS: "staff@example.test", RESEND_API_KEY: "test-only",
      ALLIANCE_FROM: "sender@example.test", KV_REST_API_URL: "https://kv.example.test", KV_REST_API_TOKEN: "example",
    };
    for (const env of [{}, { ...configured, VERCEL_ENV: "preview" }, { ...configured, SUPPLIER_SECRET: "" },
      { ...configured, SUPPLIER_ADMIN_EMAILS: "not-an-email" },
      { ...configured, KV_REST_API_TOKEN: "", UPSTASH_REDIS_REST_TOKEN: "another-store" }]) {
      const response = await handleSupplier(new Request(origin + "/api/supplier", {
        method: "POST", headers: { origin, "Content-Type": "application/json", "X-ASTRAQ-Portal": "1" },
        body: JSON.stringify({ action: "code", purpose: "register", email: "example@example.test" }),
      }), env);
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ error: "unavailable" });
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("binds encrypted records to their owner and rejects a changed encryption key", async () => {
    const db = new DatabaseSync(":memory:");
    try {
      const backend = sqliteBackend(db);
      const store = encryptedDirectory(backend, secret);
      await store.cas("survey:a", null, "private");
      const encrypted = await backend.read("survey:a");
      expect(encrypted).not.toContain("private");
      await backend.write("survey:b", "", encrypted, 0, null);
      await expect(store.get("survey:b")).rejects.toThrow();
      await expect(encryptedDirectory(backend, "x".repeat(48)).get("survey:a")).rejects.toThrow();
      expect(await store.get("survey:a")).toBe("private");
    } finally { db.close(); }
  });

  it("expires codes and rate counters while keeping the account index stable", async () => {
    vi.useFakeTimers();
    const db = new DatabaseSync(":memory:");
    try {
      const store = encryptedDirectory(sqliteBackend(db), secret);
      expect(await store.cas("account:one", null, "original")).toBe(true);
      expect(await store.cas("account:one", "original", "second")).toBe(true);
      expect(await store.listAccounts(0, 20)).toEqual(["one"]);
      await store.cas("code:test", null, "token", 60);
      expect(await store.increment("rate", 60)).toBe(1);
      vi.advanceTimersByTime(50_000);
      expect(await store.increment("rate", 60)).toBe(2);
      vi.advanceTimersByTime(10_100);
      expect(await store.get("code:test")).toBeNull();
      expect(await store.increment("rate", 60)).toBe(1);
      expect(await store.get("account:one")).toBe("second");
    } finally { db.close(); }
  });

  it("sends one encrypted Redis write for the survey and a maximum-size file, and reports capacity errors", async () => {
    let args: (string | number)[] = [];
    const fetch = vi.fn(async (_url: string, init: RequestInit) => {
      args = JSON.parse(String(init.body));
      return Response.json({ result: -1 });
    });
    vi.stubGlobal("fetch", fetch);
    const store = redisDirectory("https://kv.example.test", "test-only", secret);
    const content = Buffer.alloc(2 * 1024 * 1024, 15).toString("base64");
    await expect(store.commit("survey:id", null, "private company",
      { key: "file:id:registration", value: content })).rejects.toBeInstanceOf(SupplierCapacityError);
    expect(fetch).toHaveBeenCalledOnce();
    expect(args[0]).toBe("EVAL");
    expect(args[2]).toBe(4);
    expect(JSON.stringify(args)).not.toContain("private company");
    const file = String(args.at(-1));
    expect(file).not.toContain(content.slice(0, 40));
    expect(file.length).toBeLessThan(content.length + 128);
  });
});
