import { randomBytes, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sqliteBackend } from "../scripts/supplierTrial";
import { emptyCompany } from "../src/lib/supplierApplication";
import { MAX_FILE_BYTES } from "../src/lib/supplierFiles";
import { FILE_PART_BYTES, SUPPLIER_API, SUPPLIER_BODY_LIMIT } from "../src/lib/supplierWorkspace";
import { processSupplier } from "./supplier";
import { createSupplierAuth } from "./supplierAuth";
import { encryptedDirectory, redisDirectory, SupplierCapacityError, type SupplierDirectory } from "./supplierStore";
import { receiveFile, uploadFile } from "./supplierTransfers";

vi.mock("node:sqlite", () => process.getBuiltinModule("node:sqlite"));

const secret = randomBytes(48).toString("hex");
const slot = "registration";
const key = "file:owner:" + slot;

function document(size: number) {
  const bytes = Buffer.alloc(size);
  for (let offset = 0; offset < size; offset += FILE_PART_BYTES) {
    bytes.fill(1 + offset / FILE_PART_BYTES, offset, Math.min(size, offset + FILE_PART_BYTES));
  }
  bytes.write("%PDF-1.7");
  bytes.write("%%EOF", size - 5);
  return bytes;
}

function split(bytes: Buffer) {
  const id = randomUUID();
  return Array.from({ length: Math.ceil(bytes.length / FILE_PART_BYTES) }, (_, index) => ({
    name: "certificate.pdf",
    content: bytes.subarray(index * FILE_PART_BYTES, (index + 1) * FILE_PART_BYTES).toString("base64"),
    part: { id, index, size: bytes.length },
  }));
}

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("Encrypted supplier transfers", () => {
  let db: DatabaseSync;
  let store: SupplierDirectory;
  beforeEach(() => {
    db = new DatabaseSync(":memory:");
    store = encryptedDirectory(sqliteBackend(db), secret);
  });
  afterEach(() => db.close());

  it("round-trips a 10 MiB file in bounded HTTP requests, then replaces and removes every part", async () => {
    const config = { store, secret, local: true, admins: [], send: vi.fn() };
    let code = "";
    const auth = createSupplierAuth({ ...config, ip: "local", mail: async (_, __, value) => { code = value; } });
    const company = { ...emptyCompany, email: "example@example.test", type: "indirect" as const };
    await auth.issue(company.email, "register");
    const { cookie, user } = await auth.register(company, "Test-only1!", code, "test");
    const origin = "https://portal.example.test";
    async function post(action: string, revision: number, data: object, status = 200) {
      const body = JSON.stringify({ action, id: user.id, slot, revision, ...data });
      expect(Buffer.byteLength(body)).toBeLessThan(SUPPLIER_BODY_LIMIT);
      const response = await processSupplier(new Request(origin + SUPPLIER_API, {
        method: "POST", headers: { origin, cookie: cookie.split(";")[0], "Content-Type": "application/json",
          "X-ASTRAQ-Portal": "1" }, body,
      }), () => config);
      const index = (data as { file?: { part?: { index?: number } } }).file?.part?.index;
      expect(response.status, `${action} revision ${revision}, part ${index}`).toBe(status);
      const text = await response.text();
      expect(Buffer.byteLength(text)).toBeLessThan(SUPPLIER_BODY_LIMIT);
      return JSON.parse(text);
    }
    const stored = () => db.prepare("SELECT k, expires FROM records WHERE k LIKE 'file:%'").all();
    for (const [revision, size] of [MAX_FILE_BYTES, FILE_PART_BYTES + 25].entries()) {
      const bytes = document(size);
      const parts = split(bytes);
      const old = stored().map(row => row.k);
      for (const [index, file] of parts.entries()) {
        const result = await post("upload", revision, { file });
        if (index < parts.length - 1) {
          expect(result).toEqual({ staged: true });
          expect(stored().filter(row => row.expires === 0)).toHaveLength(old.length);
        } else {
          expect(result).toMatchObject({ revision: revision + 1, files: [{ slot, name: file.name, size }] });
          expect(result).not.toHaveProperty("fileParts");
        }
      }
      const rows = stored();
      expect(rows).toHaveLength(parts.length);
      expect(rows.every(row => row.expires === 0)).toBe(true);
      if (old.length) expect(rows.filter(row => old.includes(row.k)).map(row => row.k))
        .toEqual(["file:" + user.id + ":" + slot]);
      const saved = db.prepare("SELECT v FROM records WHERE k=?").get(rows[0].k)!;
      expect(String(saved.v).includes(parts[0].content.slice(0, 80))).toBe(false);
      await post("download", revision + 1, {}, 400);
      const decoded: Buffer[] = [];
      for (const { part } of parts) {
        const data = await post("download", revision + 1, { index: part.index });
        decoded.push(Buffer.from(data.content, "base64"));
      }
      expect(Buffer.concat(decoded).equals(bytes)).toBe(true);
    }
    await post("download", 2, { index: 2 }, 400);
    await post("download", 1, { index: 0 }, 409);
    expect(await post("upload", 2, { file: null })).toMatchObject({ revision: 3, files: [] });
    expect(stored()).toEqual([]);
    expect(config.send).not.toHaveBeenCalled();
  }, 20000);

  it("rejects missing, mismatched, malformed and expired parts without changing the previous file", async () => {
    vi.useFakeTimers();
    const [first, last] = split(document(FILE_PART_BYTES + 100));
    const receive = (file: typeof first) => receiveFile(store, "owner", key, slot, 1, file);
    const previous = document(100).toString("base64");
    await store.commit("survey:owner", null, "old", { key, value: previous });
    expect(await receive(last)).toBe("conflict");
    expect(await receive({ ...first, content: last.content })).toBe("file");
    expect(await receive(first)).toBe("staged");
    expect(await receive(first)).toBe("conflict");
    expect(await receive({ ...last, name: "other.pdf" })).toBe("conflict");
    expect(await receiveFile(store, "owner", key, slot, 2, last)).toBe("conflict");
    expect(await receive({ ...last, content: Buffer.alloc(100).toString("base64") })).toBe("file");
    const checked = await receive(last);
    if (typeof checked === "string" || !checked.promote) throw new Error("Expected a multipart attachment");
    vi.advanceTimersByTime(601000);
    expect(await receive(last)).toBe("conflict");
    expect(await store.commit("survey:owner", "old", "new", {
      key, value: last.content, promote: checked.promote,
    })).toBe(false);
    expect(await store.get("survey:owner")).toBe("old");
    expect(await store.get(key)).toBe(previous);
  });

  it("keeps all saved parts if a concurrent survey edit wins before the final commit", async () => {
    const old = document(100).toString("base64");
    const oldKey = key + ":old:0";
    await store.cas(oldKey, null, old);
    await store.commit("survey:owner", null, "initial", { key, value: old });
    const [first, last] = split(document(FILE_PART_BYTES + 200));
    await receiveFile(store, "owner", key, slot, 1, first);
    const checked = await receiveFile(store, "owner", key, slot, 1, last);
    if (typeof checked === "string" || !checked.promote) throw new Error("Expected a multipart attachment");
    expect(await store.commit("survey:owner", "initial", "edited")).toBe(true);
    expect(await store.commit("survey:owner", "initial", "stale", {
      key, value: last.content, promote: checked.promote, remove: [oldKey],
    })).toBe(false);
    expect(await store.get("survey:owner")).toBe("edited");
    expect(await store.get(key)).toBe(old);
    expect(await store.get(oldKey)).toBe(old);
    expect(db.prepare("SELECT expires FROM records WHERE k=?").get(checked.promote[0].key)?.expires).toBeGreaterThan(0);
  });
});

