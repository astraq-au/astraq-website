import { useRef, useState, type FormEvent, type RefObject } from "react";
import { ArrowLeft, ArrowRight, Building2, ChevronDown, LockKeyhole, Truck, UserRound, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import SupplierCategoryPicker from "./SupplierCategoryPicker";
import { SupplierAuthFields, useSupplierCredentials } from "./SupplierAuth";
import { companyCopy, type SupplierLocale } from "../i18n/supplierCompany";
import { supplierCopy } from "../i18n/supplier";
import { supplierAuthCopy } from "../i18n/supplierAuth";
import { noticeVersion } from "../i18n/supplierNotice";
import { supplierAccessPath } from "../lib/aboutNavigation";
import { supplierRequest, supplierError, WORKSPACE_PATH } from "../lib/supplierClient";
import { categoriesFor, type SupplierType } from "../lib/supplierCategories";
import { changeSupplyScope, companyDisplayValues, companyErrors, type CompanyDetails } from "../lib/supplierApplication";
import { countriesFor, currenciesFor, OTHER, otherLimits, type SupplierOption } from "../lib/supplierRegions";

type Field = keyof CompanyDetails;
type Props = {
  locale: SupplierLocale;
  local: boolean;
  heading: RefObject<HTMLHeadingElement | null>;
  initial: CompanyDetails;
  onBack: (details: CompanyDetails) => void;
};

const trucks = ["AT01D", "AT01E"] as const;

function Required() {
  return <span className="company-required" aria-hidden="true">*</span>;
}

export default function SupplierCompanyForm({ locale, local, heading, initial, onBack }: Props) {
  const copy = companyCopy[locale];
  const actions = supplierCopy[locale];
  const [details, setDetails] = useState(initial);
  const account = useSupplierCredentials("register", locale, details.email);
  const authCopy = supplierAuthCopy[locale];
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<unknown>();
  const [checked, setChecked] = useState(false);
  const [adjusted, setAdjusted] = useState(false);
  const [preview, setPreview] = useState(false);
  const previewButton = useRef<HTMLButtonElement>(null);
  const errors = checked ? companyErrors(details, locale) : {};
  const { country, type, models, categories } = details;
  const parts = type === "parts";
  const groups = categoriesFor(type, models);
  const countries = countriesFor(locale);
  const currencies = currenciesFor(locale);
  const [registration, numberHint] = country === "AU" || country === "CN"
    ? copy.registration[country] : [copy.labels.registration, ""];
  const labels = { ...copy.labels, registration };

  function updateScope(nextType: SupplierType, nextModels: CompanyDetails["models"]) {
    const next = changeSupplyScope(details, nextType, nextModels);
    setAdjusted(next.categories.length < categories.length);
    setDetails(next);
  }

  function validate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || account.sending) return;
    const form = event.currentTarget;
    setChecked(true);
    if (Object.keys(companyErrors(details, locale)).length || !account.valid) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]:not(:disabled)')?.focus());
      return;
    }
    setProblem(undefined);
    setPreview(true);
  }

  async function register() {
    if (busy) return;
    setBusy(true);
    setProblem(undefined);
    try {
      await supplierRequest("register", {
        company: { ...details, email: details.email.trim() },
        code: account.code,
        password: account.password,
        agreed: true,
        noticeVersion,
        locale,
      });
      window.location.assign(WORKSPACE_PATH);
    } catch (error) {
      setProblem(error);
      setBusy(false);
    }
  }

  function error(key: Field) {
    return errors[key] && <span id={"error-" + key} className="company-error">{errors[key]}</span>;
  }

  function fieldLabel(key: Field) {
    return <label htmlFor={"supplier-" + key}>{labels[key]}<Required /></label>;
  }

  function input(key: "company" | "registration" | "name" | "phone", hint: string, autoComplete: string) {
    return (
      <div className="company-field">
        {fieldLabel(key)}
        <input className="company-control" id={"supplier-" + key} name={key} placeholder={hint}
          type={key === "phone" ? "tel" : "text"}
          inputMode={key === "registration" && country === "AU" ? "numeric" : undefined}
          autoComplete={autoComplete} required maxLength={key === "phone" ? 32 : key === "registration" ? 64 : 254}
          value={details[key]} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? "error-" + key : undefined}
          onChange={e => setDetails({ ...details, [key]: e.target.value.trimStart() })} />
        {error(key)}
      </div>
    );
  }

  function select(key: "country" | "currency" | "type", options: SupplierOption[]) {
    const custom = key !== "type" && details[key].startsWith(OTHER);
    return (
      <div className="company-field">
        {fieldLabel(key)}
        <div className="company-select">
          <select className="company-control" name={key} id={"supplier-" + key} required
            value={custom ? OTHER : details[key]} onChange={event => {
              const value = event.target.value;
              if (key === "type") updateScope(value as SupplierType, models);
              else if (key === "country") setDetails({ ...details, country: value, registration: "" });
              else setDetails({ ...details, currency: value });
            }}>
            {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            {key !== "type" && <option value={OTHER}>{copy.other}</option>}
          </select>
          <ChevronDown size={17} aria-hidden="true" />
        </div>
        {custom && <>
          <label htmlFor={"supplier-custom-" + key} className="company-custom-label">{copy.specify[key]}<Required /></label>
          <input className="company-control" required id={"supplier-custom-" + key}
            maxLength={otherLimits[key]} value={details[key].slice(OTHER.length)}
            aria-invalid={!!errors[key]} aria-describedby={errors[key] ? "error-" + key : undefined}
            onChange={event => setDetails({ ...details, [key]: OTHER + event.target.value.trimStart() })} />
          {error(key)}
        </>}
      </div>
    );
  }

  const review = preview ? companyDisplayValues(details, locale) : null;

  return (
    <form className="application-card application-company" method="post" noValidate onSubmit={validate}>
      <section>
        <div className="company-heading">
          <h2 ref={heading} tabIndex={-1}><Building2 aria-hidden="true" />{copy.business}</h2>
          <span><Required /> {copy.required}</span>
        </div>
        <div className="company-grid company-business">
          {select("country", countries)}
          {select("currency", currencies)}
          {select("type", Object.entries(copy.types).map(([value, label]) => ({ value, label })))}
        </div>
        <div className="company-grid">
          {input("company", copy.companyHint, "organization")}
          {input("registration", numberHint, "off")}
        </div>
      </section>

      <section>
        <h2><Truck aria-hidden="true" />{copy.scope}</h2>
        <div className="company-grid">
          <fieldset className="company-models">
            <legend>{labels.models}{parts && <Required />}<span>{parts ? copy.multiple : copy.optional}</span></legend>
            <div className="company-options">
              {trucks.map(model => (
                <label key={model}>
                  <input type="checkbox" name="models" value={model} checked={models.includes(model)}
                    aria-invalid={!!errors.models} aria-describedby={errors.models ? "error-models" : undefined}
                    onChange={e => updateScope(type, e.target.checked ? [...models, model] : models.filter(id => id !== model))} />
                  {copy.models[model]}
                </label>
              ))}
            </div>
            {error("models")}
          </fieldset>
          <div className="company-field">
            {fieldLabel("categories")}
            <SupplierCategoryPicker key={[type, ...models].join("-")} locale={locale} groups={groups} value={categories}
              disabled={parts && models.length === 0} invalid={!!errors.categories}
              onChange={ids => { setDetails({ ...details, categories: ids }); setAdjusted(false); }} />
            {error("categories")}
            {adjusted && <span className="company-change" role="status">{copy.adjusted}</span>}
          </div>
        </div>
        <div className="company-field">
          <label htmlFor="supplier-products">{labels.products}<span>{copy.optional}</span></label>
          <textarea className="company-control" name="products" id="supplier-products" rows={1} maxLength={1000}
            placeholder={copy.productsHint} value={details.products}
            onChange={e => setDetails({ ...details, products: e.target.value })} />
        </div>
      </section>

      <section>
        <h2><UserRound aria-hidden="true" />{copy.contact}</h2>
        <div className="company-grid">
          {input("name", "", "name")}
          {input("phone", copy.phoneHint, "tel")}
        </div>
      </section>
      <section>
        <div className="company-heading sa-heading">
          <h2><LockKeyhole aria-hidden="true" />{authCopy.account}</h2>
          <a href={supplierAccessPath("supplier")}>{authCopy.loginLink}</a>
        </div>
        <SupplierAuthFields account={account} checked={checked} busy={busy} local={local}
          onEmail={email => setDetails({ ...details, email })} />
      </section>
      <footer>
        <p>{actions.notice}</p>
        <div className="application-actions">
          <button type="button" className="supplier-button" disabled={busy || account.sending} onClick={() => onBack(details)}>
            <ArrowLeft size={17} aria-hidden="true" />{actions.previous}
          </button>
          <button ref={previewButton} type="submit" className="supplier-button" disabled={busy || account.sending}>
            {actions.preview}<ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </footer>
      <Dialog open={preview} onOpenChange={open => { if (!busy) setPreview(open); }}>
        <DialogContent className="supplier-dialog application-preview" showCloseButton={false}
          onCloseAutoFocus={event => { event.preventDefault(); previewButton.current?.focus(); }}>
          <DialogTitle>{actions.review}</DialogTitle>
          <DialogClose disabled={busy} aria-label={copy.close} className="supplier-close"><X size={20} /></DialogClose>
          <DialogDescription>{actions.notice}</DialogDescription>
          <dl className="supplier-review" aria-label={actions.review} tabIndex={0}>
            {review && (Object.keys(labels) as Field[]).map(key => review[key]?.trim() && (
              <div key={key}><dt>{labels[key]}</dt><dd>{review[key]?.trim()}</dd></div>
            ))}
          </dl>
          {problem ? <p role="alert" className="sa-error">{supplierError(problem, locale)}</p> : null}
          <div className="application-actions sa-confirm">
            <DialogClose disabled={busy} className="supplier-button">{actions.edit}</DialogClose>
            <button type="button" disabled={busy} onClick={register} className="supplier-button">
              {busy ? authCopy.busy : authCopy.register}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </form>
  );
}
