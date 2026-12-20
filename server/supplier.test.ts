import { randomBytes, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sqliteBackend } from "../scripts/supplierTrial";
import { noticeUpdated, noticeVersion } from "../src/i18n/supplierNotice";
import { emptyCompany, type CompanyDetails } from "../src/lib/supplierApplication";
import { emptySurvey, productFileSlot, type Survey } from "../src/lib/supplierSurvey";
import { FILE_PART_BYTES, SUPPLIER_API, SUPPLIER_BODY_LIMIT, type AdminRow } from "../src/lib/supplierWorkspace";
import { MAX_FILE_BYTES } from "../src/lib/supplierFiles";
import { processSupplier, type SupplierEmail } from "./supplier";
import { encryptedDirectory, type SupplierDirectory } from "./supplierStore";

// Vite 5's built-in list predates node:sqlite. Resolve it from the running Node process.
vi.mock("node:sqlite", () => process.getBuiltinModule("node:sqlite"));

const origin = "https://portal.example.test";
const admin = "procurement@example.test";
const inbox = "wei.zhang@astraq.com.au";
const password = "Test-only password 1";
const supplier: CompanyDetails = {
  ...emptyCompany, company: "Example Freight", registration: "123 456 789",
  email: "freight@example.test", phone: "+61 3 5550 0000", name: "Example Contact",
  type: "indirect", categories: ["service-validation/australia/adr"],
};
const parts: CompanyDetails = {
  ...supplier, company: "Example Trucks", registration: "12 345 678 901", email: "trucks@example.test",
  type: "parts", models: ["AT01D", "AT01E"], categories: ["e-battery/bms/controller", "d-mixer/drum/drum"],
};
const attachment = (name: string) => ({
  name: name + ".pdf", content: Buffer.from("%PDF-1.7\n%" + name + "\n%%EOF").toString("base64"),
});
const original = attachment("registration");
const replacement = attachment("replacement");
const photo = {
  name: "controller.png",
  content: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
};
const sheet = attachment("controller-data");
const controller: Survey["products"][number] = {
  id: 4, name: "Controllers", model: "BMS-24", description: "Battery management",
  parameters: [{ name: "Supply voltage", value: "24", unit: "V", note: "Nominal" }],
};
const slot = "registration";
const send = vi.fn<(email: string, message: SupplierEmail, deliveryKey?: string) => Promise<void>>();
let db: DatabaseSync;
let secret: string;
let store: SupplierDirectory;

beforeEach(() => {
  db = new DatabaseSync(":memory:");
  secret = randomBytes(48).toString("hex");
  store = encryptedDirectory(sqliteBackend(db), secret);
  send.mockReset().mockResolvedValue(undefined);
});
afterEach(() => db.close());

// Each actor has a separate cookie jar. All mail, including production-mode mail, stays in the mock.
function actor(local = true, admins = [admin, inbox]) {
  let cookie = "";
  async function request(action: string, data: object = {}, headers: Record<string, string> = {}) {
    const response = await processSupplier(new Request(origin + SUPPLIER_API, {
      method: "POST",
      headers: { origin, cookie, "Content-Type": "application/json", "X-ASTRAQ-Portal": "1", ...headers },
      body: JSON.stringify({ ...data, action }),
    }), () => ({ store, local, secret, admins, send }));
    expect(response.headers.get("cache-control")).toContain("no-store");
    const session = response.headers.get("set-cookie");
    if (session) {
      expect(session).toContain("HttpOnly");
      if (!local) expect(session).toContain("Secure");
      cookie = session.split(";")[0];
    }
    return response;
  }
  async function post(action: string, data: object = {}) {
    const response = await request(action, data);
    const result = await response.json();
    expect(response.status, action + " failed with " + result.error).toBe(200);
    return result;
  }
  async function denied(action: string, data: object, error = "forbidden", status = 403) {
    const response = await request(action, data);
    expect(response.status, action).toBe(status);
    expect(await response.json()).toEqual({ error });
  }
  async function issue(email: string, purpose: "register" | "reset", role?: "supplier" | "admin") {
    const result = await post("code", { email, purpose, role, locale: "zh" });
    if (local) {
      expect(result).toEqual({ testCode: expect.stringMatching(/^\d{6}$/) });
      return result.testCode as string;
    }
    expect(result).toEqual({ success: true });
    const delivery = send.mock.calls.at(-1)!;
    expect(delivery[0]).toBe(email);
    const code = delivery[1].text.match(/\d{6}/)?.[0];
    if (!code) throw new Error("Verification email missing code");
    return code;
  }
  async function register(company = supplier) {
    const code = await issue(company.email, "register");
    await post("register", { company, code, password, agreed: true, noticeVersion, locale: "zh" });
    const result = await post("record");
    expect(result).toMatchObject({ company, status: "draft", revision: 0, files: [], noticeVersion });
    return result.id as string;
  }
  async function loginAdmin(email = admin) {
    const code = await issue(email, "reset");
    await post("reset", { email, password, code });
    expect(await post("session")).toEqual({ local, user: null });
    await post("login", { email, password });
    const flags = email === (local ? admin : inbox) ? { superAdmin: true } : {};
    expect(await post("session")).toEqual({ local, user: { email, role: "admin", ...flags } });
  }
  return { request, post, denied, issue, register, loginAdmin };
}

