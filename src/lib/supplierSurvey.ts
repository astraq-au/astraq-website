import { z } from "zod";
import type { CompanyDetails } from "./supplierApplication.js";
import { OTHER, otherLimits, validRegionChoice } from "./supplierRegions.js";
import { certificateOptions, validCertificate } from "./supplierCertificates.js";

export type SurveyFile = { slot: string; name: string; size: number; uploadedAt: string };
export const surveyLimits = { contacts: 10, products: 12, parameters: 20, top: 6 } as const;
export const structures = ["company", "partnership", "sole", "other"] as const;

const text = (size = 160) => z.string().max(size).trim();
const contact = z.strictObject({ role: text(80), name: text(254), phone: text(32), email: text(254) });
export const parameterLimits = { name: 80, value: 120, unit: 24, note: 160 } as const;
const parameter = z.strictObject({
  name: text(parameterLimits.name), value: text(parameterLimits.value),
  unit: text(parameterLimits.unit), note: text(parameterLimits.note),
});
const legacyProduct = z.strictObject({ name: text(), description: text(1000) });
const product = legacyProduct.extend({
  id: z.number().int().min(1).max(surveyLimits.products),
  model: text(), parameters: z.array(parameter).max(surveyLimits.parameters),
});
export type Product = z.infer<typeof product>;
export const emptyParameter = { name: "", value: "", unit: "", note: "" };

export function newProduct(rows: Product[]): Product {
  let id = 1;
  while (rows.some(row => row.id === id)) id++;
  return { id, name: "", model: "", description: "", parameters: [{ ...emptyParameter }] };
}

const products = z.union([
  z.array(product).max(surveyLimits.products).refine(rows => new Set(rows.map(row => row.id)).size === rows.length),
  // Previously every questionnaire included a blank product, even for service providers.
  z.array(legacyProduct).max(surveyLimits.products).transform((rows): Product[] =>
    rows.length === 1 && !rows[0].name && !rows[0].description ? [] :
      rows.map((row, i) => ({ ...row, id: i + 1, model: "", parameters: [] }))),
]);
const topProduct = z.strictObject({
  name: text(), customer: text(), vehicle: text(), share: text(10),
  quantity: text(15), sales: text(20), ratio: text(10),
});
const certificate = z.strictObject({
  name: text(OTHER.length + otherLimits.certificate).optional(),
  number: text(), issued: text(10), expiry: text(10), permanent: z.boolean(),
});
const documents = z.strictObject({
  registration: certificate.extend({ name: z.never().optional() }),
  quality: certificate, environment: certificate,
});
export type SurveySlot = keyof z.infer<typeof documents>;
export const fileSlots = Object.keys(documents.shape);

const schema = z.strictObject({
  acknowledged: z.boolean(),
  basic: z.strictObject({
    country: text(OTHER.length + otherLimits.country).refine(value => validRegionChoice("country", value, true)).optional(),
    structureOther: text(otherLimits.structure).optional(),
    address: text(500), established: text(10), structure: z.enum(["", ...structures]), employees: text(10),
    scope: text(1000), facility: text(500), capacity: text(500), inspection: text(500),
  }),
  finance: z.strictObject({
    currency: text(OTHER.length + otherLimits.currency).refine(value => validRegionChoice("currency", value, true)).optional(),
    year: text(4), revenue: text(20), previous: text(20), prior: text(20),
    bank: text(), holder: text(254), lastFour: z.string().regex(/^\d{0,4}$/),
  }),
  contacts: z.array(contact).max(surveyLimits.contacts),
  products,
  top: z.array(topProduct).max(surveyLimits.top),
  documents,
});

export type Survey = z.infer<typeof schema>;
export type SurveySection = "basic" | "finance" | "contacts" | "products" | "top" | "documents";
export const blankRows = {
  contacts: { role: "", name: "", email: "", phone: "" },
  top: { name: "", customer: "", vehicle: "", share: "", quantity: "", sales: "", ratio: "" },
};

