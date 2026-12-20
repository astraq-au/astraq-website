import { DatabaseSync } from "node:sqlite";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { encryptedDirectory, type RecordBackend } from "../server/supplierStore.js";

export function sqliteBackend(db: DatabaseSync): RecordBackend {
  db.exec(`
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS records (k TEXT PRIMARY KEY, v TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS expiry ON records(expires);
    CREATE TABLE IF NOT EXISTS accounts (seq INTEGER PRIMARY KEY, id TEXT UNIQUE NOT NULL);
    CREATE TABLE IF NOT EXISTS admins (id TEXT PRIMARY KEY NOT NULL);
  `);
  const read = db.prepare("SELECT v, expires FROM records WHERE k=? AND (expires=0 OR expires>?)");
  const remove = db.prepare("DELETE FROM records WHERE k=?");
  const put = db.prepare("INSERT OR REPLACE INTO records VALUES(?,?,?)");
  const prune = db.prepare("DELETE FROM records WHERE expires > 0 AND expires <= ?");
  const get = (key: string) => (read.get(key, Date.now())?.v as string | undefined) ?? null;
  const save = (key: string, value: string | null, ttl = 0) => {
    if (value === null) remove.run(key);
    else put.run(key, value, ttl ? Date.now() + 1000 * ttl : 0);
  };
  function transaction<T>(run: () => T) {
    db.exec("BEGIN IMMEDIATE");
    try {
      prune.run(Date.now());
      const result = run();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  return {
    async read(key) { return get(key); },
    async write(key, expected, value, ttl, account, file) {
      return transaction(() => {
        if ((get(key)?.slice(0, 64) ?? "") !== expected) return false;
        for (const part of file?.promote ?? []) {
          const entry = read.get(part.key, Date.now());
          if (!entry?.expires || (entry.v as string).slice(0, 64) !== part.value) return false;
        }
        save(key, value, ttl);
        if (file) {
          for (const part of file.remove ?? []) remove.run(part);
          for (const part of file.promote ?? []) db.prepare("UPDATE records SET expires=0 WHERE k=?").run(part.key);
          save(file.key, file.value);
        }
        if (account) db.prepare("INSERT INTO accounts(id) VALUES(?)").run(account);
        return true;
      });
    },
    async increment(key, seconds) {
      return transaction(() => {
        db.prepare(`INSERT INTO records VALUES (?, '1', ?)
          ON CONFLICT(k) DO UPDATE SET v=CAST(v AS INTEGER)+1`).run(key, Date.now() + 1000 * seconds);
        return Number(get(key));
      });
    },
    async listAccounts(offset, limit) {
      return db.prepare("SELECT id FROM accounts ORDER BY seq DESC LIMIT ? OFFSET ?")
        .all(limit, offset).map(row => String(row.id));
    },
    async listAdminIds() {
      return db.prepare("SELECT id FROM admins ORDER BY id").all().map(row => String(row.id));
    },
    async saveAdmin(id, expected, sealed) {
      return transaction(() => {
        const key = "account:" + id;
        if ((get(key)?.slice(0, 64) ?? "") !== expected) return false;
        save(key, sealed);
        db.prepare("INSERT INTO admins(id) VALUES(?) ON CONFLICT(id) DO NOTHING").run(id);
        return true;
      });
    },
  };
}

export function createSupplierTrial() {
  // Keep the trial database and key outside the Git checkout and Vite's file root.
  const folder = join(homedir(), ".astraq", "supplier-trial");
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const keyFile = join(folder, "local.key");
  if (!existsSync(keyFile) && existsSync(join(folder, "suppliers.sqlite"))) {
    throw new Error("Restore the matching supplier trial key before reopening this database.");
  }
  if (!existsSync(keyFile)) writeFileSync(keyFile, randomBytes(48).toString("hex"), { flag: "wx", mode: 0o600 });
  const secret = readFileSync(keyFile, "utf8").trim();
  const db = new DatabaseSync(join(folder, "suppliers.sqlite"));
  return {
    secret, store: encryptedDirectory(sqliteBackend(db), secret),
    admins: ["procurement@example.test"], local: true, close: () => db.close(),
    send: async () => { throw new Error("Email disabled in local trial"); },
  };
}
