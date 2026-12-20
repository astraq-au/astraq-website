import { useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft, ArrowRight, Check, CircleAlert, Download, FileText, Image, Plus, Save, Trash2, Upload,
} from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { companyCopy, type SupplierLocale } from "../i18n/supplierCompany";
import { surveyCopy } from "../i18n/supplierSurvey";
import { allowedFileName, fileAccept, fileFormats, MAX_FILE_BYTES } from "../lib/supplierFiles";
import { companyDisplayValues, type CompanyDetails } from "../lib/supplierApplication";
import { categoriesFor, categoryLeaves } from "../lib/supplierCategories";
import { certificateLabel, certificateOptions } from "../lib/supplierCertificates";
import { choiceValue, countriesFor, currenciesFor, OTHER, otherLimits, type SupplierOption } from "../lib/supplierRegions";
import {
  blankRows, changeSurveyCountry, documentSlots, newProduct, productFileSlot, recentFinancialYears, structures,
  surveyIssues, surveyLimits, surveySections,
  type Product, type Survey, type SurveyFile, type SurveySection, type SurveySlot,
} from "../lib/supplierSurvey";
import SupplierParameters from "./SupplierParameters";
import "./SupplierSurvey.css";

type Props = {
  locale: SupplierLocale;
  company: CompanyDetails;
  survey: Survey;
  files: SurveyFile[];
  readOnly: boolean;
  busy: boolean;
  onChange: (data: Survey) => void;
  onSave: (submit: boolean) => Promise<void>;
  onUpload: (slot: string, file: File | null) => Promise<void>;
  onDownload: (slot: string, preview?: boolean) => Promise<void>;
};

type Field = {
  required?: boolean;
  full?: boolean;
  type?: "date" | "tel" | "email" | "textarea" | "decimal" | "numeric";
  max?: number;
  suggestions?: string[];
};

function Star() {
  return <span aria-hidden="true" className="survey-star"> *</span>;
}

type Choice = {
  label: string;
  specify: string;
  options: SupplierOption[];
  value: string;
  onChange: (value: string) => void;
  max: number;
  plain?: "numeric" | "text";
  alternateLabels?: readonly string[];
};

