import { describe, expect, it } from "vitest";
import { readSupplierAccess, supplierAccessPath } from "./aboutNavigation";

describe("supplier portal links", () => {
  it.each(["login", "reset"] as const)("opens the intended %s portal without changing account permissions", mode => {
    for (const role of ["supplier", "admin"] as const) {
      const url = new URL(supplierAccessPath(role, mode), "https://example.test");
      expect(url.pathname).toBe("/supplier-registration");
      expect(readSupplierAccess(url.searchParams)).toEqual({ mode, role });
    }
    expect(readSupplierAccess(new URLSearchParams(mode + "=1"))).toEqual({ mode, role: "supplier" });
    expect(readSupplierAccess(new URLSearchParams(mode + "=unknown"))).toBeNull();
  });

  it("does not open a dialog for an ordinary supplier portal visit", () => {
    expect(readSupplierAccess(new URLSearchParams("source=home"))).toBeNull();
  });
});
