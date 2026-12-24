import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, List } from "lucide-react";
import HeaderLogo from "../components/HeaderLogo";
import LanguageSwitcher from "../components/LanguageSwitcher";
import SupplierCompanyForm from "../components/SupplierCompanyForm";
import { useSupplierSession } from "../components/SupplierAuth";
import { ASTRAQ_HOME_URL } from "../lib/aboutNavigation";
import { emptyCompany } from "../lib/supplierApplication";
import { useLanguage } from "../i18n/LanguageContext";
import { supplierCopy } from "../i18n/supplier";
import { supplierAuthCopy } from "../i18n/supplierAuth";
import { noticeUpdated, supplierNotice } from "../i18n/supplierNotice";
import { documentLabels, PRIVACY_PATH } from "../lib/siteDocuments";
import { STORE_ENQUIRY_EMAIL } from "../lib/storeEnquiry";
import "./SupplierRegistration.css";
import "./SupplierApplication.css";
import "./SupplierCompany.css";

function NoticeLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}<ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}

function RegistrationNotice({ locale, heading }: {
  locale: keyof typeof supplierNotice;
  heading: RefObject<HTMLHeadingElement | null>;
}) {
  const notice = supplierNotice[locale];
  const sections = Object.entries(notice.sections);
  const reader = useRef<HTMLElement>(null);
  const contents = useRef<HTMLDetailsElement>(null);
  const date = new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-AU", {
    dateStyle: "long", timeZone: "UTC",
  }).format(new Date(noticeUpdated));

  function jumpTo(id: string) {
    const target = document.getElementById(id);
    if (!reader.current || !target) return;
    if (contents.current) contents.current.open = false;
    target.focus({ preventScroll: true });
    reader.current.scrollTop = target === heading.current ? 0 : target.offsetTop - 18;
  }

  return (
    <article ref={reader} className="application-notice" tabIndex={0} aria-labelledby="notice-title">
      <h2 id="notice-title" ref={heading} tabIndex={-1}>{supplierCopy[locale].noticeTitle}</h2>
      <p className="notice-date">{notice.updated} <time dateTime={noticeUpdated}>{date}</time></p>
      <p className="notice-summary">{notice.summary}</p>
      <details ref={contents}>
        <summary><List size={17} aria-hidden="true" />{notice.contents}<ChevronDown size={16} aria-hidden="true" /></summary>
        <ol>
          {sections.map(([key, [title]], index) => (
            <li key={key}>
              <button type="button" onClick={() => jumpTo("notice-" + key)}>
                <span>{index + 1}.</span> {title}
              </button>
            </li>
          ))}
        </ol>
      </details>
      {sections.map(([key, [title, ...paragraphs]], index) => (
        <section key={key}>
          <h3 tabIndex={-1} id={"notice-" + key}>{index + 1}. {title}</h3>
          {paragraphs.map((text, i) => <p key={i}>{text}</p>)}
          {key === "scope" && (
            <div className="notice-links">
              <NoticeLink href={PRIVACY_PATH}>{documentLabels[locale].privacy}</NoticeLink>
              <NoticeLink href="https://www.oaic.gov.au/privacy/australian-privacy-principles/read-the-australian-privacy-principles">
                {notice.principles}
              </NoticeLink>
            </div>
          )}
          {key === "complaints" && (
            <NoticeLink href="https://www.oaic.gov.au/privacy/privacy-complaints/lodge-a-privacy-complaint-with-us">
              {notice.complaints}
            </NoticeLink>
          )}
          {key === "contact" && (
            <address lang="en-AU">
              <a href={"mailto:" + STORE_ENQUIRY_EMAIL}>{STORE_ENQUIRY_EMAIL}</a>
              <div>ASTRAQ, Suite 2, Level 50, 525 Collins Street, Melbourne VIC 3000, Australia</div>
            </address>
          )}
        </section>
      ))}
      <button type="button" className="notice-top" onClick={() => jumpTo("notice-title")}>
        <ArrowUp size={16} aria-hidden="true" />{notice.top}
      </button>
    </article>
  );
}

export default function SupplierApplication() {
  const { language } = useLanguage();
  const locale = language === "zh" ? "zh" : "en";
  const copy = supplierCopy[locale];
  const session = useSupplierSession();
  const [step, setStep] = useState<0 | 1>(0);
  const [agreed, setAgreed] = useState(false);
  const [draft, setDraft] = useState(emptyCompany);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const previous = document.title;
    document.title = copy.steps[step] + " | " + copy.start + " | ASTRAQ";
    return () => { document.title = previous; };
  }, [copy, step]);

  function changeStep(next: 0 | 1) {
    if (next === 1 && !agreed) return;
    setStep(next);
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="supplier-page supplier-application">
      <header className="application-masthead">
        <div className="supplier-header-inner application-bar">
          <HeaderLogo href={ASTRAQ_HOME_URL} />
          <h1>{copy.registrationTitle}</h1>
          <ol className="application-steps" aria-label={copy.start}>
            {copy.steps.map((label, index) => (
              <li key={index} aria-current={index === step ? "step" : undefined}>
                <span aria-hidden="true">0{index + 1}</span>
                {label}
              </li>
            ))}
          </ol>
          <LanguageSwitcher />
        </div>
      </header>
      <main className="application-main">
        {session?.local && <p className="sa-trial">{supplierAuthCopy[locale].trial}</p>}
        {step === 0 ? (
          <section className="application-card">
            <RegistrationNotice locale={locale} heading={heading} />
            <div className="application-consent">
              <label>
                <input type="checkbox" checked={agreed} onChange={event => setAgreed(event.target.checked)} />
                {copy.agree}
              </label>
              <button type="button" className="supplier-button" disabled={!agreed} onClick={() => changeStep(1)}>
                {copy.next}<ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </section>
        ) : (
          <SupplierCompanyForm
            locale={locale}
            local={!!session?.local}
            heading={heading}
            initial={draft}
            onBack={details => {
              setDraft(details);
              changeStep(0);
            }}
          />
        )}
      </main>
    </div>
  );
}
