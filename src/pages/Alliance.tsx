import { useEffect, useRef, useState, type FormEvent, type ComponentProps } from "react";
import { ArrowRight, Check, CheckCircle2, ChevronDown, FileText, LoaderCircle, Plus, Upload as UploadIcon, X } from "lucide-react";
import Footer from "../components/Footer";
import { useLanguage } from "../i18n/LanguageContext";
import { allianceCopy, evidenceGuide } from "../i18n/alliance";
import {
  ALLIANCE_EMAIL, BUSINESS_NUMBER_MAX_LENGTH, BUSINESS_NUMBER_PATTERN,
  RESEND_SECONDS, documentSlots, fileSlots, photoSlots, MAX_TOTAL_BYTES, states, type AllianceError, type FileSlot,
} from "../lib/alliance";
import { fileAccept, postAlliance, prepareFile, trialMode, type TrialPreview } from "../lib/allianceClient";
import { TrialNotice } from "./AllianceTrial";
import { extension } from "../lib/allianceFiles";
import { documentLabels, PRIVACY_PATH } from "../lib/siteDocuments";
import "./Alliance.css";

type Copy = typeof allianceCopy.en;

function Field({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="partner-field">
      <input required placeholder=" " pattern=".*\S.*" {...props} />
      <span>{label}{props.required !== false && <em aria-hidden="true">&nbsp;*</em>}</span>
    </label>
  );
}

function Choice({ name, label, options, update }: {
  name: string;
  label: string;
  options: Record<string, string>;
  update?: (value: string) => void;
}) {
  return (
    <label className="partner-field partner-choice">
      <select name={name} required defaultValue="" onChange={event => update?.(event.target.value)}>
        <option value="" disabled>{label}</option>
        {Object.entries(options).map(([value, title]) => <option key={value} value={value}>{title}</option>)}
      </select>
      <span>{label}<em aria-hidden="true">&nbsp;*</em></span>
      <ChevronDown size={16} aria-hidden="true" />
    </label>
  );
}

type UploadValue = File | "file" | "fileSize" | "busy" | undefined;

