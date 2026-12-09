import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import Footer from "../components/Footer";
import { useLanguage } from "../i18n/LanguageContext";
import { intelligentDrivingCopy } from "../i18n/intelligentDriving";
import { drivingTechnicalCopy } from "../i18n/drivingTechnical";
import { drivingEditorialCopy } from "../i18n/drivingEditorial";
import { AT01E_MEDIA } from "../lib/at01eMedia";
import "./IntelligentDriving.css";

const models = [
  {
    code: "AT01E",
    image: AT01E_MEDIA.studio,
    imageSmall: AT01E_MEDIA.studioSmall,
    width: AT01E_MEDIA.width,
    height: AT01E_MEDIA.height,
    subject: AT01E_MEDIA.subject,
  },
  {
    code: "EPM1",
    image: "/images/intelligent-driving/epm1-studio.webp",
    imageSmall: "/images/intelligent-driving/epm1-studio-800.webp",
    width: 1306,
    height: 979,
    subject: { x: 14, y: 50, width: 1292, height: 818 },
  },
];
const environments = [
  { image: "port-context-v2", author: "Christian Lue", url: "https://unsplash.com/photos/GeaNU1H5dyo" },
  { image: "quarry-context", author: "Aleksandr Galichkin", url: "https://unsplash.com/photos/ZCsAkC4TnGw" },
  { image: "logistics-context", author: "Matthew Jackson", url: "https://unsplash.com/photos/SJGC3NNOqU4" },
];
const stageCodes = ["DRIVER ASSISTANCE", "DEFINED OPERATIONS", "FULL AUTONOMY"];
const safetyCodes = ["FCW/AEB", "LDW", "BSW", "DMS"];

