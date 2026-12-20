import { useEffect, useRef, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { ArrowUpRight, Mail, MessageSquareText, Scale } from "lucide-react";
import SupplierHeader from "../components/SupplierHeader";
import { useLanguage } from "../i18n/LanguageContext";
import { supplierCopy } from "../i18n/supplier";
import { newSupplierLink, supplierLabels } from "../lib/aboutNavigation";
import { STORE_ENQUIRY_EMAIL } from "../lib/storeEnquiry";
import "./SupplierRegistration.css";

const sections = [
  { key: "principles", icon: Scale },
  { key: "feedback", icon: MessageSquareText },
] as const;

export default function SupplierRegistration() {
  const { language } = useLanguage();
  const copy = supplierCopy[language === "zh" ? "zh" : "en"];
  const title = supplierLabels[language];
  const [section, setSection] = useState("principles");
  const tabList = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.title;
    document.title = title + " | ASTRAQ";
    return () => { document.title = previous; };
  }, [title]);

  function navigate(destination: string) {
    setSection(destination);
    requestAnimationFrame(() => {
      tabList.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
      tabList.current?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <div className="supplier-page">
      <SupplierHeader onNavigate={navigate} />
      <main>
        <header className="supplier-hero">
          <img src="/images/supplier/at01d-at01e-port.webp" alt="" width={1881} height={836} fetchPriority="high" />
          <div className="supplier-wrap">
            <h1>{title}</h1>
            <p>{copy.introduction}</p>
            <a className="supplier-button" {...newSupplierLink}>
              {copy.start}<ArrowUpRight size={21} aria-hidden="true" />
            </a>
          </div>
        </header>

        <Tabs.Root value={section} onValueChange={setSection}>
          <Tabs.List ref={tabList} className="supplier-tabs supplier-wrap" aria-label={title}>
            {sections.map(({ key, icon: Icon }) => (
              <Tabs.Trigger key={key} value={key}>
                <Icon size={24} strokeWidth={1.7} aria-hidden="true" />
                {copy[key]}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          <Tabs.Content value="principles" className="supplier-panel supplier-wrap">
            <h2>{copy.principles}</h2>
            <dl className="supplier-standards">
              {copy.standards.map(([name, description]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
          </Tabs.Content>

          <Tabs.Content value="feedback" className="supplier-panel supplier-wrap">
            <h2>{copy.contact}</h2>
            <div>
              <p>{copy.message}</p>
              <a href={"mailto:" + STORE_ENQUIRY_EMAIL}>
                <Mail size={20} aria-hidden="true" />{STORE_ENQUIRY_EMAIL}
              </a>
            </div>
          </Tabs.Content>
        </Tabs.Root>
      </main>
    </div>
  );
}