function Upload({ slot, copy, guide, required, value, onChange, description }: {
  slot: FileSlot;
  copy: Copy;
  guide: typeof evidenceGuide.en;
  description?: string;
  required: boolean;
  value: UploadValue;
  onChange: (value: UploadValue) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const label = copy.files[slot];
  const file = value instanceof File ? value : null;
  const ext = file && extension(file.name);
  const failed = value === "file" || value === "fileSize";

  useEffect(() => {
    if (!file || ext !== "jpg") {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, ext]);

  async function choose(selected?: File) {
    if (!selected) return onChange(undefined);
    onChange("busy");
    try {
      const prepared = await prepareFile(selected);
      if (input.current) onChange(prepared);
    } catch (problem) {
      if (!input.current) return;
      input.current.value = "";
      onChange(problem instanceof Error && problem.message === "fileSize" ? "fileSize" : "file");
    }
  }

  return (
    <div className={description ? "partner-upload partner-record" : "partner-upload"}>
      <label>
        <span className="partner-upload-copy">
          {label}{required && <em aria-hidden="true">&nbsp;*</em>}
        </span>
        {description && <span className="partner-upload-help" id={"guide-" + slot}>{description}</span>}
        <span className="partner-photo" aria-busy={value === "busy"}>
          {value === "busy" ? <LoaderCircle size={19} className="animate-spin" /> :
            file && ext !== "jpg" ? (
              <span className="partner-document" aria-hidden="true">
                <FileText size={18} />
                <strong>{ext?.toUpperCase()}</strong>
                <span dir="auto">{file.name}</span>
              </span>
            ) : file && preview ? <img src={preview} alt="" /> :
              description ? <span className="partner-choose"><UploadIcon size={16} />{guide.upload}</span> :
              <Plus size={20} strokeWidth={1.5} />}
          <input
            type="file" data-slot={slot} ref={input} required={required} aria-label={label}
            aria-invalid={failed} aria-describedby={[
              "upload-hint", description ? "guide-" + slot : "photo-hint", failed && "upload-error-" + slot,
            ].filter(Boolean).join(" ")}
            accept={fileAccept} disabled={value === "busy"} title={file?.name ?? label}
            onChange={event => choose(event.target.files?.[0])}
          />
        </span>
      </label>
      {(file || failed) && (
        <button type="button" onClick={() => {
          if (input.current) input.current.value = "";
          onChange(undefined);
        }} aria-label={copy.remove + " " + label}>
          <X size={15} />
        </button>
      )}
    </div>
  );
}

function PartnerForm() {
  const { language } = useLanguage();
  const copy = allianceCopy[language];
  const [uploads, setUploads] = useState<Partial<Record<FileSlot, UploadValue>>>({});
  const total = Object.values(uploads).reduce((sum, value) => sum + (value instanceof File ? value.size : 0), 0);
  const uploadBlocked = total > MAX_TOTAL_BYTES || Object.values(uploads).some(value => typeof value === "string");
  const [needsLicence, setNeedsLicence] = useState(false);
  const [servicesEVs, setServicesEVs] = useState(false);
  const [busy, setBusy] = useState<"code" | "apply" | null>(null);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<AllianceError | null>(null);
  const [sent, setSent] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [complete, setComplete] = useState(false);
  const [preview, setPreview] = useState<TrialPreview>();
  const zh = language === "zh";
  const guide = evidenceGuide[zh ? "zh" : "en"];
  const email = useRef<HTMLInputElement>(null);
  const code = useRef<HTMLInputElement>(null);
  const success = useRef<HTMLDivElement>(null);
  const yesNo = { yes: copy.yes, no: copy.no };
  const regions = Object.fromEntries(Object.entries(states).map(([value, names]) => [
    value, names[language === "zh" ? 1 : 0] + " · " + value,
  ]));

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    if (complete) success.current?.focus();
  }, [complete]);

  async function sendCode() {
    if (busy || seconds || !email.current?.reportValidity()) return;
    setBusy("code");
    setError(null);
    const result = await postAlliance({ action: "code", email: email.current.value.trim() }, undefined, setPreview);
    setBusy(null);
    setError(result);
    if (result) return;
    setSeconds(RESEND_SECONDS);
    setSent(true);
    if (code.current) {
      code.current.value = "";
      code.current.focus();
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (busy || uploadBlocked) return;
    const fields = new FormData(form);
    fields.set("action", "apply");
    fields.set("language", language);
    for (const slot of fileSlots) {
      const file = uploads[slot];
      if (file instanceof File) fields.set(slot, file, slot + "." + extension(file.name));
    }
    setBusy("apply");
    setError(null);
    const result = await postAlliance(fields, (completed, count) => {
      setProgress(completed < count ? (completed + 1) + "/" + count : "");
    }, setPreview);
    setProgress("");
    setBusy(null);
    setError(result);
    if (result) {
      if (result === "invalidCode") code.current?.select();
      return;
    }
    setUploads({});
    setNeedsLicence(false);
    setServicesEVs(false);
    setSeconds(0);
    setSent(false);
    setComplete(true);
  }

  if (complete) {
    return (
      <div className="partner-success" role="status" tabIndex={-1} ref={success}>
        <CheckCircle2 size={44} strokeWidth={1.5} />
        {trialMode ? (
          <>
            <h2>{zh ? "本地试填完成，未发送邮件" : "Local test complete. No email was sent."}</h2>
            {preview && "to" in preview && (
              <div className="w-full min-w-0 text-sm leading-relaxed">
                <p>{zh ? "模拟收件人" : "Simulated recipient"}　<bdi>{preview.to}</bdi></p>
                <p>{zh ? "附件数量" : "Attachments"}　{preview.files.length}</p>
                <details className="mt-3">
                  <summary className="cursor-pointer font-semibold text-sky-800">
                    {zh ? "查看申请邮件预览" : "Preview application email"}
                  </summary>
                  <pre dir="ltr" className="mt-2 whitespace-pre-wrap break-words bg-slate-50 p-3 font-sans">{preview.text}</pre>
                </details>
              </div>
            )}
          </>
        ) : <h2>{copy.success}</h2>}
        <button type="button" onClick={() => { setPreview(undefined); setComplete(false); }}>{copy.another}</button>
      </div>
    );
  }

  function renderUpload(slot: FileSlot, description?: string) {
    return (
      <Upload key={slot} slot={slot} copy={copy} guide={guide} description={description}
        required={slot !== "repairLicence" && slot !== "insurance"}
        value={uploads[slot]} onChange={value => {
          setError(null);
          setUploads(previous => ({ ...previous, [slot]: value }));
        }} />
    );
  }

  return (
    <form onSubmit={submit} onChange={() => setError(null)} aria-busy={!!busy}>
      {trialMode && <TrialNotice zh={zh} busy={!!busy} />}
      <fieldset disabled={busy === "apply"}>
        <section>
          <div className="partner-section-heading">
            <h2>{copy.basic}</h2>
            <small>{copy.instruction}</small>
          </div>
          <div className="partner-fields">
            <Field name="business" label={copy.business} maxLength={160} autoComplete="organization" />
            <Field name="abn" label={copy.businessNumber} inputMode="numeric"
              maxLength={BUSINESS_NUMBER_MAX_LENGTH} pattern={BUSINESS_NUMBER_PATTERN}
              placeholder={copy.businessNumberHint} title={copy.businessNumberHint} />
            <Field name="contact" label={copy.contact} autoComplete="name" maxLength={120} />
            <Field name="phone" label={copy.phone} type="tel" maxLength={30} autoComplete="tel"
              pattern="\+?(?:[ \(\)\-]*[0-9]){8,15}[ \(\)\-]*" title="0412 345 678" />
            <Choice name="state" label={copy.state} options={regions} />
            <Field name="address" label={copy.address} maxLength={300} autoComplete="street-address" />
          </div>
        </section>
        <section>
          <h2>{copy.qualifications}</h2>
          <div className="partner-fields">
            <Field name="gst" label="GST" maxLength={80} />
            <Choice name="repairs" label={copy.repairs}
              update={value => setServicesEVs(value === "electric" || value === "both")}
              options={{ diesel: copy.diesel, electric: copy.electric, both: copy.both }} />
            <Field name="truckBrands" label={copy.truckBrands} maxLength={200} />
            <Field name="partsBrands" label={copy.partsBrands} maxLength={200} />
            <Choice name="charging" label={copy.charging} options={yesNo} />
            <Choice name="electrician" label={copy.electrician} options={yesNo}
              update={value => {
                setNeedsLicence(value === "yes");
                if (value !== "yes") setUploads(previous => ({ ...previous, licence: undefined }));
              }} />
          </div>
        </section>
        <section>
          <div className="partner-section-heading">
            <h2>{copy.documents}</h2>
            {total > 0 && <small dir="ltr">{(Math.ceil(total / 10_000) / 100).toFixed(2)} / {MAX_TOTAL_BYTES / 1_000_000} MB</small>}
          </div>
          <p id="upload-hint" className="partner-hint">{copy.fileHint}</p>
          <div className="partner-records">
            {documentSlots.map(slot => {
              if (slot === "licence" && !needsLicence) return null;
              const extra = slot === "qualification" && servicesEVs ? " " + guide.electric : "";
              return renderUpload(slot, guide[slot] + extra);
            })}
          </div>
          <p className="partner-hint partner-file-notice">{guide.privacy}</p>
          <h3 className="partner-photos-heading">{guide.photos}</h3>
          <p className="partner-hint" id="photo-hint">{guide.photoHint}</p>
          <div className="partner-uploads">
            {photoSlots.map(slot => renderUpload(slot))}
          </div>
          <div className="partner-upload-errors" role="alert">
            {fileSlots.map(slot => {
              const value = uploads[slot];
              return (value === "file" || value === "fileSize") && (
                <p key={slot} id={"upload-error-" + slot}>{copy.files[slot]} · {copy.errors[value]}</p>
              );
            })}
            {total > MAX_TOTAL_BYTES && <p>{copy.errors.totalSize}</p>}
          </div>
        </section>
        <section>
          <h2>{copy.verification}</h2>
          <div className="partner-verify">
            <Field name="email" label={copy.email} type="email" ref={email} maxLength={254}
              autoComplete="email" pattern=".+@.+\..+" readOnly={busy === "code"}
              onChange={() => {
                setPreview(undefined);
                setSent(false);
                setSeconds(0);
                if (code.current) code.current.value = "";
              }} />
            <button type="button" className="partner-send" onClick={sendCode}
              disabled={!!busy || seconds > 0}>
              {busy === "code" ? copy.sending : sent ? copy.resend : copy.sendCode}
              {seconds > 0 && " (" + seconds + "s)"}
            </button>
          </div>
          <Field name="code" label={copy.code} inputMode="numeric" ref={code}
            pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" />
          {trialMode ? (
            <p className="partner-hint" role="status">
              {preview && "code" in preview ? (
                <>{zh ? "本地测试码" : "Local test code"}　<strong data-trial-code dir="ltr"
                  className="select-all text-lg tabular-nums tracking-widest">{preview.code}</strong>
                  {zh ? "　10 分钟内有效，未发送邮件。" : "　Valid for 10 minutes. No email sent."}</>
              ) : (zh ? "本地试填，点击获取验证码后在此查看。" : "Local test. Request a code to see it here.")}
            </p>
          ) : sent && !error && <p className="partner-hint" role="status">{copy.sent}</p>}
        </section>
        <div className="partner-consent">
          <input id="partner-consent" type="checkbox" name="consent" value="yes" required />
          <div>
            <label htmlFor="partner-consent">{copy.consent}</label>{" "}
            <a href={PRIVACY_PATH} target="_blank" rel="noopener noreferrer">
              {documentLabels[language].privacy}
            </a>
          </div>
        </div>
        {error && (
          <p className="partner-error" role="alert">
            {copy.errors[error]}{" "}
            {error === "unavailable" && <a href={"mailto:" + ALLIANCE_EMAIL}>{ALLIANCE_EMAIL}</a>}
          </p>
        )}
        <button type="submit" className="partner-submit" disabled={!!busy || uploadBlocked}>
          {busy === "apply" ? <>{copy.submitting} {progress && <span dir="ltr">{progress}</span>}<LoaderCircle className="animate-spin" size={19} /></>
            : <>{copy.apply}<ArrowRight size={19} aria-hidden="true" /></>}
        </button>
      </fieldset>
    </form>
  );
}

export default function Alliance() {
  const { language, isRTL } = useLanguage();
  const copy = allianceCopy[language];
  useEffect(() => {
    const previousTitle = document.title;
    document.title = copy.title + " | ASTRAQ";
    return () => { document.title = previousTitle; };
  }, [copy.title]);
  return (
    <div className="partner-page">
      <main className="partner-layout" dir={isRTL ? "rtl" : "ltr"}>
        <aside className="partner-requirements" aria-labelledby="partner-requirements">
          <div className="partner-criteria">
            <h2 id="partner-requirements">{copy.requirements}</h2>
            <ul>
              {copy.criteria.map(item => (
                <li key={item}><Check size={18} strokeWidth={2.2} aria-hidden="true" />{item}</li>
              ))}
            </ul>
          </div>
          <div className="partner-scene">
            <img src="/images/alliance/workshop.webp" alt="" width="1536" height="1024" fetchPriority="high" />
          </div>
        </aside>
        <div className="partner-panel">
          <h1>{copy.title}</h1>
          <PartnerForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}