describe("Supplier transfer limits", () => {
  it("rejects sizes and indexes outside the supported range before staging", () => {
    const first = split(document(FILE_PART_BYTES + 1))[0];
    for (const bad of [{ size: MAX_FILE_BYTES + 1 }, { size: FILE_PART_BYTES }, { index: 5 }, { index: -1 }]) {
      expect(uploadFile.safeParse({ ...first, part: { ...first.part, ...bad } }).success).toBe(false);
    }
  });

  it("sends only one encrypted part per Redis request and propagates both capacity limits", async () => {
    const store = redisDirectory("https://kv.example.test", "test-only", secret);
    const parts = split(document(MAX_FILE_BYTES));
    const staged = new Map<string, string>();
    let atCapacity = false;
    vi.stubGlobal("fetch", async (_: string, init: RequestInit) => {
      const body = String(init.body);
      expect(Buffer.byteLength(body)).toBeLessThan(SUPPLIER_BODY_LIMIT);
      const [command, script, count, ...params] = JSON.parse(body);
      if (command === "GET") return Response.json({ result: staged.get(script) });
      expect(command).toBe("EVAL");
      if (count === 1) return Response.json({ result: 1 }); // rate limit
      const keys = params.slice(0, count);
      const args = params.slice(count);
      if (count === 2) {
        expect(keys[1]).toMatch(/:pending-files$/);
        expect(args[1]).toBe(600);
        expect(body.includes(parts[0].content.slice(0, 80))).toBe(false);
        if (!atCapacity) staged.set(keys[0], args[0]);
      } else {
        expect(count).toBe(5 + 1 + staged.size);
        expect(keys.slice(6)).toEqual([...staged.keys()]);
        expect(args[5]).toBe(1);
        expect(args.slice(6)).toEqual([...staged.values()].map(v => v.slice(0, 64)));
        expect(body.includes("private survey")).toBe(false);
      }
      return Response.json({ result: atCapacity ? -1 : 1 });
    });
    const receive = (file: (typeof parts)[number]) => receiveFile(store, "owner", key, slot, 1, file);
    const last = parts.pop()!;
    for (const part of parts) expect(await receive(part)).toBe("staged");
    const checked = await receive(last);
    if (typeof checked === "string" || !checked.promote) throw new Error("Expected a multipart attachment");
    expect(staged.size).toBe(4);
    atCapacity = true;
    await expect(receive(parts[0])).rejects.toBeInstanceOf(SupplierCapacityError);
    await expect(store.commit("survey:owner", null, "private survey", {
      key, value: last.content, promote: checked.promote, remove: [key + ":old:0"],
    })).rejects.toBeInstanceOf(SupplierCapacityError);
  }, 15000);
});