export default function IntelligentDriving() {
  const { language, isRTL } = useLanguage();
  const copy = intelligentDrivingCopy[language];
  const technical = drivingTechnicalCopy[language];
  const editorial = drivingEditorialCopy[language];
  const [modelIndex, setModelIndex] = useState<0 | 1>(1);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const model = models[modelIndex];
  const platform = technical.platforms[modelIndex];
  const scenario = copy.scenarios[scenarioIndex];
  const environment = environments[scenarioIndex];
  const imageBase = "/images/intelligent-driving/";

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${copy.hero} | ASTRAQ`;
    return () => { document.title = previousTitle; };
  }, [copy.hero]);

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  return (
    <div className="driving-page" lang={language} dir={isRTL ? "rtl" : "ltr"}>
      <main>
        <section className="driving-hero" aria-labelledby="driving-title">
          <div className="driving-container driving-hero-layout">
            <div className="driving-hero-copy">
              <p className="driving-eyebrow" lang="en">ASTRAQ / INTELLIGENT DRIVING</p>
              <h1 id="driving-title">{copy.hero}</h1>
              <p className="driving-hero-scope">{copy.intro}</p>
              <p className="driving-hero-intro">{copy.roadmapIntro}</p>
              <span className="driving-status">{copy.planning}</span>
              <a className="driving-text-link" href="#driving-roadmap">{copy.explore}<ArrowDown size={17} aria-hidden="true" /></a>
            </div>
            <div className="driving-model-showcase">
              <div className="driving-model-tabs" role="group" aria-label={technical.platformsTitle}>
                {([1, 0] as const).map(index => (
                  <button type="button" key={models[index].code} aria-pressed={modelIndex === index} aria-controls="driving-model-detail" onClick={() => setModelIndex(index)}>{technical.platforms[index].title}</button>
                ))}
              </div>
              <figure id="driving-model-detail" className="driving-model-figure">
                <div className="driving-model-canvas">
                  <div className="driving-model-artwork" style={{ aspectRatio: `${model.subject.width} / ${model.subject.height}` }}>
                    <img src={model.image} srcSet={`${model.imageSmall} 800w, ${model.image} ${model.width}w`} sizes="(min-width: 1100px) 52vw, (min-width: 768px) 58vw, calc(100vw - 40px)" alt={`${model.code} · ${platform.title} · ${copy.imageNote}`} width={model.width} height={model.height} fetchPriority="high" style={{ width: `${model.width / model.subject.width * 100}%`, left: `${-model.subject.x / model.subject.width * 100}%`, top: `${-model.subject.y / model.subject.height * 100}%` }} />
                  </div>
                </div>
                <figcaption aria-live="polite">
                  <div className="driving-model-identity"><strong dir="ltr">{model.code}</strong><span>{platform.uses}</span></div>
                  <p>{editorial.modelNote}</p>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <nav id="driving-roadmap" className="driving-roadmap" aria-label={copy.roadmap}>
          <div className="driving-container">
            <div className="driving-roadmap-heading"><p className="driving-eyebrow">{copy.roadmap}</p><h2>{copy.roadmapTitle}</h2></div>
            <ol>
              {copy.stages.map((stage, index) => (
                <li key={stage.title}><a href={`#driving-stage-${index + 1}`}>
                  <span className="driving-route-number" dir="ltr">0{index + 1}</span>
                  <div><h3>{stage.title}</h3><p>{editorial.overview[index]}</p></div>
                  <ArrowDown size={18} aria-hidden="true" />
                </a></li>
              ))}
            </ol>
          </div>
        </nav>

        <section id="driving-stage-1" className="driving-stage driving-assistance" aria-labelledby="driving-stage-1-title">
          <div className="driving-container">
            <header className="driving-stage-heading">
              <p className="driving-section-index" lang="en"><span>01</span>{stageCodes[0]}</p>
              <div><h2 id="driving-stage-1-title">{copy.stages[0].title}</h2><span className="driving-status">{copy.planning}</span></div>
            </header>
            <div className="driving-section-intro"><h3>{copy.stages[0].subtitle}</h3></div>
            <div className="driving-core-functions" aria-label={editorial.coreTitle}>
              {technical.modes.map((mode, index) => (
                <article key={mode.title}><span className="driving-function-code" dir="ltr">{index === 0 ? "ACC" : "LCC"}</span><div><h3>{mode.title}</h3><p>{mode.body}</p></div></article>
              ))}
            </div>
            <div className="driving-safety">
              <h3 className="driving-safety-heading">{technical.safetyTitle}</h3>
              <ul>{technical.safety.map((item, index) => <li key={item.title}><span dir="ltr">{safetyCodes[index]}</span><div><h4>{item.title}</h4><p>{item.body}</p></div></li>)}</ul>
            </div>
            <p className="driving-driver-note">{copy.driverNote}</p>
          </div>
        </section>

        <section id="driving-stage-2" className="driving-stage driving-operations" aria-labelledby="driving-stage-2-title">
          <div className="driving-container">
            <header className="driving-stage-heading">
              <p className="driving-section-index" lang="en"><span>02</span>{stageCodes[1]}</p>
              <div><h2 id="driving-stage-2-title">{copy.stages[1].title}</h2><span className="driving-status">{copy.planning}</span></div>
            </header>
            <div className="driving-section-intro"><h3>{copy.stages[1].subtitle}</h3><p>{copy.stages[1].body}</p></div>
            <div className="driving-scenario-layout">
              <figure className="driving-context-figure">
                <img src={`${imageBase}${environment.image}.webp`} srcSet={`${imageBase}${environment.image}-800.webp 800w, ${imageBase}${environment.image}.webp 1800w`} sizes="(min-width: 768px) 55vw, calc(100vw - 40px)" alt={`${scenario.title} · ${editorial.environmentNote}`} width={1800} height={1125} loading="lazy" />
                <figcaption>{editorial.environmentNote}<span aria-hidden="true"> / </span><a href={environment.url} target="_blank" rel="noopener noreferrer">{environment.author} / Unsplash</a></figcaption>
              </figure>
              <div className="driving-scenario-content">
                <div className="driving-scenario-tabs" role="group" aria-label={copy.scenariosLabel}>
                  {copy.scenarios.map((item, index) => <button key={item.title} type="button" aria-pressed={scenarioIndex === index} aria-controls="driving-scenario-detail" onClick={() => setScenarioIndex(index)}>{item.title}</button>)}
                </div>
                <div id="driving-scenario-detail" className="driving-scenario-detail" aria-live="polite">
                  <h3>{scenario.title}</h3>
                  <div className="driving-scenario-route"><span>{scenario.from}</span><ArrowRight size={17} aria-hidden="true" /><span>{scenario.to}</span></div>
                  <p>{scenario.body}</p>
                </div>
                <div className="driving-odd-note"><h4><span dir="ltr">ODD</span>{editorial.oddTitle}</h4><p>{editorial.oddBody}</p></div>
              </div>
            </div>
          </div>
        </section>

        <section id="driving-stage-3" className="driving-stage driving-vision" aria-labelledby="driving-stage-3-title">
          <div className="driving-container">
            <header className="driving-stage-heading">
              <p className="driving-section-index" lang="en"><span>03</span>{stageCodes[2]}</p>
              <div><h2 id="driving-stage-3-title">{copy.stages[2].title}</h2><span className="driving-status">{copy.longTerm}</span></div>
            </header>
            <div className="driving-vision-layout">
              <div className="driving-vision-intro"><h3>{copy.stages[2].subtitle}</h3><p>{copy.stages[2].body}</p></div>
              <aside className="driving-cabin-target"><h3>{copy.noWheel}</h3><p>{editorial.cabinBody}</p></aside>
            </div>
            <div className="driving-research"><h3>{technical.researchTitle}</h3><ol>{technical.research.map((item, index) => <li key={item}><span dir="ltr">0{index + 1}</span><h4>{item}</h4></li>)}</ol></div>
          </div>
        </section>

        <section className="driving-contact">
          <div className="driving-container">
            <div><p className="driving-eyebrow" lang="en">ASTRAQ / TECHNOLOGY ROADMAP</p><h2>{copy.ctaTitle}</h2><p>{copy.ctaBody}</p></div>
            <a className="driving-button" href="/store?product=intelligent-driving">{copy.contact}<ArrowRight size={18} aria-hidden="true" /></a>
            <p className="driving-planning-note">{copy.planningNote}</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