export function emptySurvey(type: CompanyDetails["type"] = "indirect"): Survey {
  const doc = { number: "", issued: "", expiry: "", permanent: false };
  return {
    acknowledged: false,
    basic: {
      address: "", established: "", structure: "", employees: "", scope: "",
      facility: "", capacity: "", inspection: "",
    },
    finance: { year: "", revenue: "", previous: "", prior: "", bank: "", holder: "", lastFour: "" },
    contacts: [{ ...blankRows.contacts }],
    products: type === "parts" ? [newProduct([])] : [],
    top: [{ ...blankRows.top }],
    documents: { registration: { ...doc }, quality: { ...doc }, environment: { ...doc } },
  };
}

// Drafts may have blank or partly entered fields. Reject extra keys and unbounded input at the API boundary.
export function parseSurvey(raw: unknown): Survey | null {
  const result = schema.safeParse(raw);
  return result.success ? result.data : null;
}

export function surveySections(type: CompanyDetails["type"], hasProducts = false): SurveySection[] {
  return type === "parts"
    ? ["basic", "finance", "contacts", "products", "top", "documents"]
    : hasProducts ? ["basic", "finance", "contacts", "products", "documents"]
    : ["basic", "finance", "contacts", "documents"];
}

export function documentSlots(type: CompanyDetails["type"]): SurveySlot[] {
  return type === "parts" ? ["registration", "quality", "environment"] : ["registration"];
}

// A country change must not silently reinterpret an already supplied regional certificate.
export function changeSurveyCountry(survey: Survey, country: string): Survey {
  const documents = { ...survey.documents };
  for (const key of ["quality", "environment"] as const) {
    const { name } = documents[key];
    if (name && !name.startsWith(OTHER) && !certificateOptions(key, country).includes(name)) {
      documents[key] = { ...documents[key], name: OTHER + name };
    }
  }
  return { ...survey, basic: { ...survey.basic, country }, documents };
}

export function productFileSlot(id: number, kind: "photo" | "sheet") {
  return `product-${id}-${kind}`;
}

export function isSurveySlotAllowed(type: CompanyDetails["type"], survey: Survey, slot: string) {
  return documentSlots(type).some(key => key === slot) || survey.products.some(row =>
    slot === productFileSlot(row.id, "photo") || slot === productFileSlot(row.id, "sheet"));
}

function validDate(value: string) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(value);
}

type Issue = "required" | "date" | "future" | "year" | "integer" | "amount" | "percent" | "total"
  | "phone" | "email" | "lastFour" | "expired" | "upload" | "photo" | "parameters";
const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Australia/Sydney" });

export function recentFinancialYears() {
  const year = Number(day.format(new Date()).slice(0, 4));
  return Array.from({ length: 10 }, (_, index) => String(year - index));
}

