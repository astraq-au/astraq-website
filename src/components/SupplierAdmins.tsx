import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Check, Copy, Mail, RefreshCw, UserPlus } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { formatTime } from "./SupplierDirectory";
import { supplierAdminsCopy } from "../i18n/supplierAdmins";
import type { SupplierLocale } from "../i18n/supplierCompany";
import { workspaceCopy } from "../i18n/supplierWorkspace";
import { supplierAccessPath } from "../lib/aboutNavigation";
import type { AdminOperation, AdminRow } from "../lib/supplierWorkspace";
import "./SupplierAdmins.css";

type Change = { operation: AdminOperation; email: string; version?: string };
type Props = {
  locale: SupplierLocale;
  rows: AdminRow[];
  busy: boolean;
  onChange: (operation: AdminOperation, email: string, version?: string) => Promise<boolean>;
  onRefresh: () => void;
};

export default function SupplierAdmins({ locale, rows, busy, onChange, onRefresh }: Props) {
  const copy = supplierAdminsCopy[locale];
  const common = workspaceCopy[locale];
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [issue, setIssue] = useState<"invalid" | "duplicate" | "disabled">();
  const [change, setChange] = useState<Change>();
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState("");

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 3000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copySetupLink() {
    const url = new URL(supplierAccessPath("admin", "reset"), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setManual("");
      setCopied(true);
    } catch {
      setCopied(false);
      setManual(url);
    }
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const address = email.trim().toLowerCase();
    const existing = rows.find(row => row.email.toLowerCase() === address);
    if (!input.current?.validity.valid || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(address)) {
      setIssue("invalid");
    } else if (existing) {
      setIssue(existing.status === "disabled" ? "disabled" : "duplicate");
    } else {
      setIssue(undefined);
      setChange({ operation: "add", email: address });
      return;
    }
    input.current?.focus();
  }

  async function confirm() {
    if (busy || !change) return;
    const { operation, email, version } = change;
    setChange(undefined);
    const success = await onChange(operation, email, version);
    if (success) {
      if (operation === "add") setEmail("");
      setIssue(undefined);
    }
  }

  return (
    <section className="sp-directory sp-admins" aria-labelledby={id}>
      <form className="sp-toolbar" noValidate onSubmit={add}>
        <h2 id={id}>{copy.title}</h2>
        <button className="sp-link" type="button" disabled={busy} onClick={onRefresh}>
          <RefreshCw size={16} aria-hidden="true" />{common.refresh}
        </button>
        <label>
          <Mail size={18} aria-hidden="true" />
          <input ref={input} type="email" autoComplete="off" spellCheck={false} required maxLength={254}
            aria-label={copy.email} placeholder={copy.placeholder} disabled={busy}
            aria-invalid={!!issue} aria-describedby={issue ? id + "-error" : undefined}
            value={email} onChange={event => { setEmail(event.target.value); setIssue(undefined); }} />
        </label>
        <button className="supplier-button" type="submit" disabled={busy}>
          <UserPlus size={17} aria-hidden="true" />{copy.operations.add}
        </button>
        {issue && <p className="sp-admin-error" id={id + "-error"} role="alert">{copy[issue]}</p>}
      </form>
      <div className="sp-admin-setup">
        <p>{copy.setup}</p>
        <button type="button" className="sp-link" onClick={copySetupLink}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          <span aria-live="polite">{copied ? copy.copied : copy.copy}</span>
        </button>
        {manual && <label>{copy.manual}
          <input type="url" readOnly value={manual} onFocus={event => event.currentTarget.select()} />
        </label>}
      </div>
      <div className="sp-table-head">
        <span>{copy.email}</span><span>{copy.role}</span><span>{copy.state}</span>
        <span>{common.updated}</span><span>{copy.action}</span>
      </div>
      {rows.map(row => {
        const operation = row.status === "disabled" ? "enable" : "disable";
        return <article className="sp-table-row" key={row.email}>
          <bdi dir="ltr">{row.email}</bdi>
          <span>{row.superAdmin ? copy.owner : copy.admin}</span>
          <span className="sp-status" data-status={row.status}>{copy.status[row.status]}</span>
          {row.updatedAt ? <time dateTime={row.updatedAt}>
            <span>{common.updated} </span>{formatTime(row.updatedAt, locale)}
          </time> : <span aria-hidden="true">—</span>}
          {!row.superAdmin && <div className="sp-row-actions">
            <button type="button" className="sp-link" disabled={busy}
              aria-label={copy.operations[operation] + " " + row.email} data-operation={operation}
              onClick={() => setChange({ operation, email: row.email, version: row.version })}>
              {copy.operations[operation]}
            </button>
          </div>}
        </article>;
      })}
      {!rows.length && <p className="sp-empty">{busy ? common.loading : copy.empty}</p>}
      <Dialog open={!!change} onOpenChange={open => { if (!open) setChange(undefined); }}>
        {change && <DialogContent className="supplier-dialog sp-confirm sp-admin-confirm" showCloseButton={false}>
          <DialogTitle>{copy.confirm[change.operation]}</DialogTitle>
          <DialogDescription>{copy.check}<bdi dir="ltr">{change.email}</bdi></DialogDescription>
          {change.operation === "disable" ? <p>{copy.revoke}</p> : <>
            <p>{copy.access}</p>
            <p>{change.operation === "add" ? copy.activation : copy.restore}</p>
          </>}
          <div>
            <DialogClose>{common.cancel}</DialogClose>
            <button type="button" className="supplier-button" data-operation={change.operation}
              disabled={busy} onClick={confirm}>{copy.operations[change.operation]}</button>
          </div>
        </DialogContent>}
      </Dialog>
    </section>
  );
}
