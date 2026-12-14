import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Mail, MapPin } from "lucide-react";
import Footer from "../components/Footer";
import { useLanguage } from "../i18n/LanguageContext";
import { privacyCopy } from "../i18n/privacy";
import { documentLabels } from "../lib/siteDocuments";
import { STORE_ENQUIRY_EMAIL } from "../lib/storeEnquiry";
import "./Privacy.css";

const updated = "2026-12-14";
const complaintsUrl = "https://www.oaic.gov.au/privacy/privacy-complaints/lodge-a-privacy-complaint-with-us";

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a className="privacy-link" href={href} target="_blank" rel="noopener noreferrer">
      {children}<ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}

export default function Privacy() {
  const { language, isRTL } = useLanguage();
  const title = documentLabels[language].privacy;
  const copy = privacyCopy[language];
  const sections = Object.entries(copy.sections);
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(0);
  const article = useRef<HTMLElement>(null);
  const date = new Intl.DateTimeFormat(language === "en" ? "en-AU" : language, {
    dateStyle: "long", timeZone: "UTC",
  }).format(new Date(updated));

  useEffect(() => {
    const previous = document.title;
    document.title = title + " | ASTRAQ";
    return () => { document.title = previous; };
  }, [title]);

  useEffect(() => {
    const items = Array.from(article.current?.querySelectorAll("section") ?? []);
    if (!items.length) return;
    // The route loads asynchronously, after the browser's initial anchor lookup.
    items.find(item => "#" + item.id === window.location.hash)?.scrollIntoView();
    const trackSection = () => {
      const top = parseFloat(getComputedStyle(items[0]).scrollMarginTop) + 8;
      // On tall screens the final heading can never reach the navigation bar.
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const index = atEnd ? items.length - 1 : items.findLastIndex(item => item.getBoundingClientRect().top <= top);
      setActive(Math.max(index, 0));
    };
    trackSection();
    window.addEventListener("scroll", trackSection, { passive: true });
    window.addEventListener("resize", trackSection);
    return () => {
      window.removeEventListener("scroll", trackSection);
      window.removeEventListener("resize", trackSection);
    };
  }, [language]);

  return (
    <div className="privacy-page">
      <main dir={isRTL ? "rtl" : "ltr"}>
        <header className="privacy-header">
          <div className="privacy-container">
            <p>{copy.updated} <time dateTime={updated}>{date}</time></p>
            <h1>{title}</h1>
            <p>{copy.introduction}</p>
          </div>
        </header>

        <div className="privacy-container privacy-layout">
          <nav className="privacy-index" aria-label={copy.contents}>
            <h2>{copy.contents}</h2>
            <button type="button" onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded} aria-controls="policy-sections">
              {copy.contents}<ChevronDown size={19} aria-hidden="true" />
            </button>
            <ol id="policy-sections" data-expanded={expanded}>
              {sections.map(([key, [heading]], index) => (
                <li key={key}>
                  <a href={"#section-" + (index + 1)} aria-current={active === index ? "location" : undefined}
                    onClick={() => setExpanded(false)}>
                    <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    {heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article ref={article} className="privacy-text">
            {sections.map(([key, [heading, ...paragraphs]], index) => (
              <section key={key} id={"section-" + (index + 1)} tabIndex={-1}>
                <h2>
                  <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  {heading}
                </h2>
                {paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
                {key === "retention" && (
                  <>
                    <dl className="privacy-retention">
                      {copy.records.map(([record, handling]) => (
                        <div key={record}>
                          <dt>{record}</dt>
                          <dd>{handling}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="privacy-sources">
                      <SourceLink href="https://formsubmit.co/documentation">{copy.formSubmitLink}</SourceLink>
                      <SourceLink href="https://resend.com/security">{copy.resendLink}</SourceLink>
                    </div>
                  </>
                )}
                {key === "complaints" && <SourceLink href={complaintsUrl}>{copy.complaintsLink}</SourceLink>}
                {key === "contact" && (
                  <address>
                    <a className="privacy-link" dir="ltr" href={"mailto:" + STORE_ENQUIRY_EMAIL}>
                      <Mail size={18} aria-hidden="true" />{STORE_ENQUIRY_EMAIL}
                    </a>
                    <span lang="en-AU" dir="ltr">
                      <MapPin size={18} aria-hidden="true" />
                      Suite 2, Level 50, 525 Collins Street, Melbourne VIC 3000, Australia
                    </span>
                  </address>
                )}
              </section>
            ))}
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
}
