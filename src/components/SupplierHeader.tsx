import { useRef, useState } from "react";
import * as Nav from "@radix-ui/react-navigation-menu";
import { ArrowUpRight, Building2, ChevronDown, FileText, Menu, ShieldCheck, X } from "lucide-react";
import HeaderLogo from "./HeaderLogo";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "../i18n/LanguageContext";
import { useHeaderScroll } from "../hooks/useHeaderScroll";
import { supplierCopy } from "../i18n/supplier";
import { ASTRAQ_HOME_URL, supplierAccessPath, supplierGuides } from "../lib/aboutNavigation";
import { WORKSPACE_PATH } from "../lib/supplierClient";
import { useSupplierSession } from "./SupplierAuth";
import { STORE_ENQUIRY_EMAIL, STORE_ENQUIRY_PAGE_URL } from "../lib/storeEnquiry";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";

type Topic = keyof typeof supplierCopy.en.help;

export default function SupplierHeader() {
  const { language } = useLanguage();
  const locale = language === "zh" ? "zh" : "en";
  const copy = supplierCopy[locale];
  const session = useSupplierSession();
  const { nav } = copy;
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useHeaderScroll();
  const [submenu, setSubmenu] = useState("");
  const [topic, setTopic] = useState<Topic | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const guideButton = useRef<HTMLButtonElement>(null);
  const navRoot = useRef<HTMLElement>(null);

  function toggleMenu() {
    if (mobileOpen) return closeMenu();
    setMobileOpen(true);
    requestAnimationFrame(() => navRoot.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true }));
  }

  function preventMobileHover(event: React.PointerEvent) {
    if (mobileOpen) event.preventDefault();
  }

  function closeMenu() {
    setMobileOpen(false);
    setSubmenu("");
  }

  function showHelp(key: Topic) {
    closeMenu();
    setTopic(key);
  }

  return (
    <header className="supplier-header home-nav transition-colors duration-200" data-solid={scrolled || mobileOpen || !!submenu}>
      <div className="supplier-header-inner supplier-bar"
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
        }}
        onKeyDown={event => {
          if (event.key === "Escape" && mobileOpen && !submenu) {
            closeMenu();
            toggle.current?.focus();
          }
        }}
      >
        <HeaderLogo href={ASTRAQ_HOME_URL} />
        <Nav.Root ref={navRoot} className="supplier-nav" id="supplier-nav" aria-label={nav.portal}
          orientation={mobileOpen ? "vertical" : "horizontal"}
          data-expanded={mobileOpen} value={submenu} onValueChange={setSubmenu}>
          <Nav.List className="supplier-links">
            <Nav.Item>
              <button type="button" ref={guideButton} aria-haspopup="dialog" onClick={() => showHelp("guide")}>
                {nav.guide}
              </button>
            </Nav.Item>
            <Nav.Item>
              <Nav.Trigger onPointerMove={preventMobileHover}>{nav.updates}<ChevronDown size={15} aria-hidden="true" /></Nav.Trigger>
              <Nav.Content className="supplier-dropdown">
                {(["tenders", "recruitment", "notices"] as const).map(key => (
                  <button key={key} onClick={() => showHelp(key)}>{nav[key]}</button>
                ))}
              </Nav.Content>
            </Nav.Item>
            <Nav.Item>
              <Nav.Trigger onPointerMove={preventMobileHover}>{nav.about}<ChevronDown size={15} aria-hidden="true" /></Nav.Trigger>
              <Nav.Content className="supplier-dropdown">
                <a href="/about" target="_blank" rel="noopener noreferrer" onClick={closeMenu}>{nav.company}</a>
                <a href={STORE_ENQUIRY_PAGE_URL} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>{nav.contact}</a>
              </Nav.Content>
            </Nav.Item>
          </Nav.List>
        </Nav.Root>
        <div className="supplier-tools">
          {session?.user ? (
            <button onClick={() => window.location.assign(WORKSPACE_PATH)}>
              {session.user.role === "admin" ? <><ShieldCheck size={18} aria-hidden="true" />{nav.admin}</>
                : <><Building2 size={18} aria-hidden="true" />{nav.workspace}</>}
            </button>
          ) : <div className="supplier-access">
            <a href={supplierAccessPath("supplier")}>
              <Building2 size={18} aria-hidden="true" />{nav.supplierLogin}
            </a>
            <a href={supplierAccessPath("admin")}>
              <ShieldCheck size={18} aria-hidden="true" />{nav.adminLogin}
            </a>
          </div>}
          <LanguageSwitcher />
          <button ref={toggle} className="supplier-toggle" aria-label={mobileOpen ? nav.close : nav.menu}
            aria-controls="supplier-nav" aria-expanded={mobileOpen}
            onClick={toggleMenu}>
            {mobileOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
      <Dialog open={topic !== null} onOpenChange={open => { if (!open) setTopic(null); }}>
        {topic && (
          <DialogContent className="supplier-dialog" showCloseButton={false}
            onCloseAutoFocus={event => {
              if (topic !== "guide") return;
              event.preventDefault();
              const trigger = guideButton.current?.getClientRects().length ? guideButton : toggle;
              trigger.current?.focus({ preventScroll: true });
            }}
          >
            <DialogClose className="supplier-close" aria-label={nav.close}><X size={20} /></DialogClose>
            <DialogTitle>{nav[topic]}</DialogTitle>
            <DialogDescription>{copy.help[topic]}</DialogDescription>
            {topic === "guide" ? (
              <div className="supplier-guide-list">
                {supplierGuides.map(guide => (
                  <a key={guide.language} href={guide.href} lang={guide.language} hrefLang={guide.language}
                    type="application/pdf" target="_blank" rel="noopener noreferrer">
                    <FileText size={22} aria-hidden="true" />
                    <strong>{guide.label}</strong>
                    <span>PDF</span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                ))}
              </div>
            ) : (
              <a href={"mailto:" + STORE_ENQUIRY_EMAIL}>{STORE_ENQUIRY_EMAIL}</a>
            )}
          </DialogContent>
        )}
      </Dialog>
    </header>
  );
}
