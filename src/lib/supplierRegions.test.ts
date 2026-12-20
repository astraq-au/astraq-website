import { describe, expect, it } from "vitest";
import { countriesFor, currenciesFor } from "./supplierRegions";

describe.each(["zh", "en"] as const)("Supplier options (%s)", locale => {
  it("lists Australia first and gives each country a distinct translated name", () => {
    const countries = countriesFor(locale);
    expect(countries[0]).toEqual({ value: "AU", label: locale === "zh" ? "澳大利亚" : "Australia" });
    expect(countries).toHaveLength(249);
    expect(new Set(countries.map(option => option.value)).size).toBe(countries.length);
    expect(new Set(countries.map(option => option.label)).size).toBe(countries.length);
    expect(countries.every(({ value, label }) => /^[A-Z]{2}$/.test(value) && label !== value)).toBe(true);
  });

  it("puts AUD first and shows the code alongside each localised currency name", () => {
    const currencies = currenciesFor(locale);
    const codes = currencies.map(option => option.value);
    expect(codes[0]).toBe("AUD");
    expect(codes).toEqual(expect.arrayContaining(["CNY", "USD", "EUR", "JPY", "GBP", "HKD", "CAD", "NZD", "SGD"]));
    expect(new Set(codes).size).toBe(codes.length);
    for (const { value, label } of currencies) {
      expect(value).toMatch(/^[A-Z]{3}$/);
      expect(label).toContain(value);
      expect(label).toMatch(locale === "zh" ? /\p{Script=Han}/u : /[a-z]/);
    }
  });
});