export function surveyIssues(survey: Survey, company: CompanyDetails, files: SurveyFile[]) {
  const issues: Record<string, Issue> = {};
  const today = day.format(new Date());
  const requireValue = (path: string, value: string) => {
    if (!value.trim()) issues[path] = "required";
    return !!value.trim();
  };
  const pastDate = (path: string, value: string) => {
    if (!validDate(value)) issues[path] = "date";
    else if (value > today) issues[path] = "future";
  };
  const amount = (value: string) => /^\d{1,15}(?:\.\d{1,2})?$/.test(value.trim());
  const parts = company.type === "parts";
  const { basic, finance, contacts, products, top } = survey;
  const country = basic.country ?? company.country;
  if (!validRegionChoice("country", country)) issues["basic.country"] = "required";
  if (!validRegionChoice("currency", finance.currency ?? company.currency)) issues["finance.currency"] = "required";
  if (!survey.acknowledged) issues.acknowledged = "required";
  requireValue("basic.address", basic.address);
  requireValue("basic.structure", basic.structure);
  if (basic.structure === "other") requireValue("basic.structureOther", basic.structureOther ?? "");
  if (requireValue("basic.established", basic.established)) pastDate("basic.established", basic.established);
  if (requireValue("basic.employees", basic.employees) && !/^\d+$/.test(basic.employees.trim())) {
    issues["basic.employees"] = "integer";
  }
  requireValue("basic.scope", basic.scope);
  if (requireValue("finance.year", finance.year) &&
      (!/^[1-9]\d{3}$/.test(finance.year) || finance.year > today.slice(0, 4))) {
    issues["finance.year"] = "year";
  }
  requireValue("finance.revenue", finance.revenue);
  for (const key of ["revenue", "previous", "prior"] as const) {
    if (finance[key].trim() && !amount(finance[key])) issues["finance." + key] = "amount";
  }
  if (finance.lastFour && !/^\d{4}$/.test(finance.lastFour)) issues["finance.lastFour"] = "lastFour";
  if (!contacts.length) issues.contacts = "required";
  contacts.forEach((row, index) => {
    const path = "contacts." + index + ".";
    requireValue(path + "role", row.role);
    requireValue(path + "name", row.name);
    if (requireValue(path + "phone", row.phone) &&
        (!/^\+?[\d\s().-]+$/.test(row.phone.trim()) || !/^\d{7,15}$/.test(row.phone.replace(/\D/g, "")))) {
      issues[path + "phone"] = "phone";
    }
    if (requireValue(path + "email", row.email) && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(row.email.trim())) {
      issues[path + "email"] = "email";
    }
  });
  if (parts && !products.length) issues.products = "required";
  products.forEach((row, index) => {
    const path = "products." + index + ".";
    requireValue(path + "name", row.name);
    requireValue(path + "description", row.description);
    if (!files.some(file => file.slot === productFileSlot(row.id, "photo") && file.size > 0)) {
      issues[path + "photo"] = "photo";
    }
    if (!row.parameters.length) issues[path + "parameters"] = "parameters";
    row.parameters.forEach((parameter, j) => {
      const cell = path + "parameters." + j + ".";
      requireValue(cell + "name", parameter.name);
      requireValue(cell + "value", parameter.value);
    });
  });
  if (parts) {
    if (!top.length) issues.top = "required";
    let total = 0;
    top.forEach((row, index) => {
      const path = "top." + index + ".";
      requireValue(path + "name", row.name);
      requireValue(path + "vehicle", row.vehicle);
      if (requireValue(path + "quantity", row.quantity) && !/^\d+$/.test(row.quantity.trim())) {
        issues[path + "quantity"] = "integer";
      }
      if (requireValue(path + "sales", row.sales) && !amount(row.sales)) issues[path + "sales"] = "amount";
      for (const key of ["share", "ratio"] as const) {
        if (key === "ratio" && !requireValue(path + key, row[key])) continue;
        if (row[key].trim() && (!amount(row[key]) || Number(row[key]) > 100)) issues[path + key] = "percent";
      }
      if (!issues[path + "ratio"]) total += Math.round(Number(row.ratio) * 100);
      if (total > 10000) issues[path + "ratio"] = "total";
    });
  }
  for (const slot of documentSlots(company.type)) {
    const doc = survey.documents[slot];
    const path = "documents." + slot + ".";
    if (slot !== "registration") {
      if (!validCertificate(slot, country, doc.name ?? "")) issues[path + "name"] = "required";
      requireValue(path + "number", doc.number);
    }
    if (doc.issued) pastDate(path + "issued", doc.issued);
    if (!doc.permanent && requireValue(path + "expiry", doc.expiry)) {
      if (!validDate(doc.expiry)) issues[path + "expiry"] = "date";
      else if (doc.expiry < today) issues[path + "expiry"] = "expired";
    }
    if (!files.some(file => file.slot === slot && file.size > 0)) issues[path + "file"] = "upload";
  }
  return issues;
}

export function surveyComplete(survey: Survey, company: CompanyDetails, files: SurveyFile[]): boolean {
  return Object.keys(surveyIssues(survey, company, files)).length === 0;
}
