import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SupplierSurvey from "../components/SupplierSurvey";
import SupplierParameters from "../components/SupplierParameters";
import { emptyCompany } from "./supplierApplication";
import { certificateLabel, certificateOptions } from "./supplierCertificates";
import {
  changeSurveyCountry, documentSlots, emptySurvey, fileSlots, isSurveySlotAllowed, newProduct, parseSurvey, productFileSlot,
  recentFinancialYears,
  surveyComplete, surveyIssues, surveyLimits, surveySections,
  type Survey, type SurveyFile,
} from "./supplierSurvey";

const service = { ...emptyCompany, type: "indirect" as const };
const parts = { ...emptyCompany, type: "parts" as const };

const certificates: SurveyFile[] = fileSlots.map(slot => ({
  slot, name: slot + ".pdf", uploadedAt: "2025-05-01T00:00:00Z", size: 1024,
}));
const photo = { ...certificates[0], slot: productFileSlot(1, "photo"), name: "tyre.jpg" };
const files = [...certificates, photo];

function sample(): Survey {
  const draft = emptySurvey();
  draft.acknowledged = true;
  draft.basic = {
    ...draft.basic, address: "Example St", structure: "company",
    established: "2020-01-01", employees: "5", scope: "Components",
  };
  draft.finance.year = "2024";
  draft.finance.revenue = "500";
  draft.contacts = [{ role: "Director", name: "Alice", phone: "+61 12345678", email: "alice@example.com" }];
  draft.documents.registration.permanent = true;
  return draft;
}

function sampleParts(): Survey {
  const draft = sample();
  draft.products = [{
    id: 1, name: "Tyres", description: "Commercial tyres", model: "",
    parameters: [{ name: "Section width", value: "315 ± 2", unit: "mm", note: "" }],
  }];
  draft.top = [{ name: "Tyres", customer: "", vehicle: "Trucks", quantity: "2", sales: "350.25", share: "", ratio: "70.05" }];
  draft.documents.quality = { name: "IATF 16949", number: "ABC", issued: "2020-01-01", expiry: "2099-01-01", permanent: false };
  draft.documents.environment = { name: "ISO 14001", number: "DEF", issued: "2020-01-01", expiry: "", permanent: true };
  return draft;
}

