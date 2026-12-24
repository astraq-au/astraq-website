import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readSupplierAccess, supplierAccessPath, supplierGuides } from "./aboutNavigation";

describe("supplier portal links", () => {
  it("provides a separate PDF for each registration guide language", () => {
    expect(supplierGuides.map(guide => guide.language).sort()).toEqual(["en", "zh"]);
    const files = supplierGuides.map(({ href, language }) => {
      expect(href).toMatch(/^\/manuals\//);
      expect(href.endsWith(`-${language}.pdf`)).toBe(true);
      const file = readFileSync(new URL(`../../public${href}`, import.meta.url));
      expect(file.subarray(0, 5).toString()).toBe("%PDF-");
      return file;
    });
    expect(files[0].equals(files[1])).toBe(false);
  });

  it.each(["login", "reset"] as const)("opens the intended %s portal without changing account permissions", mode => {
    for (const role of ["supplier", "admin"] as const) {
      const url = new URL(supplierAccessPath(role, mode), "https://example.test");
      expect(url.pathname).toBe("/supplier-registration");
      expect(readSupplierAccess(url.searchParams)).toEqual({ mode, role });
    }
    expect(readSupplierAccess(new URLSearchParams(mode + "=1"))).toEqual({ mode, role: "supplier" });
    expect(readSupplierAccess(new URLSearchParams(mode + "=unknown"))).toBeNull();
  });

  it("keeps each password reset and login link on the same role's page", () => {
    for (const role of ["supplier", "admin"] as const) {
      expect(supplierAccessPath(role)).toBe("/supplier-registration?login=" + role);
      expect(supplierAccessPath(role, "reset")).toBe("/supplier-registration?reset=" + role);
    }
  });

  it("does not select a login page for an ordinary supplier portal visit", () => {
    expect(readSupplierAccess(new URLSearchParams("source=home"))).toBeNull();
  });
});
