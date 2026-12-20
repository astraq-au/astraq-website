import { useRef, useState } from "react";
import * as Nav from "@radix-ui/react-navigation-menu";
import { ChevronDown, Menu, ShieldCheck, UserRound, X } from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "../i18n/LanguageContext";
import { useHeaderScroll } from "../hooks/useHeaderScroll";
import { supplierCopy } from "../i18n/supplier";
import { ASTRAQ_HOME_URL } from "../lib/aboutNavigation";
import { WORKSPACE_PATH } from "../lib/supplierClient";
import { SupplierAuthDialog, useSupplierSession } from "./SupplierAuth";
import { STORE_ENQUIRY_EMAIL, STORE_ENQUIRY_PAGE_URL } from "../lib/storeEnquiry";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";

type Topic = keyof typeof supplierCopy.en.help | "login" | "reset";
type Section = "principles" | "feedback";

function initialDialog(): Topic | null {
  const query = new URLSearchParams(window.location.search);
  if (query.get("reset") === "1") return "reset";
  if (query.get("login") === "1") return "login";
  return null;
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

  function showHelp(key: Topic) {
    closeMenu();
    setTopic(key);
  }

  function closeDialog() {
    setTopic(null);
    if (initialDialog()) {
      const url = new URL(window.location.href);
      url.searchParams.delete("login");
      url.searchParams.delete("reset");
      window.history.replaceState(window.history.state, "", url);
    }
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
            {!session?.user && <Nav.Item><button onClick={() => showHelp("reset")}>{nav.forgot}</button></Nav.Item>}
          </Nav.List>
        </Nav.Root>
        <div className="supplier-tools">
          <button onClick={() => session?.user ? window.location.assign(WORKSPACE_PATH) : showHelp("login")}>
            {session?.user?.role === "admin" ? <><ShieldCheck size={18} aria-hidden="true" />{nav.admin}</>
              : <><UserRound size={18} aria-hidden="true" />{session?.user ? nav.workspace : nav.account}</>}
          </button>
          <LanguageSwitcher />
          <button ref={toggle} className="supplier-toggle" aria-label={mobileOpen ? nav.close : nav.menu}
            aria-controls="supplier-nav" aria-expanded={mobileOpen}
            onClick={toggleMenu}>
            {mobileOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
      <Dialog open={topic !== null} onOpenChange={open => { if (!open) closeDialog(); }}>
        {topic === "login" || topic === "reset" ? (
          <SupplierAuthDialog initial={topic} locale={locale} local={!!session?.local} />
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
