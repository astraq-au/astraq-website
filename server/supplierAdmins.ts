import { randomBytes, randomUUID } from "node:crypto";
import type { AdminOperation, AdminRow } from "../src/lib/supplierWorkspace.js";
import type { Account, AuthUser } from "./supplierAuth.js";
import type { SupplierDirectory } from "./supplierStore.js";

// Configured accounts predate the management screen. The index supplements
// those accounts but is never used as proof of permission.
export function adminDirectory(store: SupplierDirectory, configured: string[], owner: string,
  accountId: (email: string) => string) {
  const configuredIds = new Map(configured.map(value => {
    const email = value.trim().toLowerCase();
    return [accountId(email), email] as const;
  }));

  async function read(id: string) {
    const raw = await store.get("account:" + id);
    const user: AuthUser | undefined = raw === null ? undefined : JSON.parse(raw).user;
    if (raw !== null && (!user || user.id !== id || accountId(user.email) !== id)) {
      throw new Error("Invalid account");
    }
    const email = user?.email ?? configuredIds.get(id);
    const access = user?.adminAccess;
    if (!email || (user && user.role !== "admin") || (!access?.managed && !configuredIds.has(id))) {
      return { raw, user, row: null };
    }
    const row: AdminRow = {
      email, superAdmin: email === owner, status: access?.status ?? (user ? "active" : "pending"),
      version: access?.version ?? (user ? "configured" : "unclaimed"),
      updatedAt: access?.updatedAt ?? user?.createdAt,
    };
    return { raw, user, row };
  }

  async function list() {
    const ids = [...new Set([...configuredIds.keys(), ...await store.listAdminIds()])];
    const rows: AdminRow[] = [];
    for (let i = 0; i < ids.length; i += 10) {
      const batch = await Promise.all(ids.slice(i, i + 10).map(read));
      for (const entry of batch) if (entry.row) rows.push(entry.row);
    }
    return rows.sort((a, b) => Number(b.superAdmin) - Number(a.superAdmin) || a.email.localeCompare(b.email));
  }

  async function change(operation: AdminOperation, email: string, version?: string) {
    if (email === owner) return "forbidden";
    const id = accountId(email);
    const { raw, row, user } = await read(id);
    if (operation === "add") {
      // Never turn an existing supplier into a reviewer, even if the address
      // was subsequently added to the deployment's administrator list.
      if (raw !== null || row) return "duplicate";
    } else if (!row || version !== row.version || (operation === "enable") !== (row.status === "disabled")) {
      return "conflict";
    }
    const now = new Date().toISOString();
    const account: Account = {
      user: {
        id, email, role: "admin", createdAt: user?.createdAt ?? now,
        adminAccess: {
          managed: user?.adminAccess?.managed ?? !configuredIds.has(id),
          status: operation === "disable" ? "disabled" : "pending",
          updatedAt: now, changedBy: accountId(owner), version: randomUUID(),
        },
      },
      // Revoke every previous session and credential, including on reactivation.
      salt: randomBytes(16).toString("hex"), passwordHash: null,
    };
    return await store.saveAdmin(id, raw, JSON.stringify(account)) ? "ok" : "conflict";
  }
  return { list, change };
}
