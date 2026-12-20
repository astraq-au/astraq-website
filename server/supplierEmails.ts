import { companyCopy } from "../src/i18n/supplierCompany.js";
import { surveyCopy } from "../src/i18n/supplierSurvey.js";
import { ASTRAQ_HOME_URL, supplierAccessPath } from "../src/lib/aboutNavigation.js";
import { STORE_ENQUIRY_EMAIL } from "../src/lib/storeEnquiry.js";
import { companyDisplayValues } from "../src/lib/supplierApplication.js";
import { certificateLabel } from "../src/lib/supplierCertificates.js";
import { choiceValue, countryLabel, currencyLabel } from "../src/lib/supplierRegions.js";
import { documentSlots, productFileSlot, type Product } from "../src/lib/supplierSurvey.js";
import type { SupplierRecord } from "../src/lib/supplierWorkspace.js";
import type { SupplierEmail } from "./supplier.js";

const portal = new URL(supplierAccessPath("admin"), ASTRAQ_HOME_URL).href;
const logo = new URL("/astraq-logo.png", ASTRAQ_HOME_URL).href;
const signature = "ASTRAQ Procurement Team / 采购团队\n" + STORE_ENQUIRY_EMAIL;

function escape(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;").replace(/\r\n?|\n/g, "<br>");
}

