import { describe, expect, it } from "vitest";
import { changeSupplyScope, companyDisplayValues, companyErrors, emptyCompany, type CompanyDetails } from "./supplierApplication";

const supplier: CompanyDetails = {
  ...emptyCompany,
  company: "Example",
  registration: "12 345 678 901",
  models: ["AT01D", "AT01E"],
  categories: ["d-mixer/drum/drum", "common-brakes/wheels/tyres", "e-battery/bms/controller"],
  name: "Test contact",
  phone: "+61 (03) 5550 0000",
  email: "test@example.com",
};

describe("Supplier registration preview", () => {
  it("uses Australian defaults and checks the business number for the selected country", () => {
    expect(emptyCompany).toMatchObject({ country: "AU", currency: "AUD" });
    expect(companyErrors(supplier, "zh")).toEqual({});
    expect(companyErrors({ ...supplier, registration: "123 456 789" }, "en")).toEqual({});
    expect(companyErrors({ ...supplier, registration: "12345678" }, "zh").registration).toContain("ABN");
    expect(companyErrors({ ...supplier, country: "CN" }, "zh").registration).toContain("18");
    expect(companyErrors({ ...supplier, country: "CN", registration: "91345678901234567X" }, "en")).toEqual({});
    expect(companyErrors({ ...supplier, country: "NZ", registration: "TEST-12345" }, "en")).toEqual({});
  });

  it("requires models for components and permits general services with no models", () => {
    expect(companyErrors(emptyCompany, "zh")).toMatchObject({
      models: expect.any(String), categories: expect.any(String), company: expect.any(String),
      registration: expect.any(String), phone: expect.any(String), name: expect.any(String), email: expect.any(String),
    });
    const services = changeSupplyScope(supplier, "indirect", []);
    expect(companyErrors(services, "en")).toEqual({ categories: expect.any(String) });
    expect(companyErrors({ ...services, categories: ["service-validation/australia/adr"] }, "en")).toEqual({});
  });

  it("keeps shared categories and other fields when a truck is deselected", () => {
    const next = changeSupplyScope(supplier, "parts", ["AT01D"]);
    expect(next).toEqual({ ...supplier, models: ["AT01D"], categories: supplier.categories.slice(0, 2) });
    expect(changeSupplyScope(next, "indirect", next.models).categories).toEqual([]);
  });

  it("flags blank fields and malformed contacts before preview", () => {
    expect(companyErrors({ ...supplier, company: " ", email: "test@company", phone: "test1234567" }, "en"))
      .toEqual({ company: expect.any(String), phone: expect.any(String), email: expect.any(String) });
  });

  it("requires Other values and displays them without the internal choice marker", () => {
    expect(companyErrors({ ...supplier, country: "other: ", currency: "other:" }, "zh")).toEqual({
      country: expect.any(String), currency: expect.any(String),
    });
    expect(companyErrors({ ...supplier, country: "invalid", currency: "X" }, "en"))
      .toMatchObject({ country: expect.any(String), currency: expect.any(String) });
    const custom = { ...supplier, country: "other:Test region", currency: "other:Custom unit" };
    expect(companyErrors(custom, "en")).toEqual({});
    for (const locale of ["zh", "en"] as const) {
      expect(companyDisplayValues(custom, locale)).toMatchObject({ country: "Test region", currency: "Custom unit" });
      expect(companyDisplayValues(supplier, locale).currency).toContain("AUD");
    }
  });
});