describe("Supplier questionnaire", () => {
  it("inherits registered country and currency for legacy surveys, and requires values for Other on submission", () => {
    const survey = sample();
    expect(surveyComplete(survey, { ...service, country: "CN", currency: "CNY" }, files)).toBe(true);
    survey.basic.country = "other:";
    survey.finance.currency = "other:";
    survey.basic.structure = "other";
    expect(parseSurvey(survey)).toEqual(survey);
    expect(surveyIssues(survey, service, files)).toEqual({
      "basic.country": "required", "basic.structureOther": "required", "finance.currency": "required",
    });
    survey.basic.country = "other:Test territory";
    survey.basic.structureOther = "Co-operative";
    survey.finance.currency = "other:Test currency";
    survey.finance.year = String(Number(recentFinancialYears().at(-1)) - 1);
    expect(surveyComplete(parseSurvey(survey)!, service, files)).toBe(true);
    survey.finance.year = String(Number(recentFinancialYears()[0]) + 1);
    expect(surveyIssues(survey, service, files)["finance.year"]).toBe("year");
    survey.finance.currency = "raw text";
    expect(parseSurvey(survey)).toBeNull();
    survey.finance.currency = "USD";
    survey.basic.country = "other:" + "x".repeat(81);
    expect(parseSurvey(survey)).toBeNull();
  });

  it("offers country-specific standards without conflating them with international certifications", () => {
    expect(certificateOptions("quality", "CN")).toEqual(["GB/T 19001", "IATF 16949", "ISO 9001"]);
    expect(certificateOptions("environment", "AU")).toEqual(["AS/NZS ISO 14001", "ISO 14001"]);
    expect(certificateOptions("quality", "other:New territory")).toEqual(["IATF 16949", "ISO 9001"]);
    expect(certificateLabel("registration", "CN", "zh")).toContain("营业执照");
    expect(certificateLabel("quality", "JP", "zh", "other:地方标准")).toContain("地方标准");
    const survey = sampleParts();
    survey.basic.country = "CN";
    survey.documents.quality.name = "GB/T 19001";
    survey.documents.environment.name = "GB/T 24001";
    expect(surveyComplete(survey, parts, files)).toBe(true);
    const moved = changeSurveyCountry(survey, "DE");
    expect(moved.documents.quality.name).toBe("other:GB/T 19001");
    expect(moved.documents.environment.name).toBe("other:GB/T 24001");
    expect(surveyComplete(moved, parts, files)).toBe(true);
    moved.documents.quality.name = "other:";
    moved.documents.environment.name = "GB/T 24001";
    expect(surveyIssues(moved, parts, files)).toEqual({
      "documents.quality.name": "required", "documents.environment.name": "required",
    });
  });

  it("preserves legacy proof records while requiring explicit standards before resubmission", () => {
    const draft = sampleParts();
    delete draft.documents.quality.name;
    delete draft.documents.environment.name;
    expect(parseSurvey(draft)).toEqual(draft);
    expect(surveyIssues(draft, parts, files)).toEqual({
      "documents.quality.name": "required", "documents.environment.name": "required",
    });
  });

  it("round-trips incomplete drafts without treating them as submissions", () => {
    const draft = emptySurvey();
    draft.basic.address = "  Example Street  ";
    draft.finance.lastFour = "01";
    expect(parseSurvey(draft)?.basic.address).toBe("Example Street");
    expect(surveyComplete(draft, service, [])).toBe(false);
    expect(emptySurvey().basic.address).toBe("");
    expect(parseSurvey(sampleParts())).toEqual(sampleParts());
  });

  it("validates strict and bounded draft data even before submission", () => {
    const draft = sampleParts();
    for (const bad of [
      null, {}, { ...draft, acknowledged: "yes" }, { ...draft, status: "approved" },
      { ...draft, contacts: Array(11).fill(draft.contacts[0]) },
      { ...draft, top: Array(7).fill(draft.top[0]) },
      { ...draft, finance: { ...draft.finance, lastFour: "12345678" } },
      { ...draft, finance: { ...draft.finance, accountNumber: "12345678" } },
      { ...draft, documents: { ...draft.documents, file: "injected" } },
      { ...draft, documents: { ...draft.documents, registration: { ...draft.documents.registration, name: "spoofed" } } },
      { ...draft, products: [{ name: "Thing", description: "a".repeat(1001) }] },
    ]) expect(parseSurvey(bad)).toBeNull();
  });

  it("uses the shorter path for equipment and service suppliers", () => {
    expect(surveySections("indirect")).toEqual(["basic", "finance", "contacts", "documents"]);
    expect(documentSlots("indirect")).toEqual(["registration"]);
    expect(surveyComplete(sample(), service, [files[0]])).toBe(true);
    expect(surveyComplete(sample(), service, files.slice(1))).toBe(false);
    expect(surveyComplete(sample(), parts, files)).toBe(false);
    expect(surveyComplete({ ...sample(), acknowledged: false }, service, files)).toBe(false);
  });

  it("allows indirect suppliers to add equipment without requiring sales data or parts certificates", () => {
    const draft = sample();
    expect(draft.products).toEqual([]);
    expect(isSurveySlotAllowed("indirect", draft, photo.slot)).toBe(false);
    draft.products = sampleParts().products;
    expect(surveySections("indirect", true)).toEqual(["basic", "finance", "contacts", "products", "documents"]);
    expect(isSurveySlotAllowed("indirect", draft, photo.slot)).toBe(true);
    expect(isSurveySlotAllowed("indirect", draft, "quality")).toBe(false);
    expect(surveyIssues(draft, service, [files[0]])).toEqual({ "products.0.photo": "photo" });
    expect(surveyComplete(draft, service, [files[0], photo])).toBe(true);
  });

  it("keeps older product descriptions and ignores the unused legacy service placeholder", () => {
    const old = [{ name: "Tyres", description: "Commercial tyres" }, { name: "Rims", description: "Steel" }];
    const migrated = parseSurvey({ ...sampleParts(), products: old })!;
    expect(migrated.products).toEqual(old.map((row, i) => ({ ...row, id: i + 1, model: "", parameters: [] })));
    expect(parseSurvey(migrated)).toEqual(migrated);
    expect(surveyIssues(migrated, parts, files)).toEqual({
      "products.0.parameters": "parameters", "products.1.parameters": "parameters", "products.1.photo": "photo",
    });
    const serviceDraft = parseSurvey({ ...sample(), products: [{ name: "", description: "" }] })!;
    expect(serviceDraft.products).toEqual([]);
    expect(surveyComplete(serviceDraft, service, [files[0]])).toBe(true);
  });

  it("supports partial draft parameters but requires a name and value on each submitted row", () => {
    const draft = sampleParts();
    const row = draft.products[0];
    expect(emptySurvey("parts").products).toEqual([newProduct([])]);
    row.parameters.push({ name: " ", value: "", unit: "", note: "Tested" });
    expect(parseSurvey(draft)?.products[0].parameters[1].name).toBe("");
    expect(surveyIssues(draft, parts, files)).toEqual({
      "products.0.parameters.1.name": "required", "products.0.parameters.1.value": "required",
    });
    row.parameters[1] = { name: "Load index", value: "156/150", unit: "", note: "" };
    expect(parseSurvey(draft)).toEqual(draft);
    expect(surveyComplete(draft, parts, files)).toBe(true);
    row.parameters = [];
    expect(surveyIssues(draft, parts, files)).toEqual({ "products.0.parameters": "parameters" });
  });

  it("rejects duplicate and out-of-range product ids and oversized or unexpected technical data", () => {
    const draft = sampleParts();
    const row = draft.products[0];
    const parse = (products: unknown) => parseSurvey({ ...draft, products });
    const parameters = Array(surveyLimits.parameters).fill(row.parameters[0]);
    expect(parse([{ ...row, parameters }])).not.toBeNull();
    expect(parse([{ ...row, parameters: [...parameters, parameters[0]] }])).toBeNull();
    for (const id of [0, 1.5, surveyLimits.products + 1, "1"]) expect(parse([{ ...row, id }])).toBeNull();
    expect(parse([row, { ...row, name: "Second" }])).toBeNull();
    for (const extra of [{ value: "x".repeat(121) }, { attachment: "file" }]) {
      expect(parse([{ ...row, parameters: [{ ...parameters[0], ...extra }] }])).toBeNull();
    }
  });

  it("requires a non-empty photo, never substituting an optional specification sheet", () => {
    const draft = sampleParts();
    const sheet = { ...certificates[0], slot: productFileSlot(1, "sheet") };
    expect(surveyIssues(draft, parts, [...certificates, sheet, { ...photo, size: 0 }]))
      .toEqual({ "products.0.photo": "photo" });
    expect(surveyComplete(draft, parts, files)).toBe(true);
    expect(surveyComplete(draft, parts, [...files, sheet])).toBe(true);
  });

  it("matches files by stable product id across reordering, removal and new rows", () => {
    const draft = sampleParts();
    const other = { ...draft.products[0], id: 2, model: "B" };
    draft.products.push(other);
    expect(surveyIssues(draft, parts, files)).toEqual({ "products.1.photo": "photo" });
    draft.products.reverse();
    expect(surveyIssues(draft, parts, files)).toEqual({ "products.0.photo": "photo" });
    draft.products.pop();
    expect(isSurveySlotAllowed("parts", draft, photo.slot)).toBe(false);
    expect(isSurveySlotAllowed("parts", draft, "product-1-sheet")).toBe(false);
    expect(isSurveySlotAllowed("parts", draft, "product-2-sheet")).toBe(true);
    expect(isSurveySlotAllowed("parts", draft, "product-2-private")).toBe(false);
    const secondPhoto = { ...photo, slot: productFileSlot(other.id, "photo") };
    expect(surveyComplete(draft, parts, [...certificates, secondPhoto])).toBe(true);
    draft.products.push(newProduct(draft.products));
    expect(draft.products[1].id).not.toBe(other.id);
    expect(surveyIssues(draft, parts, [...certificates, secondPhoto])["products.1.photo"]).toBe("photo");
  });

  it("requires a valid member, establishment date, annual turnover and contact details", () => {
    const draft = sample();
    draft.basic.established = "2023-02-29";
    draft.finance.revenue = "-200";
    draft.finance.lastFour = "01";
    draft.contacts[0].phone = "call me";
    draft.contacts[0].email = "invalid";
    expect(surveyIssues(draft, service, files)).toEqual({
      "basic.established": "date", "finance.revenue": "amount", "finance.lastFour": "lastFour",
      "contacts.0.phone": "phone", "contacts.0.email": "email",
    });
    expect(surveyComplete({ ...sample(), contacts: [] }, service, files)).toBe(false);
  });

  it("requires a valid product range, one to six ranked products and non-overlapping turnover shares", () => {
    const draft = sampleParts();
    expect(surveyComplete(draft, parts, files)).toBe(true);
    expect(surveyComplete({ ...draft, products: [] }, parts, files)).toBe(false);
    expect(surveyComplete({ ...draft, top: [] }, parts, files)).toBe(false);
    draft.top.push({ ...draft.top[0], name: "Wheels", ratio: "29.95" });
    expect(surveyComplete(draft, parts, files)).toBe(true);
    draft.top[1].ratio = "29.96";
    expect(surveyIssues(draft, parts, files)["top.1.ratio"]).toBe("total");
    draft.top[1].ratio = "125%";
    expect(surveyIssues(draft, parts, files)["top.1.ratio"]).toBe("percent");
  });

  it("checks documents by authenticated file slots and validates expiry or no-expiry status", () => {
    const draft = sampleParts();
    expect(documentSlots("parts")).toEqual(fileSlots);
    for (const slot of fileSlots) {
      expect(surveyComplete(draft, parts, files.filter(file => file.slot !== slot))).toBe(false);
    }
    draft.documents.quality.expiry = "2021-01-01";
    draft.documents.environment.number = "";
    draft.documents.registration.permanent = false;
    expect(surveyIssues(draft, parts, files)).toEqual({
      "documents.quality.expiry": "expired", "documents.environment.number": "required",
      "documents.registration.expiry": "required",
    });
  });
});