function questionnaire(type: CompanyDetails["type"] = "indirect"): Survey {
  const draft = emptySurvey(type);
  draft.acknowledged = true;
  draft.basic = { ...draft.basic, address: "Example Street", established: "2021-01-20",
    structure: "company", employees: "5", scope: "Truck components and services" };
  draft.finance.year = "2024";
  draft.finance.revenue = "150000.50";
  draft.contacts = [{ role: "Director", name: supplier.name, phone: supplier.phone, email: supplier.email }];
  draft.documents.registration.permanent = true;
  if (type === "parts") {
    draft.products = [controller];
    draft.top = [{ name: "Controllers", customer: "", vehicle: "Electric trucks", share: "",
      quantity: "120", sales: "25000", ratio: "20" }];
    draft.documents.quality = { name: "IATF 16949", number: "CERT1", issued: "2024-01-01", expiry: "2099-01-01", permanent: false };
    draft.documents.environment = { name: "ISO 14001", number: "CERT2", issued: "", expiry: "", permanent: true };
  }
  return draft;
}

describe("Administrator management over HTTP", () => {
  const email = "reviewer@example.test";
  const add = { operation: "add", email };

  async function versionFor(owner: ReturnType<typeof actor>, address: string, status: AdminRow["status"], superAdmin = false) {
    const { rows }: { rows: AdminRow[] } = await owner.post("admins");
    const matches = rows.filter(row => row.email === address);
    expect(matches).toEqual([{
      email: address, status, superAdmin, version: expect.any(String),
      ...(matches[0]?.updatedAt === undefined ? {} : { updatedAt: expect.any(String) }),
    }]);
    return matches[0].version;
  }

  it.each([true, false])("reserves management for the one allowlisted owner in this environment (local=%s)", async local => {
    const primary = local ? admin : inbox;
    const other = local ? inbox : admin;
    const allowed = [primary, other];
    const owner = actor(local, allowed), staff = actor(local, allowed), user = actor(local, allowed);
    await user.denied("admins", {}, "unauthorised", 401);
    await user.denied("manageAdmin", add, "unauthorised", 401);
    await user.register();
    expect(await user.post("session")).toEqual({ local, user: { email: supplier.email, role: "supplier" } });
    await owner.loginAdmin(primary);
    await staff.loginAdmin(other);
    for (const restricted of [user, staff]) {
      await restricted.denied("admins", {});
      await restricted.denied("manageAdmin", add);
    }
    const version = await versionFor(owner, primary, "active", true);
    await versionFor(owner, other, "active");
    await owner.denied("manageAdmin", { operation: "disable", email: primary, version });
    await owner.denied("manageAdmin", { ...add, email: supplier.email }, "duplicate", 400);
    await owner.denied("manageAdmin", { ...add, email: other }, "duplicate", 400);
    await owner.denied("manageAdmin", { ...add, superAdmin: true }, "invalid", 400);
    expect((await owner.post("admins")).rows).toHaveLength(2);

    allowed.shift();
    expect(await owner.post("session")).toEqual({ local, user: null });
    await owner.denied("admins", {}, "unauthorised", 401);
    await owner.denied("manageAdmin", add, "unauthorised", 401);
    await staff.denied("admins", {});
  }, 15000);

  it("grants a new ordinary administrator access only after email verification, without modifying the allowlist", async () => {
    const owner = actor(false, [inbox]), staff = actor(false, [inbox]);
    await owner.loginAdmin(inbox);
    send.mockClear();
    expect(await owner.post("manageAdmin", { ...add, email: email.toUpperCase() })).toEqual({ success: true });
    await owner.denied("manageAdmin", add, "duplicate", 400);
    await versionFor(owner, email, "pending");
    expect(send).not.toHaveBeenCalled();
    await staff.denied("login", { email, password, role: "admin" }, "credentials", 400);
    const code = await staff.issue(email, "register");
    await staff.denied("register", { company: { ...supplier, email }, code, password, agreed: true, noticeVersion }, "duplicate", 400);
    const credentials = { email, password, role: "admin" };
    await staff.post("reset", { ...credentials, code: await staff.issue(email, "reset", "admin") });
    expect(await staff.post("session")).toEqual({ local: false, user: null });
    await staff.post("login", credentials);
    expect(await staff.post("session")).toEqual({ local: false, user: { email, role: "admin" } });
    await versionFor(owner, email, "active");
    expect((await staff.post("directory", { offset: 0 })).rows).toEqual([]);
    await staff.denied("admins", {});
    await staff.denied("manageAdmin", { ...add, email: "another@example.test" });
    await owner.denied("manageAdmin", add, "duplicate", 400);
  }, 15000);

  it("rejects a pre-grant code and applies suspension to existing configured administrators", async () => {
    const configured = "configured@example.test";
    const allowed = [admin, configured];
    const owner = actor(true, allowed), staff = actor(true, allowed), applicant = actor(true, allowed);
    await owner.loginAdmin();
    await staff.loginAdmin(configured);
    const code = await applicant.issue(email, "reset", "admin");
    await owner.post("manageAdmin", add);
    await applicant.denied("reset", { email, password, role: "admin", code }, "invalidCode", 400);
    await versionFor(owner, email, "pending");
    const version = await versionFor(owner, configured, "active");
    await owner.post("manageAdmin", { operation: "disable", email: configured, version });
    await versionFor(owner, configured, "disabled");
    expect(await staff.post("session")).toEqual({ local: true, user: null });
    await staff.denied("login", { email: configured, password, role: "admin" }, "credentials", 400);
    await owner.denied("manageAdmin", { ...add, email: configured }, "duplicate", 400);
  }, 15000);

  it("revokes all sessions and outstanding codes, rejects stale changes and requires a fresh reset after re-enabling", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      const owner = actor(false, [inbox]), first = actor(false, [inbox]), second = actor(false, [inbox]);
      await owner.loginAdmin(inbox);
      await owner.post("manageAdmin", add);
      await first.loginAdmin(email);
      const login = { email, password, role: "admin" };
      await second.post("login", login);
      // Advance past the resend cooldown but stay within the ten-minute code lifetime.
      vi.advanceTimersByTime(61_000);
      const oldCode = await second.issue(email, "reset", "admin");
      const active = await versionFor(owner, email, "active");
      send.mockClear();
      const disable = { operation: "disable", email, version: active };
      expect(await owner.post("manageAdmin", disable)).toEqual({ success: true });
      const disabled = await versionFor(owner, email, "disabled");
      expect(disabled).not.toBe(active);
      for (const session of [first, second]) {
        expect(await session.post("session")).toEqual({ local: false, user: null });
        await session.denied("directory", { offset: 0 }, "unauthorised", 401);
      }
      await first.denied("login", login, "credentials", 400);
      await owner.denied("manageAdmin", { operation: "enable", email, version: active }, "conflict", 409);
      expect(await owner.post("manageAdmin", { operation: "enable", email, version: disabled })).toEqual({ success: true });
      await versionFor(owner, email, "pending");
      await owner.denied("manageAdmin", disable, "conflict", 409);
      expect(send).not.toHaveBeenCalled();
      await first.denied("login", login, "credentials", 400);
      const changed = { ...login, password: "New password 2!" };
      await first.denied("reset", { ...changed, code: oldCode }, "invalidCode", 400);
      vi.advanceTimersByTime(61_000);
      await first.post("reset", { ...changed, code: await first.issue(email, "reset", "admin") });
      for (const session of [first, second]) expect(await session.post("session")).toEqual({ local: false, user: null });
      await first.denied("login", login, "credentials", 400);
      await first.post("login", changed);
      expect(await first.post("session")).toEqual({ local: false, user: { email, role: "admin" } });
      const renewed = await versionFor(owner, email, "active");
      await owner.post("manageAdmin", { ...disable, version: renewed });
      vi.advanceTimersByTime(61_000);
      const code = await first.issue(email, "reset", "admin");
      await first.denied("reset", { ...changed, code }, "credentials", 400);
      await versionFor(owner, email, "disabled");
    } finally {
      vi.useRealTimers();
    }
  }, 15000);
});

