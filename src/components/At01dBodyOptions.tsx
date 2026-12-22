import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { at01dBodies, at01dCopy as copy } from "../i18n/at01dBodies";
import "./At01dBodyOptions.css";

export default function At01dBodyOptions() {
  const { language, isRTL } = useLanguage();
  const [index, setIndex] = useState(0);
  const active = at01dBodies[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const section = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (window.location.hash === "#body-options") section.current?.scrollIntoView();
  }, []);

  function step(direction: number) {
    setIndex(current => (current + direction + at01dBodies.length) % at01dBodies.length);
  }

  return (
    <section id="body-options" ref={section} aria-labelledby="body-heading" className="at01d-bodies">
      <div className="w-full max-w-[96vw] 2xl:max-w-[1900px] mx-auto px-5 sm:px-8 lg:px-14 xl:px-20 2xl:px-28">
        <p className="at01d-eyebrow"><bdi dir="ltr">AT01D 8×4</bdi></p>
        <h2 id="body-heading">{copy.heading[language]}</h2>
        <div className="at01d-body-grid">
          {at01dBodies.map((body, position) => (
            <figure key={body.image.src}>
              <button
                type="button"
                aria-label={`${copy.enlarge[language]} · ${body.name[language]}`}
                aria-haspopup="dialog"
                onClick={() => {
                  setIndex(position);
                  dialog.current?.showModal();
                }}
              >
                <img src={body.image.preview} alt={`ASTRAQ AT01D 8×4 ${body.name[language]}`} width="800" height="600" loading="lazy" />
                <Maximize2 size={34} aria-hidden="true" />
              </button>
              <figcaption>
                <h3>{body.name[language]}</h3>
                <p>{body.description[language]}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="at01d-image-note">{copy.imageNote[language]}</p>
      </div>
      <dialog
        className="at01d-gallery"
        ref={dialog}
        aria-labelledby="body-image-heading"
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={event => {
          if (event.key === "ArrowLeft") step(isRTL ? 1 : -1);
          if (event.key === "ArrowRight") step(isRTL ? -1 : 1);
        }}
      >
        <div>
          <button type="button" className="at01d-gallery-close" aria-label={copy.close[language]} onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" />
          </button>
          <img key={active.image.src} src={active.image.src} alt={`ASTRAQ AT01D 8×4 ${active.name[language]}`} width="1448" height="1086" loading="lazy" />
          <div className="at01d-gallery-bar">
            <button type="button" aria-label={copy.previous[language]} onClick={() => step(-1)}><ArrowLeft aria-hidden="true" /></button>
            <p id="body-image-heading" aria-live="polite" aria-atomic="true">
              {active.name[language]} <bdi dir="ltr">{index + 1} / {at01dBodies.length}</bdi>
            </p>
            <button type="button" aria-label={copy.next[language]} onClick={() => step(1)}><ArrowRight aria-hidden="true" /></button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
