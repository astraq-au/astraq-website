import { describe, expect, it } from "vitest";
import { emptyCompany } from "../src/lib/supplierApplication";
import { emptySurvey, productFileSlot } from "../src/lib/supplierSurvey";
import type { SupplierRecord } from "../src/lib/supplierWorkspace";
import { supplierCodeEmail, supplierSubmissionEmail } from "./supplierEmails";

describe("Supplier verification messages", () => {
  it.each([
    ["register", "Supplier registration code", "供应商注册验证码"],
    ["reset", "Password reset code", "重设密码验证码"],
  ] as const)("sends both languages in a single %s email with a copyable code", (purpose, en, zh) => {
    const code = "018234";
    const { subject, html, text } = supplierCodeEmail(purpose, code);
    expect(subject).not.toContain(code);
    for (const version of [subject, html!, text]) {
      expect(version).toContain(en);
      expect(version).toContain(zh);
    }
    for (const version of [html!, text]) {
      expect(version.split(code)).toHaveLength(2);
      expect(version).toContain("10 minutes");
      expect(version).toContain("10 分钟");
      expect(version).toContain("请勿");
      expect(version).toContain("Do not share");
      expect(version).not.toContain("?login=");
    }
    expect(html).toContain('src="https://www.astraq.com.au/astraq-logo.png"');
    expect(html!.replace(/<[^>]+>/g, "")).toContain("ASTRAQ Procurement Team");
  });

  it("only accepts six decimal digits", () => {
    expect(() => supplierCodeEmail("reset", "<test>")).toThrow();
  });
});

function example(): SupplierRecord {
  const survey = emptySurvey("parts");
  Object.assign(survey.basic, {
    country: "CN", address: "21 North Road", structure: "other", structureOther: "Co-operative",
    established: "2010-02-01", scope: "Drum production", employees: "19", facility: "Plant 2",
    capacity: "200 per month", inspection: "Test rig",
  });
  Object.assign(survey.finance, {
    currency: "other:XPF", year: "2025", revenue: "98546.25", previous: "40115", prior: "0",
    bank: "Example Bank", holder: "Mixer account", lastFour: "0987",
  });
  survey.contacts = [{ name: "Kelly", role: "Manager", email: "sales@example.test", phone: "+61355550000" }];
  survey.products = [{
    id: 4, name: "Drum", model: "M100", description: "Concrete transport",
    parameters: [{ name: "Pressure", value: "123 ± 1", unit: "kPa", note: "At rest" }],
  }];
  survey.top = [{ name: "Body kit", vehicle: "Heavy truck", sales: "2591", quantity: "222",
    customer: "A customer", share: "24.5", ratio: "2.63" }];
  survey.documents.registration.permanent = true;
  Object.assign(survey.documents.quality, { name: "GB/T 19001", number: "Q-21", issued: "2023-12-12", expiry: "2030-01-01" });
  Object.assign(survey.documents.environment, { name: "other:Clean production", number: "ENV-123", permanent: true });
  const date = "2026-01-10T00:47:13.000Z";
  return {
    id: "private-account-id", status: "submitted", createdAt: date, updatedAt: date, submittedAt: date, revision: 12,
    feedback: "Private earlier comment", survey,
    company: { ...emptyCompany, type: "parts", country: "AU", currency: "AUD", company: "Demo Mixer",
      name: "Riley", phone: "+61355559999", email: "contact@example.test", registration: "ABC456",
      models: ["AT01D"], categories: ["d-mixer/drum/drum"], products: "Mixer components" },
    files: ["registration", "quality", "environment", productFileSlot(4, "photo"), productFileSlot(4, "sheet")].map(slot => ({
      slot, size: 1024, name: slot + (slot.endsWith("-photo") ? ".jpg" : ".pdf"), uploadedAt: date,
    })),
  };
}

describe("Procurement submission messages", () => {
  it("renders company and questionnaire details, labels, technical rows and filenames in both formats", () => {
    const record = example();
    const { html, text, subject } = supplierSubmissionEmail(record);
    expect(subject).toContain("供应商调查表");
    for (const version of [text, html!]) {
      for (const value of ["Demo Mixer", "Riley", "contact@example.test", "+61355559999", "ABC456", "Australia",
        "AUD", "Diesel trucks", "Concrete mixer body", "Mixer components", "China", "21 North Road", "Co-operative",
        "2010-02-01", "Drum production", "Plant 2", "200 per month", "Test rig", "XPF", "2025", "98546.25", "40115",
        "Example Bank", "Mixer account", "0987", "Kelly", "Manager", "sales@example.test", "+61355550000",
        "M100", "Concrete transport", "Pressure", "123 ± 1", "kPa", "At rest", "Body kit", "Heavy truck",
        "2591", "222", "A customer", "24.5", "2.63", "GB/T 19001", "Q-21", "2023-12-12", "2030-01-01", "ENV-123",
        "Clean production", "长期有效", "Australian business registration", ...record.files.map(file => file.name),
        "2026-01-10 11:47:13", "Revision  12",
        "https://www.astraq.com.au/supplier-registration?login=admin"]) {
        expect(version).toContain(value);
      }
      expect(version).not.toMatch(/private-account-id|Private earlier comment|other:|AT01D|d-mixer\/drum\/drum/);
    }
  });

  it("retains every technical row even when all twelve products have twenty parameters", () => {
    const record = example();
    record.survey.products = Array.from({ length: 12 }, (_, i) => ({
      ...record.survey.products[0], id: i + 1,
      parameters: Array.from({ length: 20 }, (_, j) => ({
        name: `Component-${i + 1}-spec-${j + 1}`, value: "0", unit: "mm", note: "Nominal",
      })),
    }));
    const { html, text } = supplierSubmissionEmail(record);
    for (const version of [text, html!]) {
      expect(version.match(/Component-\d+-spec-\d+/g)).toHaveLength(240);
      expect(version).toContain("Component-12-spec-20");
    }
  });

  it("escapes submitted markup, ignores credentials and handles older records without questionnaire overrides", () => {
    const record = example();
    record.company.company = 'A&B <script>"example"</script>';
    record.survey = emptySurvey();
    record.company.type = "indirect";
    record.company.country = "other:Example region";
    record.company.currency = "other:Example currency";
    record.survey.basic.scope = "Assembly\nTesting";
    record.files[0].name = '"><img src=x>.png';
    Object.assign(record.files[0], { content: "PRIVATE_CONTENT" });
    Object.assign(record.company, { password: "PRIVATE_PASSWORD", code: "PRIVATE_CODE" });
    const { html, text, subject } = supplierSubmissionEmail(record);
    expect(subject).not.toContain("A&B");
    expect(html).toContain("A&amp;B &lt;script&gt;&quot;example&quot;&lt;/script&gt;");
    expect(html).toContain("&quot;&gt;&lt;img src=x&gt;.png");
    expect(html).toContain("Assembly<br>Testing");
    expect(html).not.toMatch(/<script|<img src=x|data:|<form/);
    for (const version of [text, html!]) {
      expect(version).toContain("Example region");
      expect(version).toContain("Example currency");
      expect(version).not.toMatch(/PRIVATE_|other:|IATF|TOP 6/);
    }
  });
});