describe("Supplier questionnaire views", () => {
  const noop = async () => {};
  const render = (survey: Survey, company: typeof emptyCompany, readOnly: boolean, locale: "zh" | "en") =>
    renderToStaticMarkup(createElement(SupplierSurvey, {
      survey, company, files, readOnly, locale, busy: false,
      onChange: noop, onSave: noop, onUpload: noop, onDownload: noop,
    }));

  it("asks suppliers to acknowledge instructions, then shows only their relevant sections", () => {
    const intro = render(emptySurvey(), parts, false, "zh");
    expect(intro).toContain("我已阅读，开始填写");
    expect(intro).not.toContain("<input");
    expect(render(sampleParts(), parts, false, "zh")).toContain("主营产品 TOP 6");
    expect(render(sampleParts(), parts, false, "zh")).toContain("产品与技术参数");
    const short = render(sample(), service, false, "en");
    expect(short).toContain("Save draft");
    expect(short).not.toContain("Top 6 products");
    expect(short).toContain("Add product or equipment details (optional)");
  });

  it("marks empty technical fields and renders the submitted table as read-only", () => {
    const editable = renderToStaticMarkup(createElement(SupplierParameters, {
      rows: emptySurvey("parts").products[0].parameters, locale: "zh",
      checked: true, busy: false, readOnly: false, onChange: noop,
    }));
    expect(editable).toContain("技术参数表");
    expect(editable).toContain("添加参数");
    expect(editable.match(/aria-invalid="true"/g)).toHaveLength(2);
    const readonly = renderToStaticMarkup(createElement(SupplierParameters, {
      rows: [{ name: "Operating temperature", value: "−40 to 85", unit: "°C", note: "Test condition" }],
      locale: "en", checked: false, busy: false, readOnly: true, onChange: noop,
    }));
    expect(readonly).toContain("<table");
    for (const value of ["Operating temperature", "−40 to 85", "°C", "Test condition"]) expect(readonly).toContain(value);
    expect(readonly).not.toMatch(/<input|<button/);
  });

  it("shows registration details but no editable fields or draft action to reviewers", () => {
    const view = render(sample(), { ...service, company: "Example Services" }, true, "en");
    expect(view).toContain("Example Services");
    expect(view).toContain("Example St");
    expect(view).not.toMatch(/<input|<textarea|<select|Save draft/);
  });

  it("shows separate country and structure inputs only for custom choices", () => {
    const draft = sample();
    const initial = render(draft, service, false, "en");
    expect(initial).toContain("Country or region of operation");
    expect(initial).not.toContain("Specify country or region");
    draft.basic.country = "other:Test territory";
    draft.basic.structure = "other";
    draft.basic.structureOther = "Co-operative";
    const editable = render(draft, service, false, "en");
    expect(editable).toContain("Specify country or region");
    expect(editable).toContain("Specify business structure");
    const review = render(draft, service, true, "zh");
    expect(review).toContain("Test territory");
    expect(review).toContain("Co-operative");
    expect(review).not.toMatch(/other:|<input|<select/);
  });
});