describe("Supplier portal HTTP workflow", () => {
  it("keeps reset requests generic across portals and sets a login cookie only for the verified role", async () => {
    const otherAdmin = "other-admin@example.test";
    const browser = actor(false, [admin, otherAdmin]);
    const reset = { purpose: "reset", role: "admin", email: admin };
    await browser.denied("code", { ...reset, purpose: "register" }, "invalid", 400);
    await browser.denied("code", { ...reset, role: "staff" }, "invalid", 400);
    expect(send).not.toHaveBeenCalled();
    expect(await browser.post("code", { ...reset, email: "unknown@example.test" })).toEqual({ success: true });
    const wrongPortalCode = await browser.issue(otherAdmin, "reset", "supplier");
    await browser.denied("reset", { email: otherAdmin, role: "supplier", password, code: wrongPortalCode }, "wrongPortal", 400);
    const code = await browser.issue(admin, "reset", "admin");
    expect(send).toHaveBeenCalledTimes(3);
    await browser.denied("code", { ...reset, role: "supplier" }, "rateLimit", 429);
    const credentials = { email: admin, role: "admin", password };
    await browser.post("reset", { ...credentials, code });
    await browser.denied("login", { ...credentials, role: "supplier", password: "Incorrect1!" }, "credentials", 400);
    await browser.denied("login", { ...credentials, role: "supplier" }, "wrongPortal", 400);
    expect(await browser.post("session")).toEqual({ local: false, user: null });
    await browser.post("login", credentials);
    expect(await browser.post("session")).toEqual({ local: false, user: { email: admin, role: "admin" } });
  });

  it("uses both languages for every verification code, irrespective of the interface language", async () => {
    const user = actor(false);
    for (const [purpose, locale] of [["register", "en"], ["reset", "zh"]]) {
      await user.post("code", { purpose, locale, email: supplier.email });
      const [, mail] = send.mock.calls.at(-1)!;
      expect(mail.subject).toMatch(/code.*验证码/);
      expect(mail.text).toContain("10 minutes");
      expect(mail.html).toContain("10 分钟");
    }
  });

  it("stores 'Other' selections, emails only committed submissions and resends after corrections", async () => {
    const user = actor(false), staff = actor(false);
    const company = { ...supplier, country: "other:Example Territory", currency: "other:Local unit" };
    const id = await user.register(company);
    await staff.loginAdmin();
    send.mockClear();
    const survey = questionnaire();
    survey.finance.currency = "other:Custom unit";
    survey.basic.country = "CN";
    await user.post("save", { id, revision: 0, survey, submit: false });
    await user.denied("save", { id, revision: 1, survey, submit: true }, "incomplete", 422);
    await user.post("upload", { id, revision: 1, slot, file: original });
    expect(send).not.toHaveBeenCalled();
    const submit = { id, revision: 2, survey, submit: true };
    await user.post("save", submit);
    await user.denied("save", submit, "conflict", 409);
    expect(send).toHaveBeenCalledOnce();
    const [recipient, mail, key] = send.mock.calls[0];
    expect(recipient).toBe(inbox);
    for (const value of ["Example Territory", "Local unit", "Custom unit", survey.basic.address, survey.finance.revenue, original.name]) {
      expect(mail.text).toContain(value);
    }
    expect(mail.html).not.toContain(original.content);
    await staff.post("review", { id, revision: 3, decision: "returned", feedback: "Check address" });
    send.mockClear();
    survey.basic.address = "Revised address";
    await user.post("save", { ...submit, revision: 4 });
    expect(send).toHaveBeenCalledOnce();
    expect(send.mock.calls[0][0]).toBe(inbox);
    expect(send.mock.calls[0][1].text).toContain("Revised address");
    expect(send.mock.calls[0][2]).not.toBe(key);
  });

  it("keeps a submitted record on mail failure and uses a single delivery key for the retry", async () => {
    const user = actor(false);
    const id = await user.register();
    await user.post("upload", { id, revision: 0, slot, file: original });
    send.mockClear().mockRejectedValue(new Error("Mail unavailable"));
    const result = await user.post("save", { id, revision: 1, survey: questionnaire(), submit: true });
    expect(result).toMatchObject({ status: "submitted", submissionMailFailed: true });
    expect(await user.post("record")).toMatchObject({ status: "submitted", revision: 2 });
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[0][2]).toBeTruthy();
    expect(send.mock.calls[0]).toEqual(send.mock.calls[1]);
  });

  it("assembles a 10 MiB file without publishing partial bytes, then downloads it in authenticated pieces", async () => {
    const user = actor(), staff = actor();
    const id = await user.register();
    await staff.loginAdmin();
    const base = { id, slot, revision: 0 };
    const transfer = randomUUID();
    const bytes = Buffer.alloc(MAX_FILE_BYTES, 0x20);
    bytes.write("%PDF-1.7");
    bytes.write("%%EOF", bytes.length - 5);
    const partCount = Math.ceil(bytes.length / FILE_PART_BYTES);
    const piece = (index: number) => ({
      name: "documents.pdf", part: { id: transfer, index, size: bytes.length },
      content: bytes.subarray(index * FILE_PART_BYTES, (index + 1) * FILE_PART_BYTES).toString("base64"),
    });
    await user.denied("upload", { ...base, file: { ...piece(0), part: { ...piece(0).part, size: bytes.length + 1 } } }, "invalid", 400);
    await user.denied("upload", { ...base, file: piece(partCount - 1) }, "conflict", 409);
    for (let i = 0; i < partCount - 1; i++) {
      expect(await user.post("upload", { ...base, file: piece(i) })).toEqual({ staged: true });
    }
    expect(await user.post("record")).toMatchObject({ revision: 0, files: [] });
    await user.denied("download", { ...base, index: 0 }, "file", 404);
    await user.denied("upload", { ...base, file: { ...piece(partCount - 1), name: "other.pdf" } }, "conflict", 409);
    const result = await user.post("upload", { ...base, file: piece(partCount - 1) });
    expect(result.files).toMatchObject([{ size: MAX_FILE_BYTES, name: "documents.pdf" }]);
    expect(result).not.toHaveProperty("fileParts");
    await staff.denied("download", { ...base, revision: 1, index: 0 });
    await user.post("save", { id, revision: 1, survey: questionnaire(), submit: true });
    await staff.denied("download", { ...base, revision: 2 }, "file", 400);
    for (let index = 0; index < partCount; index++) {
      const response = await staff.request("download", { ...base, revision: 2, index });
      const body = await response.text();
      expect(body.length).toBeLessThan(SUPPLIER_BODY_LIMIT);
      expect(JSON.parse(body).content === piece(index).content).toBe(true);
    }
    expect(send).not.toHaveBeenCalled();
  }, 30000);

  it("requires same-origin JSON requests and a valid session for protected data", async () => {
    const visitor = actor();
    const invalidHeaders: Record<string, string>[] = [
      { origin: "https://elsewhere.example.test" }, { "sec-fetch-site": "cross-site" },
      { "X-ASTRAQ-Portal": "" }, { "Content-Type": "text/plain" },
    ];
    for (const headers of invalidHeaders) {
      expect((await visitor.request("session", {}, headers)).status).toBe(403);
    }
    expect((await visitor.request("session", {}, { "Content-Length": String(SUPPLIER_BODY_LIMIT + 1) })).status).toBe(413);
    await visitor.denied("record", {}, "unauthorised", 401);
    await visitor.denied("directory", { offset: 0 }, "unauthorised", 401);
    expect(await visitor.post("session")).toEqual({ local: true, user: null });
  });

  it("validates agreement, declared truck types and categories before consuming the code", async () => {
    const user = actor();
    const data = { company: parts, code: await user.issue(parts.email, "register"), password,
      agreed: true, noticeVersion };
    await user.denied("register", { ...data, noticeVersion: noticeUpdated }, "notice", 400);
    await user.denied("register", { ...data, password: "UpperLower1" }, "weakPassword", 400);
    for (const changes of [
      { agreed: false }, { role: "admin" }, { company: { ...parts, role: "admin" } },
      { company: { ...parts, country: "ZZ" } }, { company: { ...parts, models: ["AT01E"] } },
      { company: { ...parts, models: ["AT01E", "AT01E"] } },
      { company: { ...parts, categories: supplier.categories } },
      { company: { ...parts, categories: ["d-mixer/drum"] } },
    ]) await user.denied("register", { ...data, ...changes }, "invalid", 400);
    expect(await user.post("register", data)).toEqual({ success: true });
    expect(await user.post("session")).toEqual({ local: true, user: { email: parts.email, role: "supplier" } });
    expect(send).not.toHaveBeenCalled();
  });

  it("persists an incomplete encrypted draft across sign-out and a fresh directory instance", async () => {
    const user = actor();
    const id = await user.register();
    const survey = emptySurvey();
    survey.basic.address = "Confidential draft address";
    await user.post("save", { id, revision: 0, survey, submit: false });
    await user.post("logout");
    await user.denied("record", {}, "unauthorised", 401);
    store = encryptedDirectory(sqliteBackend(db), secret);
    const otherDevice = actor();
    await otherDevice.post("login", { email: supplier.email, password });
    expect(await otherDevice.post("record")).toMatchObject({ id, status: "draft", revision: 1, survey });
    const raw = JSON.stringify(db.prepare("SELECT * FROM records").all());
    for (const value of [survey.basic.address, password, supplier.email, supplier.company]) expect(raw).not.toContain(value);
    expect(send).not.toHaveBeenCalled();
  });

  it("restores access to the same supplier record after password reset and ends older sessions", async () => {
    const user = actor(), recovery = actor();
    const id = await user.register();
    const email = supplier.email;
    const code = await recovery.issue(email, "reset");
    const nextPassword = "A different test password 2!";
    await recovery.post("reset", { email, password: nextPassword, code });
    await user.denied("record", {}, "unauthorised", 401);
    await recovery.denied("login", { email, password }, "credentials", 400);
    await recovery.post("login", { email, password: nextPassword });
    expect(await recovery.post("record")).toMatchObject({ id, company: supplier });
    expect(await store.listAccounts(0, 10)).toEqual([id]);
  });

  it("isolates suppliers, keeps drafts private and rejects forged survey status or files", async () => {
    const owner = actor(), other = actor(), staff = actor();
    const id = await owner.register();
    await other.register(parts);
    await staff.loginAdmin();
    const record = { id, revision: 0 };
    const save = { ...record, survey: questionnaire(), submit: false };
    await other.denied("record", { id });
    await other.denied("save", save);
    await other.denied("upload", { ...record, slot, file: original });
    await owner.denied("review", { ...record, decision: "approved", feedback: "" });
    await other.denied("directory", { offset: 0 });
    await staff.denied("record", { id });
    await staff.denied("save", save);
    await owner.denied("save", { ...save, status: "approved" }, "invalid", 400);
    await owner.denied("save", { ...save, survey: { ...save.survey, files: [original] } }, "invalid", 400);
    await owner.denied("upload", { ...record, slot: "quality", file: original }, "invalid", 400);
    await owner.post("upload", { ...record, slot, file: original });
    await other.denied("download", { id, revision: 1, slot });
    await staff.denied("download", { id, revision: 1, slot });
    const directory = await staff.post("directory", { offset: 0 });
    expect(directory.rows).toHaveLength(2);
    expect(directory.next).toBeNull();
    expect(directory.rows[1]).toMatchObject({ id, company: supplier, status: "draft", revision: 1 });
    expect(JSON.stringify(directory)).not.toMatch(/password|survey|files|reviews/);
  });

  it("binds file replacement and deletion to the same revision as the visible metadata", async () => {
    const user = actor();
    const id = await user.register();
    const base = { id, slot, revision: 0 };
    for (const file of [{ ...original, name: "../file.pdf" }, { ...original, name: "file.png" },
      { ...original, content: "not-base64" }]) {
      await user.denied("upload", { ...base, file }, "file", 400);
    }
    await user.post("upload", { ...base, file: original });
    expect(await user.post("download", { ...base, revision: 1 })).toEqual(original);
    const updated = await user.post("upload", { ...base, revision: 1, file: replacement });
    expect(updated.files).toEqual([expect.objectContaining({ slot, name: replacement.name })]);
    await user.denied("upload", { ...base, revision: 1, file: null }, "conflict", 409);
    await user.denied("download", { ...base, revision: 1 }, "conflict", 409);
    expect(await user.post("download", { ...base, revision: 2 })).toEqual(replacement);
    expect(JSON.stringify(db.prepare("SELECT * FROM records").all())).not.toContain(replacement.content);
    const removed = await user.post("upload", { ...base, revision: 2, file: null });
    expect(removed.files).toEqual([]);
    expect(await store.get("file:" + id + ":" + slot)).toBeNull();
    await user.denied("download", { ...base, revision: 3 }, "file", 404);
  });

  it("commits exactly one concurrent edit, preventing stale file bytes or lost draft updates", async () => {
    const user = actor();
    const id = await user.register();
    const base = { id, revision: 0 };
    const responses = await Promise.all([
      user.request("upload", { ...base, slot, file: original }),
      user.request("save", { ...base, survey: questionnaire(), submit: false }),
    ]);
    expect(responses.map(response => response.status).sort()).toEqual([200, 409]);
    const current = await user.post("record");
    expect(current.revision).toBe(1);
    expect(current).toEqual(await responses.find(response => response.ok)!.json());
    expect(await store.get("file:" + id + ":" + slot)).toBe(responses[0].ok ? original.content : null);
  });

  it("requires a product image and parameters as well as all three certificates for parts suppliers", async () => {
    const user = actor();
    const id = await user.register(parts);
    const survey = questionnaire("parts");
    const image = productFileSlot(controller.id, "photo");
    await user.denied("upload", { id, revision: 0, slot: productFileSlot(1, "photo"), file: photo }, "invalid", 400);
    await user.post("save", { id, revision: 0, survey, submit: false });
    await user.post("upload", { id, revision: 1, slot: image, file: photo });
    for (const [revision, type] of ["registration", "quality", "environment"].entries()) {
      await user.denied("save", { id, revision: revision + 2, survey, submit: true }, "incomplete", 422);
      await user.post("upload", { id, revision: revision + 2, slot: type, file: attachment(type) });
    }
    const submit = { id, revision: 5, submit: true };
    await user.denied("save", { ...submit, survey: { ...survey, top: [] } }, "incomplete", 422);
    const withoutParameters = { ...survey, products: [{ ...controller, parameters: [] }] };
    await user.denied("save", { ...submit, survey: withoutParameters }, "incomplete", 422);
    await user.post("upload", { id, revision: 5, slot: image, file: null });
    await user.denied("save", { ...submit, revision: 6, survey }, "incomplete", 422);
    await user.post("upload", { id, revision: 6, slot: image, file: photo });
    expect(await user.post("save", { ...submit, revision: 7, survey })).toMatchObject({ status: "submitted", revision: 8 });
  });

  it("limits uploads and downloads to saved product IDs and validates the file format for each slot", async () => {
    const user = actor();
    const id = await user.register(parts);
    await user.post("save", { id, revision: 0, survey: questionnaire("parts"), submit: false });
    const base = { id, revision: 1 };
    const image = productFileSlot(controller.id, "photo");
    const spec = productFileSlot(controller.id, "sheet");
    for (const invalid of ["product-1-photo", "product-04-photo", "product-4-other", "../product-4-sheet"]) {
      await user.denied("upload", { ...base, slot: invalid, file: photo }, "invalid", 400);
      await user.denied("download", { ...base, slot: invalid }, "invalid", 400);
    }
    // One byte over the decoded limit still fits in the base64 field.
    const oversized = Buffer.alloc(2 * 1024 * 1024 + 1);
    oversized.write("%PDF-1.7");
    oversized.write("%%EOF", oversized.length - 5);
    for (const [slot, file] of [
      [image, sheet], [spec, { ...photo, name: "renamed.docx" }], [image, { ...sheet, name: "renamed.png" }],
      [spec, { ...photo, name: "renamed.pdf" }], [image, { ...photo, name: "../file.png" }],
      [spec, { ...sheet, content: oversized.toString("base64") }],
    ]) await user.denied("upload", { ...base, slot, file }, "file", 400);
    expect(await user.post("record")).toMatchObject({ ...base, files: [] });
  });

  it("keeps images and sheets bound to their product across reorder and disallows orphaning files", async () => {
    const user = actor();
    const id = await user.register(parts);
    const motor = { ...controller, id: 9, name: "Motor", model: "M-24" };
    const survey = { ...questionnaire("parts"), products: [controller, motor] };
    const image = productFileSlot(controller.id, "photo");
    const spec = productFileSlot(controller.id, "sheet");
    const motorImage = productFileSlot(motor.id, "photo");
    const jpeg = { name: "motor.JPEG", content: Buffer.from("ffd8ffe000104a4649460001ffd9", "hex").toString("base64") };
    await user.post("save", { id, revision: 0, survey, submit: false });
    await user.post("upload", { id, revision: 1, slot: image, file: photo });
    await user.post("upload", { id, revision: 2, slot: spec, file: sheet });
    await user.post("upload", { id, revision: 3, slot: motorImage, file: jpeg });
    const reordered = { ...survey, products: [motor, controller] };
    await user.post("save", { id, revision: 4, survey: reordered, submit: false });
    await user.denied("download", { id, revision: 4, slot: image }, "conflict", 409);
    expect(await user.post("download", { id, revision: 5, slot: image })).toEqual(photo);
    expect(await user.post("download", { id, revision: 5, slot: spec })).toEqual(sheet);
    const remove = { id, survey: { ...survey, products: [motor] }, submit: false };
    await user.denied("save", { ...remove, revision: 5 }, "invalid", 400);
    await user.post("upload", { id, revision: 5, slot: image, file: null });
    await user.denied("save", { ...remove, revision: 6 }, "invalid", 400);
    await user.post("upload", { id, revision: 6, slot: spec, file: null });
    await user.post("save", { ...remove, revision: 7 });
    expect(await user.post("download", { id, revision: 8, slot: motorImage })).toEqual(jpeg);
    expect(await store.get("file:" + id + ":" + image)).toBeNull();
    expect(await store.get("file:" + id + ":" + spec)).toBeNull();
  });

  it("protects optional equipment details and files until submission, and after a return for changes", async () => {
    const user = actor(), staff = actor(), other = actor();
    const id = await user.register();
    await staff.loginAdmin();
    await other.register(parts);
    expect((await user.post("record")).survey.products).toEqual([]);
    const survey = { ...questionnaire(), products: [controller] };
    const image = productFileSlot(controller.id, "photo");
    const spec = productFileSlot(controller.id, "sheet");
    await user.post("save", { id, revision: 0, survey, submit: false });
    await user.post("upload", { id, revision: 1, slot, file: original });
    await user.post("upload", { id, revision: 2, slot: image, file: photo });
    await user.post("upload", { id, revision: 3, slot: spec, file: sheet });
    const raw = JSON.stringify(db.prepare("SELECT * FROM records").all());
    const directory = JSON.stringify(await staff.post("directory", { offset: 0 }));
    for (const value of [controller.model, controller.parameters[0].name, photo.content, sheet.content, photo.name, sheet.name]) {
      expect(raw).not.toContain(value);
      expect(directory).not.toContain(value);
    }
    await staff.denied("download", { id, revision: 4, slot: image });
    await other.denied("upload", { id, revision: 4, slot: image, file: null });
    const submitted = await user.post("save", { id, revision: 4, survey, submit: true });
    expect((await staff.post("record", { id })).survey.products).toEqual([controller]);
    expect(JSON.stringify(submitted)).not.toContain(photo.content);
    expect(JSON.stringify(submitted)).not.toContain(sheet.content);
    for (const [slot, data] of [[image, photo], [spec, sheet]]) {
      const request = { id, revision: 5, slot };
      await other.denied("download", request);
      await staff.denied("upload", { ...request, file: null });
      await user.denied("upload", { ...request, file: null });
      expect(await staff.post("download", request)).toEqual(data);
    }
    await staff.post("review", { id, revision: 5, decision: "returned", feedback: "Update the photo" });
    await staff.denied("download", { id, revision: 6, slot: image });
    await user.post("upload", { id, revision: 6, slot: image, file: { ...photo, name: "updated.png" } });
    await staff.denied("download", { id, revision: 7, slot: image });
  });

  it("reads legacy product rows without changing stored data and refuses to overwrite malformed records", async () => {
    const user = actor();
    const id = await user.register(parts);
    const key = "survey:" + id;
    const legacy = {
      revision: 5, status: "draft", feedback: "", files: [], reviews: [],
      updatedAt: "2025-05-01T00:00:00Z",
      survey: { ...questionnaire("parts"), products: [{ name: "Controller", description: "Old product" }] },
    };
    const original = JSON.stringify(legacy);
    expect(await store.cas(key, null, original)).toBe(true);
    const restored = await user.post("record");
    expect(restored.survey.products).toMatchObject([{ id: 1, name: "Controller", description: "Old product" }]);
    expect(restored.survey.products[0].parameters).toBeInstanceOf(Array);
    expect(await store.get(key)).toBe(original);
    const invalid = JSON.stringify({ ...legacy, survey: { unsupported: true } });
    expect(await store.cas(key, original, invalid)).toBe(true);
    await user.denied("record", {}, "unavailable", 503);
    await user.denied("save", { id, revision: 5, survey: restored.survey, submit: false }, "unavailable", 503);
    expect(await store.get(key)).toBe(invalid);
    const staff = actor();
    await staff.loginAdmin();
    expect((await staff.post("directory", { offset: 0 })).rows).toMatchObject([{ id, revision: 5 }]);
  });

  it.each([true, false])("only emails a declined application outside the local trial (local=%s)", async local => {
    const user = actor(local), staff = actor(local);
    const id = await user.register();
    await staff.loginAdmin();
    await user.post("upload", { id, revision: 0, slot, file: original });
    await user.post("save", { id, revision: 1, survey: questionnaire(), submit: true });
    send.mockClear();
    const review = { id, revision: 2, decision: "rejected", feedback: "Internal details <em>private</em>" };
    expect(await staff.post("review", review)).toMatchObject({ notified: !local, summary: { status: "rejected" } });
    expect(send).toHaveBeenCalledTimes(local ? 0 : 1);
    if (!local) {
      const [recipient, message] = send.mock.calls[0];
      expect(recipient).toBe(supplier.email);
      expect(message.html).toContain("本次供应商申请未通过审核");
      expect(message.text).toContain("Application unsuccessful");
      expect(JSON.stringify(message)).not.toContain("Internal details");
    }
  });

  it("attributes each decision to the signed-in admin and keeps reviewer identities out of supplier records and mail", async () => {
    const second = "second-reviewer@example.test";
    const admins = [admin, second, inbox];
    const user = actor(false, admins), first = actor(false, admins), next = actor(false, admins);
    const id = await user.register();
    await first.loginAdmin();
    await next.loginAdmin(second);
    const survey = questionnaire();
    await user.post("upload", { id, revision: 0, slot, file: original });
    await user.post("save", { id, revision: 1, survey, submit: true });
    send.mockClear();
    const review = { id, revision: 2, decision: "returned", feedback: "Check the address", reviewerEmail: admin };
    await next.denied("review", review, "conflict", 409);
    await user.denied("review", review);
    await user.denied("directory", { offset: 0 });
    expect(send).not.toHaveBeenCalled();

    const returned = await first.post("review", review);
    const change = { at: returned.summary.updatedAt, email: admin, decision: "returned" };
    expect(returned.summary.reviewHistory).toEqual([change]);
    expect(returned.summary).not.toHaveProperty("survey");
    expect(JSON.stringify(returned.summary)).not.toContain(review.feedback);
    expect((await next.post("directory", { offset: 0 })).rows).toEqual([returned.summary]);
    await next.denied("record", { id });
    const corrections = await user.post("record");
    const revised = await user.post("save", { id, revision: 3, survey, submit: true });
    expect((await next.post("record", { id })).reviewHistory).toEqual([change]);

    // Older clients omit the identity hint. The session still determines authorship.
    const approved = await next.post("review", { id, revision: 4, decision: "approved", feedback: "" });
    const history = [{ at: approved.summary.updatedAt, email: second, decision: "approved" }, change];
    expect(approved.summary.reviewHistory).toEqual(history);
    expect((await first.post("record", { id })).reviewHistory).toEqual(history);
    expect((await first.post("directory", { offset: 0 })).rows).toEqual([approved.summary]);
    const stored = JSON.parse((await store.get("survey:" + id))!);
    const reviewers = stored.reviews.map((entry: { reviewer: string }) => entry.reviewer);
    expect(new Set(reviewers).size).toBe(2);
    const supplierData = JSON.stringify([corrections, revised, await user.post("record"), send.mock.calls.map(([, mail]) => mail)]);
    for (const value of ["reviewHistory", "reviewer", admin, second, ...reviewers]) expect(supplierData).not.toContain(value);

    admins.splice(0, 1);
    await first.denied("directory", { offset: 0 }, "unauthorised", 401);
    expect((await next.post("record", { id })).reviewHistory).toEqual(history);
  });

  it("handles partial legacy history without guessing identities or looking up a reviewer twice", async () => {
    const staff = actor(), user = actor();
    const id = await user.register();
    await staff.loginAdmin();
    const key = "survey:" + id;
    const at = "2025-05-02T00:00:00Z";
    const report = {
      status: "approved", reviewedAt: at, updatedAt: at, revision: 4, survey: questionnaire(), files: [], feedback: "",
      reviewHistory: [{ email: "unverified@example.test" }],
    };
    const legacy = JSON.stringify(report);
    expect(await store.cas(key, null, legacy)).toBe(true);
    expect((await staff.post("record", { id })).reviewHistory).toEqual([{ at, email: null, decision: "approved" }]);
    expect(await user.post("record")).not.toHaveProperty("reviewHistory");
    expect(await store.get(key)).toBe(legacy);
    const reopened = await staff.post("review", { id, revision: 4, decision: "returned", feedback: "Update the certificate" });
    expect(reopened.summary.reviewHistory).toEqual([
      { at: reopened.summary.updatedAt, email: admin, decision: "returned" },
      { at, email: null, decision: "approved" },
    ]);

    const unknown = "a".repeat(64);
    const days = [1, 2, 3].map(day => "2025-05-0" + day + "T00:00:00Z");
    const partial = JSON.stringify({ ...report, reviews: [
      null, { at: "invalid", decision: "approved" }, { at, decision: "invalid" },
      { at: days[1], decision: "returned", reviewer: id, feedback: "Internal details" },
      { at: days[2], decision: "approved", reviewer: unknown },
      { at: days[0], decision: "returned", reviewer: unknown },
    ] });
    expect(await store.cas(key, await store.get(key), partial)).toBe(true);
    const reads = vi.spyOn(store, "get");
    const [row] = (await staff.post("directory", { offset: 0 })).rows;
    expect(row.reviewHistory).toEqual([
      { at: days[2], decision: "approved", email: null },
      { at: days[1], decision: "returned", email: null },
      { at: days[0], decision: "returned", email: null },
    ]);
    expect(reads.mock.calls.filter(([key]) => key === "account:" + unknown)).toHaveLength(1);
    expect(reads.mock.calls.filter(([key]) => key === "account:" + id)).toHaveLength(1);
    reads.mockRestore();
    expect(await store.get(key)).toBe(partial);
  });

  it("supports private review, corrections and approval even when the final notification fails", async () => {
    const user = actor(false), staff = actor(false);
    const id = await user.register();
    await staff.loginAdmin();
    const survey = questionnaire();
    await user.denied("save", { id, revision: 0, survey, submit: true }, "incomplete", 422);
    await user.post("upload", { id, revision: 0, slot, file: original });
    const submitted = await user.post("save", { id, revision: 1, survey, submit: true });
    expect(submitted).toMatchObject({ status: "submitted", revision: 2 });
    expect(await staff.post("record", { id })).toEqual({ ...submitted, reviewHistory: [] });
    expect(await staff.post("download", { id, revision: 2, slot })).toEqual(original);
    for (const actor of [user, staff]) {
      await actor.denied("save", { id, revision: 2, survey, submit: false });
      await actor.denied("upload", { id, revision: 2, slot, file: replacement });
    }
    const review = { id, revision: 2, decision: "returned", feedback: "Please confirm the facility address." };
    await staff.denied("review", { ...review, feedback: "" }, "invalid", 400);
    const result = await staff.post("review", review);
    expect(result).toMatchObject({ notified: true, summary: { revision: 3, status: "returned" } });
    const [recipient, message] = send.mock.calls.at(-1)!;
    expect(recipient).toBe(supplier.email);
    expect(message.html).toContain("查看修改要求");
    expect(message.text).toContain("resubmit your questionnaire");
    for (const value of [review.feedback, supplier.company, supplier.email, supplier.name, original.content]) {
      expect(JSON.stringify(message)).not.toContain(value);
    }
    await staff.denied("record", { id });
    expect(await user.post("record")).toMatchObject({ status: "returned", feedback: review.feedback });
    survey.basic.address = "Amended address";
    const revised = await user.post("save", { id, revision: 3, survey, submit: true });
    expect(revised).toMatchObject({ status: "submitted", feedback: "", revision: 4, survey });
    await staff.denied("review", review, "conflict", 409);
    send.mockRejectedValueOnce(new Error("Test mail delivery unavailable"));
    const decision = await staff.post("review", { id, revision: 4, decision: "approved", feedback: "" });
    expect(decision).toMatchObject({ notified: false, summary: { status: "approved", revision: 5 } });
    expect(send.mock.calls.at(-1)![1].html).toContain("供应商申请已通过审核");
    const final = await user.post("record");
    expect(final).toMatchObject({ survey, status: "approved", revision: 5 });
    expect(final).not.toHaveProperty("reviews");
    await user.denied("save", { id, revision: 5, survey, submit: false });
    await user.denied("upload", { id, revision: 5, slot, file: null });
  });
});
