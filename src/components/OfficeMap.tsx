import { Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as Popover from "@radix-ui/react-popover";
import { ExternalLink, LocateFixed, Mail, X } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { mountOfficeMap } from "../lib/googleOfficeMap";
import { STORE_ENQUIRY_EMAIL } from "../lib/storeEnquiry";
import { MELBOURNE_ADDRESS } from "../siteConfig";
import "./OfficeMap.css";

const melbourne = {
  // City of Melbourne building data, Rialto, 525 Collins St (property 102104).
  location: { lat: -37.81866186, lng: 144.957536059 },
  contact: "Lawrence Lee",
  email: STORE_ENQUIRY_EMAIL,
};
const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || "";
const googleMapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(MELBOURNE_ADDRESS + ", Australia");

function ContactDetails({ pin = false }: { pin?: boolean }) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const title = zh ? "墨尔本联系方式" : "Melbourne contact details";
  return (
    <Popover.Root>
      {pin ? (
        <Popover.Trigger className="office-pin" aria-label={title} title={title}>
          <span className="office-mark" aria-hidden="true" />
        </Popover.Trigger>
      ) : (
        <Popover.Trigger className="office-contact-trigger">
          <Mail size={18} aria-hidden="true" />{title}
        </Popover.Trigger>
      )}
      <Popover.Portal>
        <Popover.Content
          className="office-contact"
          aria-label={title}
          side={pin ? "top" : "bottom"}
          updatePositionStrategy={pin ? "always" : "optimized"}
          sideOffset={6}
          collisionPadding={{ top: 90, left: 12, right: 12, bottom: 12 }}
          hideWhenDetached
        >
          <h3>ASTRAQ · {zh ? "墨尔本" : "Melbourne"}</h3>
          <Popover.Close className="office-close" aria-label={zh ? "关闭联系方式" : "Close contact details"}>
            <X size={20} aria-hidden="true" />
          </Popover.Close>
          <dl>
            <dt>{zh ? "地址：" : "Address:"}</dt>
            <dd lang="en-AU">
              {MELBOURNE_ADDRESS.split(", ").map((part, index) => (
                <Fragment key={part}>
                  {index > 0 && ", "}<span className="inline-block">{part}</span>
                </Fragment>
              ))}
            </dd>
            <dt>{zh ? "联系人：" : "Contact:"}</dt>
            <dd lang="en">{melbourne.contact}</dd>
            <dt>{zh ? "邮箱：" : "Email:"}</dt>
            <dd><a href={`mailto:${melbourne.email}`}>{melbourne.email}</a></dd>
          </dl>
          <a className="office-directions" href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
            {zh ? "在 Google 地图中打开" : "Open in Google Maps"}
            <ExternalLink size={15} aria-hidden="true" />
          </a>
          <Popover.Arrow width={20} height={10} fill="white" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

type Marker = { element: HTMLElement; recenter: () => void };

export default function OfficeMap() {
  const zh = useLanguage().language === "zh";
  const container = useRef<HTMLDivElement>(null);
  const [provider, setProvider] = useState<"google" | "open" | "offline">(mapsKey ? "google" : "open");
  const [marker, setMarker] = useState<Marker | null>(null);
  const recenter = zh ? "定位到墨尔本办公室" : "Centre on the Melbourne office";

  useEffect(() => {
    const host = container.current;
    if (!host || provider === "offline") return;
    let disposed = false;
    let unmount: (() => void) | undefined;
    const ready = (element: HTMLElement, recenter: () => void) => {
      if (!disposed) setMarker({ element, recenter });
    };
    const fail = () => {
      if (disposed) return;
      setMarker(null);
      setProvider(provider === "google" ? "open" : "offline");
    };
    const observer = new IntersectionObserver(entries => {
      if (disposed || !entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (provider === "google") {
        unmount = mountOfficeMap(host, mapsKey, melbourne.location, ready, fail);
      } else {
        import("../lib/openOfficeMap").then(({ mountOpenOfficeMap }) => {
          if (!disposed) unmount = mountOpenOfficeMap(host, melbourne.location, zh, ready, fail);
        }).catch(fail);
      }
    });
    observer.observe(host);
    return () => {
      disposed = true;
      observer.disconnect();
      unmount?.();
    };
  }, [provider, zh]);

  return (
    <>
      <ContactDetails />
      <div className="office-map" role="region" aria-label={zh ? "墨尔本办公室地图" : "Melbourne office map"}>
        {provider === "offline" ? (
          <div className="office-map-fallback">
            <ContactDetails pin />
            <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">{MELBOURNE_ADDRESS}</a>
          </div>
        ) : (
          <div key={provider} ref={container} className="office-map-view" />
        )}
        {marker && (
          <>
            {createPortal(<ContactDetails pin />, marker.element)}
            <button type="button" className="office-recenter" aria-label={recenter}
              title={recenter} onClick={marker.recenter}>
              <LocateFixed size={20} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </>
  );
}