function SurveyChoice({ label, specify, options, value, onChange, max, plain, alternateLabels, locale, busy, readOnly, validation, error }:
  Choice & Pick<Props, "locale" | "busy" | "readOnly"> & {
    validation: { "aria-invalid": boolean; "aria-describedby"?: string };
    error: ReactNode;
  }) {
  // Years, positions and applications are stored as plain text for existing reports.
  const [typing, setTyping] = useState(false);
  const selected = options.find((item, index) => item.value === value || alternateLabels?.[index] === value);
  const custom = plain ? typing || (!!value && !selected) : value.startsWith(OTHER);
  const text = plain ? value : value.slice(OTHER.length);
  return <div className="survey-field">
    <label>
      <span>{label}{!readOnly && <Star />}</span>
      {readOnly ? <span className="survey-value">{selected?.label || (custom && text) || "—"}</span> :
        <select required value={custom ? OTHER : selected?.value ?? value} disabled={busy} {...(custom ? {} : validation)}
          onChange={event => {
            const choice = event.target.value;
            setTyping(choice === OTHER);
            onChange(plain && choice === OTHER ? "" : choice);
          }}>
          <option value="" disabled>{surveyCopy[locale].choose}</option>
          {options.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          <option value={OTHER}>{companyCopy[locale].other}</option>
        </select>}
    </label>
    {!readOnly && custom && <label>
      <span>{specify}<Star /></span>
      <input type="text" required inputMode={plain} maxLength={max} disabled={busy} {...validation} value={text}
        onChange={event => onChange((plain ? "" : OTHER) + event.target.value.trimStart())} />
    </label>}
    {error}
  </div>;
}

function CompanySummary({ company, locale, readOnly }: Pick<Props, "company" | "locale" | "readOnly">) {
  const copy = companyCopy[locale];
  const values = companyDisplayValues(company, locale);
  return (
    <details className="survey-registration" open={readOnly}>
      <summary>{surveyCopy[locale].details} · {company.company}</summary>
      <dl>
        {(Object.keys(copy.labels) as (keyof CompanyDetails)[]).map(key => values[key] && (
          <div key={key}><dt>{copy.labels[key]}</dt><dd>{values[key]}</dd></div>
        ))}
      </dl>
    </details>
  );
}

export default function SupplierSurvey({ company, locale, survey, files, readOnly, busy, onChange, onSave, onUpload, onDownload }: Props) {
  const copy = surveyCopy[locale];
  const parts = company.type === "parts";
  const country = survey.basic.country ?? company.country;
  const currency = survey.finance.currency ?? company.currency;
  const moneyLabel = choiceValue(currency);
  const sections = surveySections(company.type, survey.products.length > 0);
  const [active, setActive] = useState<SurveySection>("basic");
  const [checked, setChecked] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [badFile, setBadFile] = useState<string | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const prefix = useId();
  const issues = surveyIssues(survey, company, files);
  const incomplete = sections.filter(section =>
    Object.keys(issues).some(key => key === section || key.startsWith(section + "."))
  );
  const index = sections.indexOf(active);

  function showSection(section: SurveySection, focusError = false) {
    setActive(section);
    requestAnimationFrame(() => {
      const panel = sectionRef.current;
      const target = focusError && panel?.querySelector<HTMLElement>('[aria-invalid="true"]');
      (target || panel)?.focus();
      if (!target) panel?.scrollIntoView({ block: "start" });
    });
  }

  function addProduct() {
    onChange({ ...survey, products: [...survey.products, newProduct(survey.products)] });
    if (active !== "products") showSection("products");
  }

  function start() {
    const contacts = survey.contacts.map((row, i) => i === 0 && !row.name && !row.email && !row.phone
      ? { ...row, name: company.name, phone: company.phone, email: company.email }
      : row);
    onChange({ ...survey, acknowledged: true, contacts });
    showSection("basic");
  }

  function submit() {
    setChecked(true);
    if (incomplete.length) showSection(incomplete[0], true);
    else setConfirmation("submit");
  }

  function confirm() {
    setConfirmation(null);
    if (confirmation === "submit") void onSave(true);
    else if (confirmation) void onUpload(confirmation, null);
  }

  if (!survey.acknowledged && !readOnly) {
    return (
      <section className="supplier-survey survey-intro">
        <h2><FileText size={22} aria-hidden="true" />{copy.title}</h2>
        <h3>{copy.before}</h3>
        <ul><li>{copy.prepare[0]}</li><li>{copy.prepare[parts ? 1 : 2]}</li></ul>
        <p>{copy.how}</p>
        <button type="button" className="survey-button primary" disabled={busy} onClick={start}>
          {copy.start}<ArrowRight size={17} aria-hidden="true" />
        </button>
      </section>
    );
  }

  function validation(path: string) {
    const issue = checked && issues[path];
    return {
      "aria-invalid": !!issue,
      "aria-describedby": issue ? prefix + path : undefined,
    };
  }

  function error(path: string) {
    return checked && issues[path] && (
      <small className="survey-error" id={prefix + path}>{copy.errors[issues[path]]}</small>
    );
  }

  function choice(path: string, props: Choice) {
    return <SurveyChoice key={path} {...props} locale={locale} busy={busy} readOnly={readOnly}
      validation={validation(path)} error={error(path)} />;
  }

  function field(path: string, label: string, value: string, update: (value: string) => void, options: Field = {}) {
    const { type, max, suggestions, full, required } = options;
    const props = {
      ...validation(path),
      value, required, maxLength: max ?? 160, disabled: busy,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(event.target.value),
    };
    const list = suggestions?.length ? prefix + "-list-" + path : undefined;
    return (
      <div className={full ? "survey-field full" : "survey-field"}>
        <label>
          <span>{label}{required && !readOnly && <Star />}</span>
          {readOnly ? <span className="survey-value">{value || "—"}</span>
            : type === "textarea" ? <textarea rows={3} {...props} />
            : type === "numeric" || type === "decimal" ? <input inputMode={type} {...props} />
            : <input type={type ?? "text"} list={list} {...props} />}
        </label>
        {list && !readOnly && <datalist id={list}>{suggestions?.map((name, i) => <option value={name} key={i} />)}</datalist>}
        {error(path)}
      </div>
    );
  }

  function basicInfo() {
    const data = survey.basic;
    const update = (changes: Partial<Survey["basic"]>) => onChange({ ...survey, basic: { ...data, ...changes } });
    const input = (key: keyof typeof copy.basic, options: Field) =>
      field("basic." + key, copy.basic[key], data[key], value => update({ [key]: value }), options);
    return (
      <>
        <CompanySummary locale={locale} company={company} readOnly={readOnly} />
        <div className="survey-grid">
          {choice(data.structure === "other" ? "basic.structureOther" : "basic.structure", {
            label: copy.basic.structure, specify: copy.specify.structure, max: otherLimits.structure,
            options: structures.filter(id => id !== "other").map(value => ({ value, label: copy.structures[value] })),
            value: data.structure === "other" ? OTHER + (data.structureOther ?? "") : data.structure,
            onChange: value => update(value.startsWith(OTHER) ?
              { structure: "other", structureOther: value.slice(OTHER.length) } :
              { structure: value as typeof data.structure, structureOther: undefined }),
          })}
          {input("established", { type: "date", required: true })}
          {choice("basic.country", {
            label: copy.country, specify: companyCopy[locale].specify.country, max: otherLimits.country,
            options: countriesFor(locale), value: country, onChange: value => onChange(changeSurveyCountry(survey, value)),
          })}
          {input("address", { required: true, max: 500 })}
          {input("employees", { required: true, type: "numeric", max: 10, full: true })}
          {input("scope", { type: "textarea", required: true, full: true, max: 1000 })}
          {parts && <>
            {input("facility", { full: true, max: 500 })}
            {input("capacity", { max: 500 })}
            {input("inspection", { max: 500 })}
          </>}
        </div>
        {!parts && !readOnly && !survey.products.length && <button type="button"
          className="survey-button add" disabled={busy} onClick={addProduct}>
          <Plus size={16} aria-hidden="true" />{copy.products.optional}
        </button>}
      </>
    );
  }

  function financialInfo() {
    const data = survey.finance;
    const input = (key: keyof typeof copy.finance, options: Field, money = false) =>
      field("finance." + key, copy.finance[key] + (money && moneyLabel ? " (" + moneyLabel + ")" : ""), data[key], value => {
        if (key !== "lastFour" || /^\d{0,4}$/.test(value)) onChange({ ...survey, finance: { ...data, [key]: value } });
      }, options);
    return (
      <>
        <p>{copy.money}</p>
        <div className="survey-grid">
          {choice("finance.year", {
            label: copy.finance.year, specify: copy.specify.year, plain: "numeric", max: 4,
            options: recentFinancialYears().map(value => ({ value, label: value })), value: data.year,
            onChange: year => onChange({ ...survey, finance: { ...data, year } }),
          })}
          {choice("finance.currency", {
            label: copy.currency, specify: companyCopy[locale].specify.currency, max: otherLimits.currency,
            options: currenciesFor(locale), value: currency,
            onChange: value => onChange({ ...survey, finance: { ...data, currency: value } }),
          })}
          {input("revenue", { type: "decimal", required: true, max: 20, full: true }, true)}
          {input("previous", { type: "decimal", max: 20 }, true)}
          {input("prior", { type: "decimal", max: 20 }, true)}
        </div>
        <h3>{copy.bankHeading}</h3>
        <p>{copy.bankPrivacy}</p>
        <div className="survey-grid">
          {input("bank", { full: true })}
          {input("holder", { max: 254 })}
          {input("lastFour", { type: "numeric", max: 4 })}
        </div>
      </>
    );
  }

  function records<K extends keyof typeof blankRows>(key: K,
    render: (input: (fieldName: keyof typeof blankRows[K] & string, options?: Field) => ReactNode) => ReactNode) {
    const rows = survey[key];
    const limit = surveyLimits[key];
    return (
      <>
        <p>{copy.info[key]}</p>
        {rows.map((row, i) => (
          <section className="survey-block" key={i}>
            <div className="survey-row">
              <h3>{copy.item[key]} {i + 1}</h3>
              {!readOnly && rows.length > 1 &&
                <button type="button" disabled={busy} className="survey-link" aria-label={[copy.remove, copy.item[key], i + 1].join(" ")}
                  onClick={() => onChange({ ...survey, [key]: rows.filter((_, j) => j !== i) })}>
                  <Trash2 size={15} aria-hidden="true" />{copy.remove}
                </button>}
            </div>
            <div className="survey-grid">
              {render((name, options = {}) => {
                const labels: Record<string, string> = copy[key];
                const values: Record<string, string> = row;
                const label = name === "sales" && moneyLabel ? labels[name] + " (" + moneyLabel + ")" : labels[name];
                const path = [key, i, name].join(".");
                const update = (value: string) => {
                  onChange({ ...survey, [key]: rows.map((r, j) => i === j ? { ...r, [name]: value } : r) });
                };
                if (name === "role" || name === "vehicle") {
                  const choices = name === "role" ? "roles" : "applications";
                  return choice(path, {
                    label, specify: name === "role" ? copy.specifyRole : copy.specifyApplication,
                    options: copy[choices].map(value => ({ value, label: value })), plain: "text", max: options.max ?? 160,
                    alternateLabels: surveyCopy[locale === "zh" ? "en" : "zh"][choices],
                    value: values[name], onChange: update,
                  });
                }
                return field(path, label, values[name], update, { required: true, ...options });
              })}
            </div>
          </section>
        ))}
        {!readOnly && rows.length < limit &&
          <button type="button" disabled={busy} className="survey-button add" {...validation(key)}
            onClick={() => onChange({ ...survey, [key]: [...rows, { ...blankRows[key] }] })}>
            <Plus size={17} aria-hidden="true" />{copy.add[key]} ({rows.length}/{limit})
          </button>}
        {error(key)}
      </>
    );
  }

  function attachment(slot: SurveySlot) {
    const data = survey.documents[slot];
    const path = "documents." + slot + ".";
    const update = (changes: Partial<typeof data>) => onChange({
      ...survey, documents: { ...survey.documents, [slot]: { ...data, ...changes } },
    });
    const fileLabel = certificateLabel(slot, slot === "registration" ? company.country : country, locale);
    return (
      <section key={slot} className="survey-block">
        <h3>{fileLabel}</h3>
        <div className="survey-grid">
          {slot !== "registration" && choice(path + "name", {
            label: copy.certificateName, specify: copy.specify.certificate, max: otherLimits.certificate,
            options: certificateOptions(slot, country).map(value => ({ value, label: value })),
            value: data.name ?? "", onChange: name => update({ name }),
          })}
          {slot === "registration" ?
            <div className="survey-field"><span>{copy.documents.number}</span><span className="survey-value">{company.registration}</span></div> :
            field(path + "number", copy.documents.number, data.number, number => update({ number }), { required: true })}
          {field(path + "issued", copy.documents.issued, data.issued, issued => update({ issued }), { type: "date" })}
          {!data.permanent && field(path + "expiry", copy.documents.expiry, data.expiry, expiry => update({ expiry }),
            { type: "date", required: true })}
          {!readOnly ?
            <label className="survey-permanent">
              <input type="checkbox" disabled={busy} checked={data.permanent} onChange={e =>
                update({ permanent: e.target.checked, expiry: "" })} />{copy.documents.permanent}
            </label> :
            data.permanent && <div className="survey-field"><span>{copy.documents.expiry}</span>
              <span className="survey-value">{copy.documents.permanent}</span></div>}
        </div>
        {fileControls(slot, fileLabel, path + "file")}
      </section>
    );
  }

  function fileControls(slot: string, fileLabel: string, path: string, kind: "photo" | "sheet" | "certificate" = "certificate") {
    const file = files.find(item => item.slot === slot);
    const photo = kind === "photo";
    const required = kind !== "sheet" && !file;
    const accept = fileAccept(kind);
    const invalid = photo ? copy.products.photoError : kind === "sheet" ? copy.products.sheetError : copy.invalidFile;
    return <>
        <div className="survey-attachment">
          {file && photo && <button type="button" disabled={busy} className="survey-link"
            onClick={() => void onDownload(slot, true)}>
            <Image size={17} aria-hidden="true" />{copy.products.view}
          </button>}
          {file && (
            <button type="button" className="survey-link download" disabled={busy} onClick={() => void onDownload(slot)}
              aria-label={copy.download + " " + file.name}>
              <Download size={17} aria-hidden="true" />{file.name}
              <span>({Math.ceil(file.size / 1024)} KB)</span>
            </button>
          )}
          {!file && readOnly && <p>{copy.missingFile}</p>}
          {!readOnly && (
            <>
              <label className="survey-button attach">
                <Upload size={16} aria-hidden="true" />{file ? copy.replace : copy.upload}{required && <Star />}
                <input type="file" disabled={busy} accept={accept} required={required}
                  aria-label={(file ? copy.replace : copy.upload) + " " + fileLabel} {...validation(path)}
                  onChange={e => {
                    const selected = e.target.files?.[0];
                    e.target.value = "";
                    if (!selected) return;
                    if (!allowedFileName(kind, selected.name) || !selected.size || selected.size > MAX_FILE_BYTES) {
                      setBadFile(slot);
                      return;
                    }
                    setBadFile(null);
                    void onUpload(slot, selected);
                  }} />
              </label>
              {file && <button type="button" disabled={busy} className="survey-link" aria-label={copy.remove + " " + fileLabel}
                onClick={() => setConfirmation(slot)}><Trash2 size={16} aria-hidden="true" />{copy.remove}</button>}
            </>
          )}
        </div>
        {badFile === slot ? <small role="alert" className="survey-error">{invalid}</small> : error(path)}
    </>;
  }

  function productDetails() {
    const rows = survey.products;
    const suggestions = categoryLeaves(categoriesFor(company.type, company.models))
      .filter(leaf => company.categories.includes(leaf.id)).map(leaf => leaf[locale]);
    const labels = copy.products;
    return <>
      {!readOnly && <p>{copy.info.products}</p>}
      {rows.map((row, i) => {
        const path = "products." + i + ".";
        const update = (changes: Partial<Product>) => onChange({
          ...survey, products: rows.map(item => item.id === row.id ? { ...item, ...changes } : item),
        });
        const photo = productFileSlot(row.id, "photo");
        const sheet = productFileSlot(row.id, "sheet");
        const attached = files.some(file => file.slot === photo || file.slot === sheet);
        const canRemove = !readOnly && (rows.length > 1 || !parts);
        return <section className="survey-block survey-product" key={row.id}>
          <div className="survey-row">
            <h3>{copy.item.products} {i + 1}</h3>
            {canRemove && <button type="button" disabled={busy || attached} className="survey-link"
              aria-label={[copy.remove, copy.item.products, i + 1].join(" ")}
              onClick={() => {
                const products = rows.filter(item => item.id !== row.id);
                onChange({ ...survey, products });
                if (!products.length) showSection("basic");
              }}>
              <Trash2 size={15} aria-hidden="true" />{copy.remove}
            </button>}
          </div>
          <div className="survey-grid">
            {field(path + "name", labels.name, row.name, name => update({ name }), { required: true, suggestions })}
            {field(path + "model", labels.model, row.model, model => update({ model }))}
            {field(path + "description", labels.description, row.description, description => update({ description }),
              { type: "textarea", max: 1000, required: true, full: true })}
          </div>
          <div className="product-files">
            <section>
              <h4>{labels.photo}</h4>
              {!readOnly && <small>{fileFormats("photo")} · ≤ 10 MB</small>}
              {fileControls(photo, labels.photo, path + "photo", "photo")}
            </section>
            <section>
              <h4>{labels.sheet}</h4>
              {!readOnly && <small>{fileFormats("sheet")} · ≤ 10 MB</small>}
              {fileControls(sheet, labels.sheet, path + "sheet", "sheet")}
            </section>
          </div>
          {canRemove && attached && <small className="product-file-note">{labels.removeFiles}</small>}
          <SupplierParameters locale={locale} rows={row.parameters} busy={busy} readOnly={readOnly}
            checked={checked} onChange={parameters => update({ parameters })} />
        </section>;
      })}
      {!readOnly && rows.length < surveyLimits.products &&
        <button type="button" disabled={busy} className="survey-button add" {...validation("products")} onClick={addProduct}>
          <Plus size={17} aria-hidden="true" />{copy.add.products} ({rows.length}/{surveyLimits.products})
        </button>}
      {error("products")}
    </>;
  }

  function sectionBody() {
    switch (active) {
      case "basic": return basicInfo();
      case "finance": return financialInfo();
      case "contacts": return records("contacts", input => <>
        {input("role", { max: 80 })}
        {input("name", { max: 254 })}
        {input("phone", { type: "tel", max: 32 })}
        {input("email", { type: "email", max: 254 })}
      </>);
      case "products": return productDetails();
      case "top": return records("top", input => <>
        {input("name", { suggestions: survey.products.map(row => row.name).filter(Boolean) })}
        {input("vehicle")}
        {input("customer", { required: false })}
        {input("share", { type: "decimal", max: 10, required: false })}
        {input("quantity", { type: "numeric", max: 15 })}
        {input("sales", { type: "decimal", max: 20 })}
        {input("ratio", { type: "decimal", max: 10 })}
      </>);
      case "documents": return <>
        <p>{copy.info.documents}</p>
        {parts && !readOnly && <p>{copy.certificateGuide}</p>}
        {documentSlots(company.type).map(attachment)}
      </>;
    }
  }

  return (
    <section className="supplier-survey survey-layout" aria-label={copy.title}>
      <nav aria-label={copy.title}>
        <h2>{copy.title}</h2>
        <div>
          {sections.map((section, i) => {
            const pending = incomplete.includes(section);
            return (
              <button key={section} type="button" disabled={busy} aria-current={active === section ? "step" : undefined}
                data-error={checked && pending} onClick={() => showSection(section)}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {copy.tabs[section]}
                {!readOnly && (!pending ? <Check size={17} aria-label={copy.complete} /> :
                  checked && <CircleAlert size={17} aria-label={copy.fix} />)}
              </button>
            );
          })}
        </div>
      </nav>
      <div className="survey-panel" ref={sectionRef} tabIndex={-1} aria-busy={busy} aria-label={copy.tabs[active]}>
        <div className="survey-row">
          <h2>{copy.tabs[active]}</h2>
          {!readOnly && <small><Star /> {copy.required}</small>}
        </div>
        {checked && incomplete.length > 0 && <p role="alert" className="survey-error">{copy.incomplete}</p>}
        {sectionBody()}
        <div className="survey-actions">
          {!readOnly && <button type="button" className="survey-button draft" disabled={busy} onClick={() => void onSave(false)}>
            <Save size={16} aria-hidden="true" />{copy.save}
          </button>}
          {index > 0 && <button type="button" className="survey-button" disabled={busy}
            onClick={() => showSection(sections[index - 1])}><ArrowLeft size={16} aria-hidden="true" />{copy.previous}</button>}
          {index < sections.length - 1 ?
            <button type="button" className="survey-button primary" disabled={busy}
              onClick={() => showSection(sections[index + 1])}>{copy.next}<ArrowRight size={16} aria-hidden="true" /></button> :
            !readOnly && <button type="button" className="survey-button primary" disabled={busy} onClick={submit}>{copy.submit}</button>}
        </div>
      </div>
      {confirmation && <Dialog open onOpenChange={open => { if (!open) setConfirmation(null); }}>
        <DialogContent className="survey-confirmation" showCloseButton={false}>
          <DialogTitle>{confirmation === "submit" ? copy.confirmation : copy.deleteFile}</DialogTitle>
          <DialogDescription>{confirmation === "submit" ? copy.warning : copy.deleteWarning}</DialogDescription>
          <div className="survey-actions">
            <DialogClose className="survey-button">{copy.cancel}</DialogClose>
            <button type="button" className="survey-button primary" disabled={busy} onClick={confirm}>
              {confirmation === "submit" ? copy.confirm : copy.remove}
            </button>
          </div>
        </DialogContent>
      </Dialog>}
    </section>
  );
}
