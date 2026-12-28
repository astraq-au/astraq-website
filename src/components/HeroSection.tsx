import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useLanguage, type Language } from "../i18n/LanguageContext";
import { aiNavigationLinks } from "../lib/aiNavigation";
import { SHOW_AI_CONTENT } from "../siteConfig";

const heroText: Record<Language, {
  title: string;
  intro: string;
  explore: string;
  about: string;
  trucks: string;
  energy: string;
  pause: string;
  play: string;
}> = {
  zh: {
    title: "重塑未来",
    intro: "为商用运输打造重型卡车与清洁能源系统。",
    explore: "探索产品", about: "了解 ASTRAQ", trucks: "重型卡车", energy: "清洁能源",
    pause: "暂停背景视频", play: "播放背景视频",
  },
  en: {
    title: "Redefining Future",
    intro: "Heavy trucks and clean energy systems for commercial transport.",
    explore: "Explore products", about: "About ASTRAQ", trucks: "Heavy trucks", energy: "Clean energy",
    pause: "Pause background video", play: "Play background video",
  },
  es: {
    title: "Redefiniendo el Futuro",
    intro: "Camiones pesados y sistemas de energía limpia para el transporte comercial.",
    explore: "Explorar productos", about: "Sobre ASTRAQ", trucks: "Camiones pesados", energy: "Energía limpia",
    pause: "Pausar vídeo", play: "Reproducir vídeo",
  },
  ar: {
    title: "إعادة تعريف المستقبل",
    intro: "شاحنات ثقيلة وأنظمة طاقة نظيفة للنقل التجاري.",
    explore: "استكشف المنتجات", about: "عن ASTRAQ", trucks: "الشاحنات الثقيلة", energy: "الطاقة النظيفة",
    pause: "إيقاف الفيديو مؤقتًا", play: "تشغيل الفيديو",
  },
  fr: {
    title: "Redéfinir l'Avenir",
    intro: "Poids lourds et systèmes d’énergie propre pour le transport commercial.",
    explore: "Explorer les produits", about: "À propos d’ASTRAQ", trucks: "Poids lourds", energy: "Énergie propre",
    pause: "Mettre en pause", play: "Lire la vidéo",
  },
  pt: {
    title: "Redefinindo o Futuro",
    intro: "Caminhões pesados e sistemas de energia limpa para o transporte comercial.",
    explore: "Explorar produtos", about: "Sobre a ASTRAQ", trucks: "Caminhões pesados", energy: "Energia limpa",
    pause: "Pausar vídeo", play: "Reproduzir vídeo",
  },
  vi: {
    title: "Định Nghĩa Lại Tương Lai",
    intro: "Xe tải hạng nặng và hệ thống năng lượng sạch cho vận tải thương mại.",
    explore: "Khám phá sản phẩm", about: "Về ASTRAQ", trucks: "Xe tải", energy: "Năng lượng sạch",
    pause: "Tạm dừng video", play: "Phát video",
  },
};

function HeroArrow() {
  return (
    <svg className="home-arrow" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M0 14.75h4v2.5H0zm7 0h11.25L10.5 7H14l9 9-9 9h-3.5l7.75-7.75H7z" />
      <path d="M18 7h4.5l9 9-9 9H18l9-9z" fill="var(--arrow-tip)" />
    </svg>
  );
}

export default function HeroSection() {
  const { language, isRTL } = useLanguage();
  const copy = heroText[language];
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const shortcuts = [
    { href: "#products", title: copy.trucks },
    { href: "#energy", title: copy.energy },
    ...(SHOW_AI_CONTENT ? aiNavigationLinks.map(item => ({
      href: item.href, title: item.labels[language],
    })) : []),
  ];

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    player.setAttribute("webkit-playsinline", "true");
    player.setAttribute("x5-playsinline", "true");
    player.muted = true;
    player.defaultMuted = true;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pauseIfNeeded = () => {
      if (motion.matches) player.pause();
    };
    if (!motion.matches) player.play().catch(() => setPlaying(false));
    motion.addEventListener("change", pauseIfNeeded);
    return () => motion.removeEventListener("change", pauseIfNeeded);
  }, []);

  function toggleVideo() {
    const player = video.current;
    if (!player) return;
    if (player.paused) player.play().catch(() => setFailed(true));
    else player.pause();
  }

  return (
    <section id="home" className="home-hero" aria-labelledby="home-title">
      <video
        ref={video}
        className="home-film"
        muted loop playsInline preload="metadata" poster="/hero-poster.png?v=74a383a5"
        src={SHOW_AI_CONTENT ? "/hero-video.mp4?v=eb2fd705" : "/hero-video-no-ai.mp4"}
        aria-hidden="true"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
        hidden={failed}
      />
      <div className="home-wrap home-hero-inner" dir={isRTL ? "rtl" : "ltr"}>
        <div className="home-hero-copy">
          <h1 id="home-title">{copy.title}</h1>
          <p>{copy.intro}</p>
          <div className="home-hero-actions">
            <a href="#products" className="home-hero-explore">
              <span>{copy.explore}</span><HeroArrow />
            </a>
            <a href="/about">
              <span>{copy.about}</span><HeroArrow />
            </a>
          </div>
        </div>
        <div className="home-hero-foot">
          <ul className="home-shortcuts">
            {shortcuts.map(item => (
              <li key={item.href}>
                <a href={item.href}><span>{item.title}</span><HeroArrow /></a>
              </li>
            ))}
          </ul>
          {!failed && (
            <button type="button" className="home-play" onClick={toggleVideo} aria-label={playing ? copy.pause : copy.play}>
              {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
