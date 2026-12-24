import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Building2, ShieldCheck } from "lucide-react";
import { useLocation } from "wouter";
import HeaderLogo from "../components/HeaderLogo";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { AccessForm, useSupplierSession } from "../components/SupplierAuth";
import { useLanguage } from "../i18n/LanguageContext";
import { supplierCopy } from "../i18n/supplier";
import { supplierAuthCopy } from "../i18n/supplierAuth";
import { ASTRAQ_HOME_URL, newSupplierLink, SUPPLIER_PATH, supplierAccessPath, type SupplierAccess } from "../lib/aboutNavigation";
import "./SupplierRegistration.css";
import "./SupplierLogin.css";

export default function SupplierLogin({ access }: { access: SupplierAccess }) {
  const { language } = useLanguage();
  const locale = language === "zh" ? "zh" : "en";
  const copy = supplierAuthCopy[locale];
  const portal = supplierCopy[locale];
  const { role, mode } = access;
  const admin = role === "admin";
  const login = mode === "login";
  const loginTitle = admin ? portal.nav.adminLogin : portal.nav.supplierLogin;
  const title = login ? loginTitle : copy.resetTitle[role];
  const Icon = admin ? ShieldCheck : Building2;
  const local = !!useSupplierSession()?.local;
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [resetDone, setResetDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const previous = document.title;
    document.title = title + " | ASTRAQ";
    return () => { document.title = previous; };
  }, [title]);

  function changeMode(next: SupplierAccess["mode"], changed = false) {
    setResetDone(changed);
    navigate(supplierAccessPath(role, next), { replace: true });
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="supplier-page supplier-login" data-role={role}>
      <header>
        <div className="supplier-header-inner supplier-login-bar">
          <HeaderLogo href={ASTRAQ_HOME_URL} />
          <a href={SUPPLIER_PATH} className="supplier-login-back">
            <ArrowLeft size={17} aria-hidden="true" />{copy.backToPortal}
          </a>
          <LanguageSwitcher />
        </div>
      </header>
      <main>
        <section className="supplier-login-form" aria-labelledby="login-title">
          <h1 id="login-title" ref={heading} tabIndex={-1}><Icon size={28} aria-hidden="true" />{title}</h1>
          <p className="supplier-login-hint">{login ? copy.loginHint[role] : copy.resetHint[role]}</p>
          {local && <p className="sa-trial">{copy.trial}{admin && !login && <> {copy.trialAdmin}</>}</p>}
          {resetDone && <p className="sa-status" role="status">{copy.changed}</p>}
          <AccessForm key={mode} access={access} locale={locale} local={local} email={email} setEmail={setEmail}
            busy={busy} setBusy={setBusy} onReset={() => changeMode("login", true)} />
          <div className="sa-links">
            <button type="button" disabled={busy} onClick={() => changeMode(login ? "reset" : "login")}>
              {login ? admin ? copy.adminReset : portal.nav.forgot : copy.loginBack}
            </button>
            {!admin && login && <a {...newSupplierLink}>{portal.start}<ArrowRight size={15} aria-hidden="true" /></a>}
          </div>
        </section>
      </main>
    </div>
  );
}
