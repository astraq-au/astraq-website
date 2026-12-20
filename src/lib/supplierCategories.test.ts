import { describe, expect, it } from "vitest";
import { companyCopy } from "../i18n/supplierCompany";
import {
  categoriesFor,
  categoryLeaves,
  searchCategories,
  validSelections,
  type Catalogue,
} from "./supplierCategories";

const diesel = categoriesFor("parts", ["AT01D"]);
const electric = categoriesFor("parts", ["AT01E"]);
const both = categoriesFor("parts", ["AT01D", "AT01E"]);
const shared = categoriesFor("parts", []);
const services = categoriesFor("indirect", []);
const mixer = "d-mixer/drum/drum";
const bms = "e-battery/bms/controller";
const tyres = "common-brakes/wheels/tyres";
const adr = "service-validation/australia/adr";

function ids(groups: Catalogue) {
  return categoryLeaves(groups).map(item => item.id);
}

describe("Supplier category catalogue", () => {
  it("gives each selectable item a unique three-level ID and two complete, localised paths", () => {
    const groups = [...both, ...services];
    expect(new Set(groups.map(group => group.id)).size).toBe(groups.length);
    for (const group of groups) {
      expect(group.branches.length).toBeGreaterThan(0);
      expect(new Set(group.branches.map(branch => branch.id)).size).toBe(group.branches.length);
      for (const branch of group.branches) {
        expect(branch.items.length).toBeGreaterThan(0);
        for (const item of branch.items) {
          const [rootId, branchId, leafId] = item.id.split("/");
          expect(item.id).toBe([group.id, branch.id, leafId].join("/"));
          for (const part of [rootId, branchId, leafId]) {
            expect(part).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
          }
          for (const locale of ["zh", "en"] as const) {
            const labels = [group[locale], branch[locale], item[locale]];
            expect(item.path[locale]).toBe(labels.join(" › "));
            for (const label of labels) {
              expect(label).toBe(label.trim());
              expect(label).toMatch(locale === "zh" ? /\p{Script=Han}/u : /[a-z]/i);
              if (locale === "en") expect(label).not.toMatch(/\p{Script=Han}/u);
            }
          }
        }
      }
    }
    const leaves = categoryLeaves(groups);
    expect(new Set(ids(groups)).size).toBe(leaves.length);
    for (const locale of ["zh", "en"] as const) {
      expect(new Set(leaves.map(item => item.path[locale])).size).toBe(leaves.length);
    }
  });

  it("shows only compatible parts and includes each shared item once when both trucks are selected", () => {
    expect(ids(diesel)).toEqual(expect.arrayContaining(["d-engine/engine/complete", mixer, tyres]));
    expect(ids(diesel)).not.toContain(bms);
    expect(ids(electric)).toEqual(expect.arrayContaining(["e-cargo/body/box", bms, tyres]));
    expect(ids(electric)).not.toContain(mixer);
    const electricIds = new Set(ids(electric));
    expect(ids(diesel).filter(id => electricIds.has(id))).toEqual(ids(shared));
    expect(ids(shared).every(id => id.startsWith("common-"))).toBe(true);
    const union = new Set([...ids(diesel), ...electricIds]);
    expect(new Set(ids(both))).toEqual(union);
    expect(ids(both)).toHaveLength(union.size);
  });

  it("keeps non-production procurement separate and independent of truck choice", () => {
    expect(ids(services)).toContain(adr);
    expect(ids(services).every(id => id.startsWith("service-"))).toBe(true);
    expect(ids(both).some(id => id.startsWith("service-"))).toBe(false);
    expect(ids(categoriesFor("indirect", ["AT01E", "AT01D"]))).toEqual(ids(services));
  });

  it.each<[string, Catalogue, string]>([
    ["  搅拌车   螺旋叶片 ", diesel, mixer],
    ["AT01D 8X4 twin-steer linkage", diesel, "d-axles/steer/linkage"],
    ["4x2 电驱桥总成", electric, "e-drive/axle/assembly"],
    ["ＡＴ０１Ｅ bMs", electric, bms],
    ["EPS", both, "e-drive/steering/assembly"],
    ["dc-dc", electric, "e-high-voltage/distribution/converter"],
    ["轮胎 TIRES", both, tyres],
    ["澳洲法规 ADR", services, adr],
  ])("matches the path, model or aliases for '%s'", (query, groups, expected) => {
    expect(searchCategories(groups, query).map(item => item.id)).toEqual([expected]);
  });

  it("requires every search term to match within the active catalogue", () => {
    expect(searchCategories(diesel, "BMS")).toEqual([]);
    expect(searchCategories(both, "BMS 搅拌筒")).toEqual([]);
    expect(searchCategories(services, "AT01D")).toEqual([]);
  });

  it("retains valid leaves in selection order after switching models or supplier types", () => {
    const selected = [tyres, bms, "d-mixer/drum", mixer, "unknown", adr, tyres, mixer];
    expect(validSelections(selected, both)).toEqual([tyres, bms, mixer]);
    expect(validSelections(selected, diesel)).toEqual([tyres, mixer]);
    expect(validSelections(selected, electric)).toEqual([tyres, bms]);
    expect(validSelections(selected, shared)).toEqual([tyres]);
    expect(validSelections(selected, services)).toEqual([adr]);
    expect(validSelections(selected, [])).toEqual([]);
  });

  it.each(["zh", "en"] as const)("uses generic truck names in the %s form and category paths", locale => {
    const models = companyCopy[locale].models;
    expect(models.AT01D).toBe(locale === "zh" ? "柴油卡车" : "Diesel trucks");
    expect(models.AT01E).toBe(locale === "zh" ? "电动卡车" : "Electric trucks");
    for (const { path } of categoryLeaves([...both, ...services])) {
      expect(path[locale]).not.toMatch(/AT01[DE]|8\s*[×x]\s*4|4\s*[×x]\s*2/i);
    }
  });
});