function message(subject: string, preview: string, text: string, body: string): SupplierEmail {
  const html = `<!doctype html>
<html lang="en-AU">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <title>${subject}</title>
  <style>
    .details th, .details td { border-bottom:1px solid #dbe5ee; padding:7px 8px; vertical-align:top }
    .details th { color:#445d75; font-weight:500; text-align:left; background:#f3f7fa }
    .details td { white-space:pre-wrap }
    @media only screen and (max-width:520px) {
      .outer { padding:0 !important }
      .inset { padding:18px 16px !important }
      .details th, .details td { padding:6px 4px !important; font-size:13px !important }
      .logo { width:68px !important }
      .signature { padding-left:12px !important; font-size:13px !important }
    }
  </style>
</head>
<body style="margin:0;background:#eef3f8;font-family:Arial,'Microsoft YaHei','PingFang SC',sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${preview}</div>
  <table role="presentation" width="100%" bgcolor="#eef3f8" cellpadding="0" cellspacing="0">
    <tr><td class="outer" align="center" style="padding:28px 10px;">
      <table role="presentation" width="100%" bgcolor="#ffffff" cellpadding="0" cellspacing="0"
        style="max-width:640px;table-layout:fixed;color:#102c46;font-size:15px;line-height:1.55;text-align:left;word-wrap:break-word;overflow-wrap:anywhere;">
        <tr><td class="inset" bgcolor="#0b1e33" style="padding:19px 34px;border-bottom:3px solid #48baf1;color:#ffffff;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="color:#ffffff;">
            <tr><td style="font-size:22px;font-weight:bold;">ASTRAQ</td>
              <td align="right" style="font-size:13px;">Supplier Portal<br><span lang="zh-CN" style="color:#b8d6f1;">供应商平台</span></td></tr>
          </table>
        </td></tr>
        <tr><td class="inset" style="padding:26px 34px;">${body}</td></tr>
        <tr><td class="inset" bgcolor="#f6f9fc" style="border-top:1px solid #dce5ee;padding:22px 34px;">
          <table role="presentation" cellpadding="0" cellspacing="0">
            <tr>
              <td style="padding-right:16px;"><img class="logo" width="96" src="${logo}" alt="ASTRAQ" style="display:block;border:0;height:auto;"></td>
              <td class="signature" style="padding-left:18px;border-left:1px solid #c7d7e6;font-size:14px;color:#102c46;">
                <strong>A<span style="letter-spacing:-0.09em;">S</span>TRAQ Procurement Team</strong> <span lang="zh-CN" style="white-space:nowrap;color:#506881;">采购团队</span><br>
                <a style="color:#08639d;text-decoration:none;" href="mailto:${STORE_ENQUIRY_EMAIL}">${STORE_ENQUIRY_EMAIL}</a>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  return { subject, text: text + "\n\n" + signature, html };
}

export function supplierCodeEmail(purpose: "register" | "reset", code: string): SupplierEmail {
  if (!/^\d{6}$/.test(code)) throw new Error("Invalid supplier verification code");
  const [en, zh] = purpose === "register"
    ? ["Supplier registration code", "供应商注册验证码"]
    : ["Password reset code", "重设密码验证码"];
  const preview = "Valid for 10 minutes. 验证码在 10 分钟内有效。";
  const note = "This code expires in 10 minutes. Do not share it with anyone. If you did not request this code, ignore this email.";
  const noteZh = "验证码在 10 分钟内有效。请勿将验证码透露给他人。如非本人操作，请忽略此邮件。";
  return message(`ASTRAQ | ${en} · ${zh}`, preview,
    [en + " / " + zh, code, note, noteZh].join("\n\n"),
    `<h1 style="font-size:24px;line-height:1.3;margin:0;">${en}</h1>
    <p lang="zh-CN" style="font-size:18px;margin:3px 0 20px;">${zh}</p>
    <div dir="ltr" style="padding:14px 0 14px 6px;text-align:center;background:#eef6fd;color:#075f9e;font:bold 34px/1.3 monospace;letter-spacing:6px;">${code}</div>
    <p style="margin:20px 0 12px;color:#364e66;">${note}</p>
    <p lang="zh-CN" style="margin:0;color:#364e66;">${noteZh}</p>`);
}

type Row = [label: string, value: string | undefined];
type Section = { title: string; rows: Row[]; parameters?: Product["parameters"] };
const { zh, en } = surveyCopy;
const pair = (cn: string, english: string) => cn === english ? cn : cn + " / " + english;
const region = (value: string) => pair(countryLabel(value, "zh"), countryLabel(value, "en"));
const currency = (value: string) => pair(currencyLabel(value, "zh"), currencyLabel(value, "en"));
const submitted = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Australia/Melbourne", dateStyle: "short", timeStyle: "medium",
});

// Only explicitly selected business fields may appear in the procurement email.
function fields<K extends string>(keys: K[], cn: Record<K, string>, english: Record<K, string>, values: Record<K, string>): Row[] {
  return keys.map(key => [pair(cn[key], english[key]), values[key]]);
}

function submissionSections(record: SupplierRecord): Section[] {
  const { company, survey, files } = record;
  const { basic, finance, contacts, products, top } = survey;
  const cn = companyDisplayValues(company, "zh");
  const english = companyDisplayValues(company, "en");
  const companyFields = Object.keys(companyCopy.zh.labels) as (keyof typeof cn)[];
  const englishPaths = english.categories.split("\n");
  const categories = cn.categories.split("\n").map((path, i) => pair(path, englishPaths[i])).join("\n");
  const country = basic.country || company.country;
  const money = currency(finance.currency || company.currency);
  const attachment = (slot: string) => files.find(file => file.slot === slot)?.name;
  const structure = basic.structure === "other" && basic.structureOther ? basic.structureOther :
    basic.structure && pair(zh.structures[basic.structure], en.structures[basic.structure]);
  const sections: Section[] = [
    {
      title: pair(zh.details, en.details),
      rows: companyFields.map(key => [
        pair(companyCopy.zh.labels[key], companyCopy.en.labels[key]), key === "categories" ? categories : pair(cn[key], english[key]),
      ]),
    },
    {
      title: pair(zh.tabs.basic, en.tabs.basic),
      rows: [
        [pair(zh.country, en.country), region(country)],
        ...fields(["structure", "established", "address", "employees", "scope", "facility", "capacity", "inspection"],
          zh.basic, en.basic, { ...basic, structure }),
      ],
    },
    {
      title: pair(zh.tabs.finance, en.tabs.finance),
      rows: [
        [pair(zh.currency, en.currency), money],
        ...fields(["year", "revenue", "previous", "prior", "bank", "holder"], zh.finance, en.finance, finance),
        [pair(zh.finance.lastFour, en.finance.lastFour), finance.lastFour.slice(-4)],
      ],
    },
  ];
  contacts.forEach((contact, i) => sections.push({
    title: pair(zh.item.contacts, en.item.contacts) + " " + (i + 1),
    rows: fields(["role", "name", "phone", "email"], zh.contacts, en.contacts, contact),
  }));
  products.forEach((product, i) => sections.push({
    title: pair(zh.item.products, en.item.products) + " " + (i + 1),
    rows: [
      ...fields(["name", "model", "description"], zh.products, en.products, product),
      [pair(zh.products.photo, en.products.photo), attachment(productFileSlot(product.id, "photo"))],
      [pair(zh.products.sheet, en.products.sheet), attachment(productFileSlot(product.id, "sheet"))],
    ],
    parameters: product.parameters,
  }));
  if (company.type === "parts") top.forEach((row, i) => sections.push({
    title: pair(zh.item.top, en.item.top) + " " + (i + 1),
    rows: [
      ["销售币种 / Sales currency", money],
      ...fields(["name", "customer", "vehicle", "share", "quantity", "sales", "ratio"], zh.top, en.top, row),
    ],
  }));
  for (const slot of documentSlots(company.type)) {
    const doc = survey.documents[slot];
    const jurisdiction = slot === "registration" ? company.country : country;
    sections.push({
      title: pair(certificateLabel(slot, jurisdiction, "zh"), certificateLabel(slot, jurisdiction, "en")),
      rows: [
        [pair(zh.certificateName, en.certificateName), doc.name && choiceValue(doc.name)],
        [pair(zh.documents.number, en.documents.number), slot === "registration" ? company.registration : doc.number],
        [pair(zh.documents.issued, en.documents.issued), doc.issued],
        [pair(zh.documents.expiry, en.documents.expiry), doc.permanent ? pair(zh.documents.permanent, en.documents.permanent) : doc.expiry],
        [pair(zh.documents.file, en.documents.file), attachment(slot)],
      ],
    });
  }
  return sections;
}

const columns = ["name", "value", "unit", "note"] as const;
const table = '<table class="details" width="100%" cellspacing="0" cellpadding="5" style="table-layout:fixed;border-collapse:collapse;color:#122d46;font-size:14px;line-height:1.5;overflow-wrap:anywhere;">';

export function supplierSubmissionEmail(record: SupplierRecord): SupplierEmail {
  const title = "供应商调查表待审核 / Supplier questionnaire submitted";
  const preview = "请登录供应商平台审核资料及附件。Sign in to review the questionnaire and attachments.";
  const action = "登录审核 / Sign in to review";
  const time = submitted.format(new Date(record.submittedAt ?? record.updatedAt));
  const meta = `提交时间 / Submitted  ${time} (Melbourne)  ·  版本 / Revision  ${record.revision}`;
  const text = [title, record.company.company, meta, preview, action + "\n" + portal];
  const html = [
    `<h1 style="font-size:22px;margin:0 0 8px;">${escape(record.company.company)}</h1>
     <p style="margin:0;color:#075f9e;font-weight:bold;">${title}</p>
     <p style="margin:8px 0 16px;font-size:13px;color:#485e74;">${meta}</p>
     <a href="${portal}" style="display:inline-block;padding:10px 20px;border-radius:4px;background:#075f9e;color:#ffffff;text-decoration:none;font-weight:bold;">${action}</a>`,
  ];

  for (const { title, rows, parameters } of submissionSections(record)) {
    text.push("\n" + title);
    html.push(`<h2 style="font-size:16px;margin:24px 0 8px;color:#075f9e;">${escape(title)}</h2>`, table);
    for (const [label, value] of rows) {
      if (!value) continue;
      text.push(label + "    " + value.replace(/\r\n?|\n/g, "\n    "));
      html.push(`<tr><th scope="row" width="38%">${escape(label)}</th><td>${escape(value)}</td></tr>`);
    }
    html.push("</table>");
    if (parameters?.length) {
      const labels = columns.map(key => pair(zh.products.columns[key], en.products.columns[key]));
      text.push(labels.join(" | "));
      html.push(table, "<tr>", ...labels.map(label => `<th scope="col">${escape(label)}</th>`), "</tr>");
      for (const row of parameters) {
        const values = columns.map(key => row[key] || "—");
        text.push(values.join(" | "));
        html.push("<tr>", ...values.map(value => `<td>${escape(value)}</td>`), "</tr>");
      }
      html.push("</table>");
    }
  }
  return message("ASTRAQ | " + title, preview, text.join("\n"), html.join(""));
}
