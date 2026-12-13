import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Grid2X2,
  HelpCircle,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { ACTS } from "../data/acts";
import type { ActId, Slide } from "../types";

interface TopbarProps {
  slide: Slide;
  index: number;
  onHome: () => void;
  onOverview: () => void;
  onHelp: () => void;
}

export function Topbar({ slide, index, onHome, onOverview, onHelp }: TopbarProps) {
  const act = ACTS[slide.act];
  return (
    <header className="topbar">
      <button type="button" className="brand" onClick={onHome} aria-label="Go to slide 1">
        <span className="brand__mark" aria-hidden="true">E</span>
        <span className="brand__text">
          <strong>ETHICS</strong>
          <em>in software</em>
        </span>
      </button>

      <div className="topbar__act" aria-label={`Act ${slide.act}: ${act.title}`}>
        <span className="topbar__actnum">ACT {slide.act}</span>
        <span className="topbar__acttitle">{act.title}</span>
        <span className="topbar__range">{act.range}</span>
      </div>

      <div className="topbar__tools">
        <span className="topbar__mode" aria-hidden="true">60 MIN · LIVE</span>
        <button type="button" className="icon-button" onClick={onOverview} aria-label="Open slide index" title="Slide index (O)">
          <Grid2X2 size={17} strokeWidth={1.5} />
        </button>
        <button type="button" className="icon-button" onClick={onHelp} aria-label="Open keyboard help" title="Keyboard help (?)">
          <HelpCircle size={18} strokeWidth={1.5} />
        </button>
        <span className="topbar__index" aria-hidden="true">
          {String(index + 1).padStart(2, "0")} <i>/</i> 50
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
  const progress = ((index + 1) / total) * 100;
  return (
    <footer className="dock">
      <div className="progress" aria-hidden="true">
        <span className="progress__fill" style={{ width: `${progress}%` }} />
        {[7, 14, 21, 29, 35, 42].map((mark) => (
          <span key={mark} className="progress__mark" style={{ left: `${(mark / total) * 100}%` }} />
        ))}
      </div>

      <div className="dock__meta">
        <span className="dock__act">ACT {slide.act}</span>
        <span className="dock__section">{slide.section}</span>
      </div>

      <div className="dock__nav" aria-label="Slide navigation">
        <button type="button" className="nav-button" onClick={onPrev} disabled={index === 0} aria-label="Previous slide">
          <ArrowLeft size={18} strokeWidth={1.5} />
        </button>
        <span className="dock__count" aria-label={`Slide ${index + 1} of ${total}`}>
          <strong>{String(index + 1).padStart(2, "0")}</strong>
          <i>/</i>
          <span>{total}</span>
        </span>
        <button type="button" className="nav-button" onClick={onNext} disabled={index === total - 1} aria-label="Next slide">
          <ArrowRight size={18} strokeWidth={1.5} />
        </button>
      </div>

      <div className="dock__tools">
        <button type="button" className="dock-button" onClick={onOverview} aria-label="Open slide index">
          <Grid2X2 size={16} strokeWidth={1.5} />
          <span>Index</span>
        </button>
        <button type="button" className="dock-button dock-button--icon" onClick={onArchive} aria-label="Open reference archive">
          <BookOpen size={16} strokeWidth={1.5} />
        </button>
        <button type="button" className="dock-button dock-button--icon" onClick={onHelp} aria-label="Open keyboard help">
          <HelpCircle size={16} strokeWidth={1.5} />
        </button>
        <button type="button" className="dock-button dock-button--icon" onClick={onFullscreen} aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}>
          {isFullscreen ? <Minimize2 size={16} strokeWidth={1.5} /> : <Maximize2 size={16} strokeWidth={1.5} />}
        </button>
      </div>
    </footer>
  );
}

export function ActCurtain({ act }: { act: ActId }) {
  const meta = ACTS[act];
  return (
    <div className={`act-curtain act-curtain--${act}`} aria-hidden="true">
      <span className="act-curtain__numeral">{act}</span>
      <div className="act-curtain__copy">
        <span>ACT {act} · {meta.range}</span>
        <h2>{meta.title}</h2>
        <p>{meta.subtitle}</p>
      </div>
      <span className="act-curtain__atmosphere">{meta.atmosphere}</span>
    </div>
  );
}
