import { companyCopy } from "../i18n/supplierCompany.js";
import { indirectCategories, sharedCategories } from "./supplierSharedCategories.js";
import { vehicleCategories } from "./supplierVehicleCategories.js";

export type SupplierType = "parts" | "indirect";
export type VehicleModel = "AT01D" | "AT01E";
export type SupplyGroup = {
  id: string;
  zh: string;
  en: string;
  model?: VehicleModel;
  branches: {
    id: string;
    zh: string;
    en: string;
    items: [id: string, zh: string, en: string, keywords?: string][];
  }[];
};

function normalise(value: string) {
  return value.normalize("NFKC").toLowerCase().replaceAll("×", "x").replace(/[·/-]+/g, "");
}

// Keep the original configurations searchable without displaying them as truck types.
const truckSearch = { AT01D: "8×4", AT01E: "4×2" };

// Only leaves have selectable IDs. Branch-local identifiers can repeat in other groups.
function indexGroups(groups: SupplyGroup[]) {
  return groups.map(group => ({
    ...group,
    branches: group.branches.map(branch => ({
      ...branch,
      items: branch.items.map(([id, zh, en, keywords]) => ({
        id: [group.id, branch.id, id].join("/"),
        zh, en,
        path: {
          zh: [group.zh, branch.zh, zh].join(" › "),
          en: [group.en, branch.en, en].join(" › "),
        },
        search: normalise([
          group.model, group.model && truckSearch[group.model],
          group.model && companyCopy.zh.models[group.model], group.model && companyCopy.en.models[group.model],
          group.zh, group.en, branch.zh, branch.en, zh, en, keywords,
        ].join(" ")),
      })),
    })),
  }));
}

const parts = indexGroups([...vehicleCategories, ...sharedCategories]);
const indirect = indexGroups(indirectCategories);
export type Catalogue = ReturnType<typeof indexGroups>;

export function categoriesFor(type: SupplierType, models: VehicleModel[]) {
  if (type === "indirect") return indirect;
  return parts.filter(group => !group.model || models.includes(group.model));
}

export function categoryLeaves(groups: Catalogue) {
  return groups.flatMap(group => group.branches.flatMap(branch => branch.items));
}

export function searchCategories(groups: Catalogue, query: string) {
  const terms = normalise(query).trim().split(/\s+/);
  return categoryLeaves(groups).filter(item => terms.every(term => {
    // Match short codes at a word boundary so EPS does not also match "steps".
    if (/^[a-z]{1,3}$/.test(term)) return (" " + item.search).includes(" " + term);
    return item.search.includes(term) || item.search.replaceAll(" ", "").includes(term);
  }));
}

export function validSelections(ids: string[], groups: Catalogue) {
  const available = new Set(categoryLeaves(groups).map(item => item.id));
  return [...new Set(ids)].filter(id => available.has(id));
}
