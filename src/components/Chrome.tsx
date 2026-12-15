import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Grid2X2,
  HelpCircle,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { useLanguage } from "../content/languageContext";
import { formatNumber } from "../content/format";
import type { ActId, Slide } from "../types";

interface TopbarProps {
  slide: Slide;
  index: number;
  onHome: () => void;
  onOverview: () => void;
  onHelp: () => void;
}

export function Topbar({ slide, index, onHome, onOverview, onHelp }: TopbarProps) {
  const { content, lang, setLanguage } = useLanguage();
  const { ui, acts } = content;
  const act = acts[slide.act];
  return (
    <header className="topbar">
      <button type="button" className="brand" onClick={onHome} aria-label={ui.goToFirst}>
        <span className="brand__mark" aria-hidden="true">{lang === "fa" ? "ا" : "E"}</span>
        <span className="brand__text">
          <strong>{ui.brandA}</strong>
          <em>{ui.brandB}</em>
        </span>
      </button>

      <div className="topbar__act" aria-label={`${ui.actFull} ${slide.act}: ${act.title}`}>
        <span className="topbar__actnum">{ui.act} {slide.act}</span>
        <span className="topbar__acttitle">{act.title}</span>
        <span className="topbar__range">{formatNumber(act.range, lang)}</span>
      </div>

      <div className="topbar__tools">
        <span className="topbar__mode" aria-hidden="true">{ui.minutesShort} · {ui.liveLabel}</span>
        <div className="lang-switch" role="group" aria-label={ui.language}>
          <button type="button" aria-pressed={lang === "fa"} className={lang === "fa" ? "is-active" : ""} onClick={() => setLanguage("fa")} aria-label={ui.choosePersian}>FA</button>
          <span aria-hidden="true">/</span>
          <button type="button" aria-pressed={lang === "en"} className={lang === "en" ? "is-active" : ""} onClick={() => setLanguage("en")} aria-label={ui.chooseEnglish}>EN</button>
        </div>
        <button type="button" className="icon-button" onClick={onOverview} aria-label={ui.slideIndex} title={ui.slideIndex}>
          <Grid2X2 size={17} strokeWidth={1.5} />
        </button>
        <button type="button" className="icon-button" onClick={onHelp} aria-label={ui.keyboardHelp} title={ui.keyboardHelp}>
          <HelpCircle size={18} strokeWidth={1.5} />
        </button>
        <span className="topbar__index" aria-hidden="true">
          {formatNumber(String(index + 1).padStart(2, "0"), lang)} <i>/</i> {formatNumber(content.slides.length, lang)}
        </span>
      </div>
    </header>
  );
}

interface DockProps {
  slide: Slide;
  index: number;
  total: number;
  isFullscreen: boolean;
  onPrev: () => void;
  onNext: () => void;
  onOverview: () => void;
  onHelp: () => void;
  onFullscreen: () => void;
  onArchive: () => void;
}

export function Dock({
  slide,
  index,
  total,
  isFullscreen,
  onPrev,
  onNext,
  onOverview,
  onHelp,
  onFullscreen,
  onArchive,
}: DockProps) {
  const { content, lang } = useLanguage();
  const { ui } = content;
  const progress = ((index + 1) / total) * 100;
  return (
    <footer className="dock">
      <div className="progress" aria-hidden="true">
        <span className="progress__fill" style={{ width: `${progress}%` }} />
        {[7, 14, 21, 29, 35, 42].map((mark) => (
          <span key={mark} className="progress__mark" style={{ insetInlineStart: `${(mark / total) * 100}%` }} />
        ))}
      </div>

      <div className="dock__meta">
        <span className="dock__act">{ui.act} {slide.act}</span>
        <span className="dock__section">{slide.section}</span>
      </div>

      <div className="dock__nav" aria-label={ui.navigation}>
        <button type="button" className="nav-button" onClick={onPrev} disabled={index === 0} aria-label={ui.previous}>
          <ArrowLeft size={18} strokeWidth={1.5} />
        </button>
        <span className="dock__count" aria-label={`${ui.slide} ${formatNumber(index + 1, lang)} ${ui.of} ${formatNumber(total, lang)}`}>
          <strong>{formatNumber(String(index + 1).padStart(2, "0"), lang)}</strong>
          <i>/</i>
          <span>{formatNumber(total, lang)}</span>
        </span>
        <button type="button" className="nav-button" onClick={onNext} disabled={index === total - 1} aria-label={ui.next}>
          <ArrowRight size={18} strokeWidth={1.5} />
        </button>
      </div>

      <div className="dock__tools">
        <button type="button" className="dock-button" onClick={onOverview} aria-label={ui.slideIndex}>
          <Grid2X2 size={16} strokeWidth={1.5} />
          <span>{ui.index}</span>
        </button>
        <button type="button" className="dock-button dock-button--icon" onClick={onArchive} aria-label={ui.archive}>
          <BookOpen size={16} strokeWidth={1.5} />
        </button>
        <button type="button" className="dock-button dock-button--icon" onClick={onHelp} aria-label={ui.keyboardHelp}>
          <HelpCircle size={16} strokeWidth={1.5} />
        </button>
        <button type="button" className="dock-button dock-button--icon" onClick={onFullscreen} aria-label={isFullscreen ? ui.exitFullscreen : ui.enterFullscreen}>
          {isFullscreen ? <Minimize2 size={16} strokeWidth={1.5} /> : <Maximize2 size={16} strokeWidth={1.5} />}
        </button>
      </div>
    </footer>
  );
}

export function ActCurtain({ act }: { act: ActId }) {
  const { content, lang } = useLanguage();
  const meta = content.acts[act];
  return (
    <div className={`act-curtain act-curtain--${act}`} aria-hidden="true">
      <span className="act-curtain__numeral">{act}</span>
      <div className="act-curtain__copy">
        <span>{content.ui.act} {act} · {formatNumber(meta.range, lang)}</span>
        <h2>{meta.title}</h2>
        <p>{meta.subtitle}</p>
      </div>
      <span className="act-curtain__atmosphere">{meta.atmosphere}</span>
    </div>
  );
}
