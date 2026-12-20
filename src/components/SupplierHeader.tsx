import { useRef, useState } from "react";
import * as Nav from "@radix-ui/react-navigation-menu";
import { Building2, ChevronDown, Menu, ShieldCheck, UserRound, X } from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "../i18n/LanguageContext";
import { useHeaderScroll } from "../hooks/useHeaderScroll";
import { supplierCopy } from "../i18n/supplier";
import { ASTRAQ_HOME_URL, readSupplierAccess, type SupplierAccess } from "../lib/aboutNavigation";
import { WORKSPACE_PATH } from "../lib/supplierClient";
import { SupplierAuthDialog, useSupplierSession } from "./SupplierAuth";
import { STORE_ENQUIRY_EMAIL, STORE_ENQUIRY_PAGE_URL } from "../lib/storeEnquiry";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";

type Topic = keyof typeof supplierCopy.en.help | SupplierAccess;
type Section = "principles" | "feedback";

function initialDialog(): Topic | null {
  return readSupplierAccess(new URLSearchParams(window.location.search));
}

export default function SupplierHeader({ onNavigate }: { onNavigate: (section: Section) => void }) {
  const { language } = useLanguage();
  const locale = language === "zh" ? "zh" : "en";
  const copy = supplierCopy[locale];
  const session = useSupplierSession();
  const { nav } = copy;
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useHeaderScroll();
  const [submenu, setSubmenu] = useState("");
  const [topic, setTopic] = useState<Topic | null>(initialDialog);
  const toggle = useRef<HTMLButtonElement>(null);
  const navRoot = useRef<HTMLElement>(null);

  function toggleMenu() {
    if (mobileOpen) return closeMenu();
    setMobileOpen(true);
    requestAnimationFrame(() => navRoot.current?.querySelector("button")?.focus({ preventScroll: true }));
  }

  function preventMobileHover(event: React.PointerEvent) {
    if (mobileOpen) event.preventDefault();
  }

  function closeMenu() {
    setMobileOpen(false);
    setSubmenu("");
  }

  function navigate(section: Section) {
    closeMenu();
    setTopic(null);
    onNavigate(section);
  }

  function showHelp(key: keyof typeof copy.help) {
    closeMenu();
    setTopic(key);
  }

  function changeAccess(access: SupplierAccess | null) {
    closeMenu();
    setTopic(access);
    const url = new URL(window.location.href);
    url.searchParams.delete("login");
    url.searchParams.delete("reset");
    if (access) url.searchParams.set(access.mode, access.role);
    window.history.replaceState(window.history.state, "", url);
  }

  function closeDialog() {
    if (topic && typeof topic === "object") changeAccess(null);
    else setTopic(null);
  }

  return (
    <header className="supplier-header home-nav transition-colors duration-200" data-solid={scrolled || mobileOpen || !!submenu}>
      <div className="supplier-bar"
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
        <a href={ASTRAQ_HOME_URL} className="supplier-logo"><img src="/astraq-logo.png" alt="ASTRAQ" /></a>
        <Nav.Root ref={navRoot} className="supplier-nav" id="supplier-nav" aria-label={nav.portal}
          orientation={mobileOpen ? "vertical" : "horizontal"}
          data-expanded={mobileOpen} value={submenu} onValueChange={setSubmenu}>
          <Nav.List className="supplier-links">
            <Nav.Item><button onClick={() => navigate("principles")}>{nav.policy}</button></Nav.Item>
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
          ) : <>
            <button className="supplier-access" aria-haspopup="dialog"
              onClick={() => changeAccess({ mode: "login", role: "supplier" })}>
              <Building2 size={18} aria-hidden="true" />{nav.supplierLogin}
            </button>
            <button className="supplier-access" aria-haspopup="dialog"
              onClick={() => changeAccess({ mode: "login", role: "admin" })}>
              <ShieldCheck size={18} aria-hidden="true" />{nav.adminLogin}
            </button>
            <button className="supplier-access-compact" aria-haspopup="dialog"
              onClick={() => changeAccess({ mode: "login", role: "supplier" })}>
              <UserRound size={18} aria-hidden="true" />{nav.account}
            </button>
          </>}
          <LanguageSwitcher />
          <button ref={toggle} className="supplier-toggle" aria-label={mobileOpen ? nav.close : nav.menu}
            aria-controls="supplier-nav" aria-expanded={mobileOpen}
            onClick={toggleMenu}>
            {mobileOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
      <Dialog open={topic !== null} onOpenChange={open => { if (!open) closeDialog(); }}>
        {topic && typeof topic === "object" ? (
          <SupplierAuthDialog access={topic} onAccess={changeAccess} locale={locale} local={!!session?.local} />
        ) : topic && (
          <DialogContent className="supplier-dialog" showCloseButton={false}>
            <DialogClose className="supplier-close" aria-label={nav.close}><X size={20} /></DialogClose>
            <DialogTitle>{nav[topic]}</DialogTitle>
            <DialogDescription>{copy.help[topic]}</DialogDescription>
            <a href={"mailto:" + STORE_ENQUIRY_EMAIL}>{STORE_ENQUIRY_EMAIL}</a>
          </DialogContent>
        )}
      </Dialog>
    </header>
  );
}
