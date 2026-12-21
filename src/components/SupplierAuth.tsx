import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Building2, Check, Eye, EyeOff, ShieldCheck, X } from "lucide-react";
import { DialogClose, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { supplierCopy } from "../i18n/supplier";
import { supplierAuthCopy } from "../i18n/supplierAuth";
import { companyCopy, type SupplierLocale } from "../i18n/supplierCompany";
import { newSupplierLink, type PortalRole, type SupplierAccess } from "../lib/aboutNavigation";
import { supplierRequest, supplierError, WORKSPACE_PATH } from "../lib/supplierClient";
import { checkNewPassword, PASSWORD_INPUT_LIMIT } from "../lib/supplierPassword";
import type { PortalSession } from "../lib/supplierWorkspace";
import "./SupplierAuth.css";

type Mode = "login" | "reset" | "register";

export function useSupplierSession() {
  const [session, setSession] = useState<PortalSession>();
  useEffect(() => {
    let current = 0;
    const refresh = async () => {
      const id = ++current;
      const result = await supplierRequest<PortalSession>("session").catch(() => undefined);
      if (id === current) setSession(result);
    };
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      current++;
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return session;
}

// Credentials live only in the current form, outside the company draft and review.
export function useSupplierCredentials(mode: Mode, locale: SupplierLocale, email: string, role?: PortalRole) {
  const copy = supplierAuthCopy[locale];
  const common = companyCopy[locale];
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState<{ testCode?: string }>();
  const [sending, setSending] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [codeProblem, setCodeProblem] = useState<unknown>();
  const [checkEmail, setCheckEmail] = useState(false);
  const emailInput = useRef<HTMLInputElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);
  const passwordCheck = mode === "login" ? null : checkNewPassword(password);
  const emailError = !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.trim()) ? common.invalidEmail : "";
  const errors = {
    email: emailError,
    code: mode !== "login" && !/^\d{6}$/.test(code) ? copy.verify : "",
    password: !password.trim() ? common.missing : passwordCheck && !passwordCheck.valid
      ? copy.passwordHint : "",
    confirmation: mode !== "login" && password !== confirmation ? copy.mismatch : "",
  };

  useEffect(() => {
    if (!sent) return;
    const until = Date.now() + 60_000;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) window.clearInterval(interval);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [sent]);

  function clearCode() {
    setCheckEmail(false);
    setCode("");
    setSeconds(0);
    setCodeProblem(undefined);
    setSent(undefined);
  }

  async function sendCode() {
    if (sending || seconds > 0 || mode === "login") return;
    setCheckEmail(true);
    if (emailError) {
      emailInput.current?.focus();
      return;
    }
    setSending(true);
    setCodeProblem(undefined);
    try {
      const result = await supplierRequest<{ testCode?: string }>("code", {
        email: email.trim(), purpose: mode, locale, role: mode === "reset" ? role : undefined,
      });
      setSent(result);
      setCode("");
      setSeconds(60);
      codeInput.current?.focus();
    } catch (error) {
      setCodeProblem(error);
    } finally {
      setSending(false);
    }
  }

  return {
    mode, locale, email, emailInput, codeInput, checkEmail, clearCode,
    password, setPassword, passwordCheck, confirmation, setConfirmation, code, setCode,
    sent, sending, seconds, codeProblem, sendCode, errors,
    valid: !Object.values(errors).some(Boolean),
  };
}

type Credentials = ReturnType<typeof useSupplierCredentials>;

function PasswordInput({ locale, ...input }: React.ComponentPropsWithoutRef<"input"> & { locale: SupplierLocale }) {
  const [visible, setVisible] = useState(false);
  const copy = supplierAuthCopy[locale];
  const labels = input.name === "confirmation" ? copy.confirmVisibility : copy.passwordVisibility;
  const label = visible ? labels.hide : labels.show;
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="sa-password">
      <input {...input} type={visible ? "text" : "password"} maxLength={PASSWORD_INPUT_LIMIT}
        autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      <button type="button" disabled={input.disabled} aria-controls={input.id} aria-label={label} title={label}
        onMouseDown={event => event.preventDefault()} onClick={() => setVisible(value => !value)}>
        <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}

export function SupplierAuthFields({ account, onEmail, checked, busy, local }: {
  account: Credentials;
  onEmail: (email: string) => void;
  checked: boolean;
  busy: boolean;
  local: boolean;
}) {
  const { locale, mode, sent, sending, seconds, passwordCheck } = account;
  const copy = supplierAuthCopy[locale];
  const login = mode === "login";
  const required = mode === "register" && <span aria-hidden="true" className="company-required">*</span>;
  const errors = account.errors;

  function field(key: keyof Credentials["errors"], label: string, input: React.ReactNode) {
    const error = (checked || (key === "email" && account.checkEmail)) && errors[key];
    return (
      <div className="sa-field">
        <label htmlFor={"sa-" + key}>{label}{required}</label>
        {input}
        {key === "password" && passwordCheck ? (
          <>
            <ul className="sa-password-guide" id="sa-password-guide" role="list">
              {passwordCheck.rules.map(({ key: rule, met }) => (
                <li key={rule} data-state={met ? "met" : checked ? "missing" : "pending"}>
                  {met ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> :
                    checked ? <X size={14} aria-hidden="true" /> : <span className="sa-rule-dot" aria-hidden="true" />}
                  <span>{copy.passwordRules[rule]}
                    <span className="sr-only"> {met ? copy.passwordMet : copy.passwordPending}</span>
                  </span>
                </li>
              ))}
            </ul>
            <span className="sr-only" role="status">{passwordCheck.valid && copy.passwordValid}</span>
          </>
        ) : error && <span className="sa-error" id={"sa-error-" + key}>{error}</span>}
      </div>
    );
  }

  function attributes(key: keyof Credentials["errors"]) {
    const invalid = (checked || (key === "email" && account.checkEmail)) && !!errors[key];
    return {
      id: "sa-" + key, name: key, required: true, disabled: busy,
      "aria-invalid": invalid,
      "aria-describedby": key === "password" && !login ? "sa-password-guide" : invalid ? "sa-error-" + key : undefined,
    };
  }

  return (
    <div className="sa-fields">
      {field("email", mode === "register" ? copy.workEmail : copy.email,
        <input {...attributes("email")} type="email" ref={account.emailInput} autoComplete="username"
          readOnly={sending} maxLength={254} value={account.email} placeholder="name@company.com"
          onChange={e => {
            account.clearCode();
            onEmail(e.currentTarget.value.trimStart());
          }} />
      )}
      {!login && field("code", copy.code, <>
        <div className="sa-code">
          <input {...attributes("code")} ref={account.codeInput} inputMode="numeric" autoComplete="one-time-code"
            value={account.code} placeholder={copy.codeHint}
            onChange={e => account.setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} />
          <button type="button" disabled={busy || sending || seconds > 0} onClick={account.sendCode}>
            {sending ? copy.sending : seconds > 0 ? copy.resend + " (" + seconds + "s)" : sent ? copy.resend : copy.send}
          </button>
        </div>
        {account.codeProblem ? (
          <span className="sa-error" role="alert">{supplierError(account.codeProblem, locale)}</span>
        ) : sent && (
          <span className="sa-status" role="status">
            {local && sent.testCode ? <>{copy.testCode} <strong>{sent.testCode}</strong></> : copy.sent}
          </span>
        )}
      </>)}
      {field("password", login ? copy.password : mode === "reset" ? copy.newPassword : copy.createPassword,
        <PasswordInput {...attributes("password")} locale={locale} autoComplete={login ? "current-password" : "new-password"}
          value={account.password} onChange={e => account.setPassword(e.target.value)} />
      )}
      {!login && field("confirmation", copy.confirm,
        <PasswordInput {...attributes("confirmation")} locale={locale} autoComplete="new-password"
          value={account.confirmation} onChange={e => account.setConfirmation(e.target.value)} />
      )}
    </div>
  );
}

type AuthProps = { access: SupplierAccess; locale: SupplierLocale; local: boolean };

export function SupplierAuthDialog({ access, onAccess, locale, local }: AuthProps & {
  onAccess: (access: SupplierAccess) => void;
}) {
  const { role, mode } = access;
  const [email, setEmail] = useState("");
  const [resetDone, setResetDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const copy = supplierAuthCopy[locale];
  const other = supplierCopy[locale];
  const login = mode === "login";
  const admin = role === "admin";

  function selectRole(next: PortalRole) {
    if (role === next || busy) return;
    setEmail("");
    setResetDone(false);
    onAccess({ mode, role: next });
  }

  return (
    <DialogContent className="supplier-dialog supplier-auth-dialog" showCloseButton={false}
      onEscapeKeyDown={event => { if (busy) event.preventDefault(); }}
      onInteractOutside={event => { if (busy) event.preventDefault(); }}>
      <DialogTitle>{login ? copy.loginTitle : copy.resetTitle}</DialogTitle>
      <div className="sa-portals" role="group" aria-label={copy.choosePortal}>
        <button type="button" aria-pressed={!admin} disabled={busy} onClick={() => selectRole("supplier")}>
          <Building2 size={18} aria-hidden="true" />{copy.portals.supplier}
        </button>
        <button type="button" aria-pressed={admin} disabled={busy} onClick={() => selectRole("admin")}>
          <ShieldCheck size={18} aria-hidden="true" />{copy.portals.admin}
        </button>
      </div>
      <DialogDescription>{login ? copy.loginHint[role] : copy.resetHint[role]}</DialogDescription>
      {local && <p className="sa-trial">{copy.trial}{admin && !login && <> {copy.trialAdmin}</>}</p>}
      {resetDone && <p className="sa-status" role="status">{copy.changed}</p>}
      <AccessForm key={role + mode} locale={locale} access={access} local={local} email={email} setEmail={setEmail}
        busy={busy} setBusy={setBusy} onReset={() => { setResetDone(true); onAccess({ mode: "login", role }); }} />
      <div className="sa-links">
        <button type="button" disabled={busy} onClick={() => {
          setResetDone(false);
          onAccess({ mode: login ? "reset" : "login", role });
        }}>{login ? admin ? copy.adminReset : other.nav.forgot : copy.loginBack}</button>
        {!admin && <a {...newSupplierLink}>{other.start}<ArrowRight size={15} aria-hidden="true" /></a>}
      </div>
      <DialogClose className="supplier-close" disabled={busy} aria-label={other.nav.close}><X size={20} /></DialogClose>
    </DialogContent>
  );
}

function AccessForm({ access, locale, local, email, setEmail, busy, setBusy, onReset }: AuthProps & {
  email: string;
  setEmail: (value: string) => void;
  busy: boolean;
  setBusy: (value: boolean) => void;
  onReset: () => void;
}) {
  const copy = supplierAuthCopy[locale];
  const { mode, role } = access;
  const account = useSupplierCredentials(mode, locale, email, role);
  const [checked, setChecked] = useState(false);
  const [problem, setProblem] = useState<unknown>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || account.sending) return;
    const form = event.currentTarget;
    setProblem(undefined);
    setChecked(true);
    if (!account.valid) {
      requestAnimationFrame(() => form.querySelector<HTMLInputElement>('input[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    try {
      const details = { email: email.trim(), password: account.password, role };
      if (mode === "login") {
        await supplierRequest("login", details);
        window.location.assign(WORKSPACE_PATH);
      } else {
        await supplierRequest("reset", { ...details, code: account.code });
        onReset();
      }
    } catch (error) {
      setProblem(error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form method="post" noValidate onSubmit={submit} onChange={() => setProblem(undefined)}>
      <SupplierAuthFields account={account} onEmail={setEmail} checked={checked} busy={busy} local={local} />
      {problem ? <p className="sa-error" role="alert">
        {problem instanceof Error && problem.message === "wrongPortal"
          ? copy.wrongPortal[mode] : supplierError(problem, locale)}
      </p> : null}
      <button type="submit" className="supplier-button" disabled={busy || account.sending}>
        {busy ? copy.busy : mode === "login" ? copy.login[role] : copy.reset}
      </button>
    </form>
  );
}
