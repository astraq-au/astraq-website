import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Building2, CheckCircle2, CircleAlert, LogOut, RefreshCw, ShieldCheck, Users, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "../components/ui/dialog";
import SupplierDirectory, { formatTime, ReviewHistory, Status } from "../components/SupplierDirectory";
import SupplierAdmins from "../components/SupplierAdmins";
import SupplierSurvey from "../components/SupplierSurvey";
import HeaderLogo from "../components/HeaderLogo";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useLanguage } from "../i18n/LanguageContext";
import { workspaceCopy } from "../i18n/supplierWorkspace";
import { surveyCopy } from "../i18n/supplierSurvey";
import { ASTRAQ_HOME_URL, SUPPLIER_PATH, supplierAccessPath } from "../lib/aboutNavigation";
import { supplierError, supplierRequest } from "../lib/supplierClient";
import { uploadAttachment, downloadAttachment } from "../lib/supplierTransfers";
import type { AdminOperation, AdminRow, PortalSession, ReviewDecision, SupplierList, SupplierRecord, SupplierSummary } from "../lib/supplierWorkspace";
import "./SupplierRegistration.css";
import "./SupplierWorkspace.css";

function downloadFile(name: string, url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

type Message = "saved" | "sent" | "uploaded" | "removed" | "reviewed" | "notified" | "mailFailed" | "submissionMailFailed"
  | "adminAdded" | "adminEnabled" | "adminDisabled";

export default function SupplierWorkspace() {
  const { language } = useLanguage();
  const locale = language === "zh" ? "zh" : "en";
  const copy = workspaceCopy[locale];
  const [session, setSession] = useState<PortalSession>();
  const [directory, setDirectory] = useState<SupplierList>({ rows: [], next: null });
  const [showAdmins, setShowAdmins] = useState(false);
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [record, setRecord] = useState<SupplierRecord>();
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const [message, setMessage] = useState<Message>();
  const [transfer, setTransfer] = useState("");
  const [photo, setPhoto] = useState<{ name: string; src: string }>();
  const [decision, setDecision] = useState<ReviewDecision | "">("");
  const [feedback, setFeedback] = useState("");
  const [confirm, setConfirm] = useState(false);
  const running = useRef(false);
  const admin = session?.user?.role === "admin";
  const superAdmin = admin && session?.user?.superAdmin === true;
  const title = !session?.user ? copy.home : admin ? copy.admin : copy.title;
  const editable = !admin && (record?.status === "draft" || record?.status === "returned");

  useEffect(() => {
    document.title = title + " | ASTRAQ";
  }, [title]);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.src); }, [photo]);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) { e.preventDefault(); e.returnValue = true; }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function run(task: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError(undefined);
    setMessage(undefined);
    try { await task(); }
    catch (problem) {
      if (admin && problem instanceof Error && problem.message === "unauthorised") {
        window.location.replace(supplierAccessPath("admin"));
        return;
      }
      setError(problem);
    }
    finally { running.current = false; setBusy(false); setTransfer(""); }
  }

  async function loadDirectory(offset = 0) {
    const page = await supplierRequest<SupplierList>("directory", { offset });
    setDirectory(current => {
      if (!offset) return page;
      const byId = new Map(current.rows.map(row => [row.id, row]));
      page.rows.forEach(row => byId.set(row.id, row));
      return { ...page, rows: [...byId.values()] };
    });
  }

  async function loadAdmins() {
    const result = await supplierRequest<{ rows: AdminRow[] }>("admins");
    setAdmins(result.rows);
    setShowAdmins(true);
  }

  async function changeAdmin(operation: AdminOperation, email: string, version?: string) {
    let changed = false;
    await run(async () => {
      try {
        await supplierRequest("manageAdmin", { operation, email, version });
        changed = true;
      } catch (problem) {
        if (problem instanceof Error && problem.message === "duplicate") throw new Error("adminDuplicate");
        if (problem instanceof Error && problem.message === "conflict") await loadAdmins();
        throw problem;
      }
      await loadAdmins();
      setMessage(operation === "add" ? "adminAdded" : operation === "disable" ? "adminDisabled" : "adminEnabled");
    });
    return changed;
  }

  async function openRecord(id?: string) {
    const result = await supplierRequest<SupplierRecord>("record", { id });
    setRecord(result);
    setDirty(false);
    setFeedback("");
    setDecision(result.status === "submitted" ? "" : "returned");
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    void run(async () => {
      const result = await supplierRequest<PortalSession>("session");
      if (!result.user) { window.location.replace(SUPPLIER_PATH); return; }
      setSession(result);
      if (result.user.role === "admin") await loadDirectory();
      else await openRecord();
    });
    // Re-check the cookie when returning to a tab after a sign-out or account switch.
    const restore = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload(); };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  useEffect(() => {
    const signedIn = session?.user;
    if (!signedIn) return;
    let active = true;
    const recheck = async () => {
      const result = await supplierRequest<PortalSession>("session").catch(() => undefined);
      if (!active || !result) return;
      if (result.user?.email !== signedIn.email || result.user?.role !== signedIn.role ||
          result.user?.superAdmin !== signedIn.superAdmin) {
        setPhoto(undefined);
        setRecord(undefined);
        setDirectory({ rows: [], next: null });
        setAdmins([]);
        setSession(undefined);
        setDirty(false);
        requestAnimationFrame(() => window.location.replace(supplierAccessPath(signedIn.role)));
      }
    };
    window.addEventListener("focus", recheck);
    return () => { active = false; window.removeEventListener("focus", recheck); };
  }, [session]);

  function logout() {
    if (dirty && !window.confirm(copy.leave)) return;
    void run(async () => {
      await supplierRequest("logout");
      setAdmins([]);
      setDirty(false);
      setRecord(undefined);
      setSession(undefined);
      setDirectory({ rows: [], next: null });
      requestAnimationFrame(() => window.location.replace(SUPPLIER_PATH));
    });
  }

  function back() {
    setRecord(undefined);
    setError(undefined);
    setMessage(undefined);
    window.scrollTo(0, 0);
  }

  const version = { id: record?.id, revision: record?.revision };
  function save(submit: boolean) {
    return run(async () => {
      const updated = await supplierRequest<SupplierRecord & { submissionMailFailed?: boolean }>(
        "save", { ...version, submit, survey: record?.survey });
      setRecord(updated);
      setDirty(false);
      setMessage(updated.submissionMailFailed ? "submissionMailFailed" : submit ? "sent" : "saved");
      if (submit) window.scrollTo(0, 0);
    });
  }

  function upload(slot: string, file: File | null) {
    return run(async () => {
      if (!record) return;
      let revision = record.revision;
      // A newly added product must have a persisted ID before the API can bind a file to it.
      if (file && slot.startsWith("product-") && (dirty || revision === 0)) {
        const draft = await supplierRequest<SupplierRecord>("save", { ...version, submit: false, survey: record?.survey });
        setRecord(draft);
        setDirty(false);
        revision = draft.revision;
      }
      const updated = await uploadAttachment({ id: record.id, revision }, slot, file,
        (part, count) => setTransfer(copy.uploading + " " + part + "/" + count));
      // Upload changes the revision but must not replace unsaved questionnaire fields.
      setRecord(current => current && { ...updated, survey: current.survey });
      setMessage(file ? "uploaded" : "removed");
    });
  }

  function download(slot: string, preview = false) {
    return run(async () => {
      if (!record) return;
      const data = await downloadAttachment(record, slot,
        (part, count) => setTransfer(copy.downloading + " " + part + "/" + count));
      if (preview && slot.endsWith("-photo")) {
        setPhoto({ name: data.name, src: data.url });
        return;
      }
      downloadFile(data.name, data.url);
    });
  }

  function review() {
    setConfirm(false);
    void run(async () => {
      const result = await supplierRequest<{ notified: boolean; summary: SupplierSummary }>("review",
        { ...version, decision, feedback, reviewerEmail: session?.user?.email });
      setDirectory(current => ({ ...current, rows: current.rows.map(row =>
        row.id === result.summary.id ? result.summary : row) }));
      setRecord(undefined);
      setMessage(session?.local ? "reviewed" : result.notified ? "notified" : "mailFailed");
      window.scrollTo(0, 0);
    });
  }

  const mailProblem = message === "mailFailed" || message === "submissionMailFailed";
  useEffect(() => {
    if (!message || mailProblem) return;
    const timer = window.setTimeout(() => setMessage(undefined), 4200);
    return () => window.clearTimeout(timer);
  }, [message, mailProblem]);

  const expired = error instanceof Error && error.message === "unauthorised";
  return (
    <div className="supplier-page supplier-workspace">
      <header className="sp-header">
        <div className="supplier-header-inner">
          <HeaderLogo href={ASTRAQ_HOME_URL} />
          <h1>{title}</h1>
          {session?.user && <div className="sp-identity" data-role={session.user.role}>
            <strong>
              {admin ? <ShieldCheck size={18} aria-hidden="true" /> : <Building2 size={18} aria-hidden="true" />}
              {superAdmin ? copy.superAdmin : copy.role[session.user.role]}
            </strong>
            <bdi>{session.user.email}</bdi>
          </div>}
          <LanguageSwitcher />
          {session?.user && <button className="sp-link" disabled={busy} onClick={logout}>
            <LogOut size={17} aria-hidden="true" />{copy.exit}
          </button>}
        </div>
      </header>
      <main>
        {session?.local && <p className="sp-trial">{copy.local}</p>}
        {!session && !error && <p role="status">{copy.loading}</p>}
        {superAdmin && !record && <nav className="sp-sections" aria-label={copy.admin}>
          <button type="button" aria-pressed={!showAdmins} disabled={busy} onClick={() => {
            setShowAdmins(false);
            setError(undefined);
            setMessage(undefined);
          }}><Building2 size={18} aria-hidden="true" />{copy.list}</button>
          <button type="button" aria-pressed={showAdmins} disabled={busy} onClick={() => void run(loadAdmins)}>
            <Users size={18} aria-hidden="true" />{copy.manageAdmins}
          </button>
        </nav>}
        {superAdmin && showAdmins && <SupplierAdmins locale={locale} rows={admins} busy={busy}
          onChange={changeAdmin} onRefresh={() => void run(loadAdmins)} />}
        {session?.user && (!superAdmin || record) && <div className="sp-account">
          {admin && record && <button className="sp-link" disabled={busy} onClick={back}>
            <ArrowLeft size={17} aria-hidden="true" />{copy.back}
          </button>}
          <span className="sp-scope">{admin && record ? copy.readOnly : copy.scope[session.user.role]}</span>
          {dirty ? <span className="sp-dirty">{copy.changes}</span>
            : record && <button className="sp-link" disabled={busy} onClick={() => void run(() => openRecord(record.id))}>
              <RefreshCw size={15} />{copy.reload}
            </button>}
        </div>}
        {admin && session?.user && <div hidden={!!record || showAdmins}>
          <SupplierDirectory locale={locale} viewer={session.user.email} directory={directory} busy={busy}
            onOpen={id => void run(() => openRecord(id))} onLoad={offset => void run(() => loadDirectory(offset))} />
        </div>}
        {record && <>
          <section className="sp-overview">
            <div>
              <h2>{record.company.company}</h2><Status locale={locale} status={record.status} />
            </div>
            <p>{!admin && copy.hints[record.status]} {copy.updated} · {formatTime(record.updatedAt, locale)}</p>
            {record.feedback && <div className="sp-feedback"><strong>{copy.notes}</strong><p>{record.feedback}</p></div>}
            {admin && session?.user && <ReviewHistory row={record} viewer={session.user.email} locale={locale} />}
          </section>
          <SupplierSurvey key={record.id} locale={locale} company={record.company} survey={record.survey}
            files={record.files} readOnly={!editable} busy={busy}
            onChange={survey => { setRecord({ ...record, survey }); setDirty(true); setMessage(undefined); }}
            onSave={save} onUpload={upload} onDownload={download} />
          {photo && <Dialog open onOpenChange={open => { if (!open) setPhoto(undefined); }}>
            <DialogContent className="sp-product-photo" showCloseButton={false}>
              <div className="survey-row">
                <DialogTitle>{surveyCopy[locale].products.photo}</DialogTitle>
                <DialogClose aria-label={surveyCopy[locale].products.close}><X size={21} /></DialogClose>
              </div>
              <img src={photo.src} alt={photo.name} onError={() => { setPhoto(undefined); setError(new Error("file")); }} />
              <DialogDescription>{photo.name}</DialogDescription>
            </DialogContent>
          </Dialog>}
          {admin && <form className="sp-review" onSubmit={event => { event.preventDefault(); setConfirm(true); }}>
            <h2>{copy.review}</h2>
            <div>
              {(Object.keys(copy.decision) as ReviewDecision[]).map(value =>
                (record.status === "submitted" || value === "returned") &&
                <label key={value}><input type="radio" name="decision" required disabled={busy} value={value}
                  checked={decision === value} onChange={() => setDecision(value)} />{copy.decision[value]}</label>)}
            </div>
            <label>{copy.notes} · {decision === "approved" ? copy.optional : copy.required}
              <textarea value={feedback} disabled={busy} onChange={e => setFeedback(e.target.value)}
                maxLength={1500} rows={3} required={decision !== "approved"} placeholder={copy.placeholder} />
            </label>
            <button className="supplier-button" disabled={busy || !decision || (decision !== "approved" && !feedback.trim())}>
              {copy.decide}
            </button>
            <Dialog open={confirm} onOpenChange={setConfirm}>
              <DialogContent className="supplier-dialog sp-confirm" showCloseButton={false}>
                <DialogTitle>{copy.confirm}</DialogTitle>
                <DialogDescription>{record.company.company} · {decision && copy.decision[decision]}</DialogDescription>
                <p>{copy.reviewer} · <bdi>{session?.user?.email}</bdi></p>
                <p>{copy.explain}</p>
                <div><DialogClose>{copy.cancel}</DialogClose>
                  <button type="button" className="supplier-button" disabled={busy} onClick={review}>{copy.confirmReview}</button>
                </div>
              </DialogContent>
            </Dialog>
          </form>}
        </>}
        {transfer && <div className="sp-alert" role="status">{transfer}</div>}
        {(!!error || message) && <div className="sp-alert" data-error={!!error || mailProblem}
          role={error || mailProblem ? "alert" : "status"}>
          {error || mailProblem ? <CircleAlert size={19} /> : <CheckCircle2 size={19} />}
          <span>{error ? supplierError(error, locale) : message && copy[message]}</span>
          {expired && <a href={supplierAccessPath(session?.user?.role ?? "supplier")}>{copy.signIn}</a>}
          {!!error && !record && !expired && !showAdmins && <button onClick={() => window.location.reload()}>{copy.again}</button>}
          <button aria-label={locale === "zh" ? "关闭" : "Close"} onClick={() => { setError(undefined); setMessage(undefined); }}>
            <X size={17} />
          </button>
        </div>}
      </main>
    </div>
  );
}
