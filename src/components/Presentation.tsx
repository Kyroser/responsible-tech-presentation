import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ACTS } from "../data/acts";
import { SLIDES } from "../data/slides";
import { PHOTOS, STAGE_PHOTOS, photoForSlide } from "../data/photos";
import type { ActId } from "../types";
import { ActCurtain, Dock, Topbar } from "./Chrome";
import { HelpPanel, Overview, ReferenceArchive, ReferenceModal } from "./Overlays";
import { SlideView } from "./SlideView";
import { useFullscreen } from "../hooks/useFullscreen";
import { useReducedMotion } from "../hooks/useReducedMotion";

function readInitialIndex() {
  const match = window.location.hash.match(/(?:slide[/-]?)(\d+)/i) ?? window.location.hash.match(/#(\d+)/);
  if (!match) return 0;
  const parsed = Number(match[1]) - 1;
  return Number.isFinite(parsed) ? Math.max(0, Math.min(SLIDES.length - 1, parsed)) : 0;
}

function Intro() {
  const style = { "--intro-photo": `url("${PHOTOS.city.src}")` } as CSSProperties;
  return (
    <div className="intro" style={style} aria-hidden="true">
      <div className="intro__top">
        <span>A CINEMATIC LECTURE</span>
        <span>RESPONSIBLE TECHNOLOGY · 2026</span>
      </div>
      <div className="intro__center">
        <div className="intro__title">
          <span>Ethics in</span>
          <span>Software Design</span>
        </div>
        <div className="intro__rule"><i /></div>
        <div className="intro__sub">Seven acts · fifty slides · one responsibility</div>
      </div>
      <div className="intro__bottom">
        <span>ACADEMIC EDITION</span>
        <span className="intro__count">50</span>
      </div>
    </div>
  );
}

export function Presentation() {
  const [index, setIndex] = useState(readInitialIndex);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiveFocus, setArchiveFocus] = useState<string | null>(null);
  const [activeReference, setActiveReference] = useState<string | null>(null);
  const [curtain, setCurtain] = useState<ActId | null>(null);
  const [introVisible, setIntroVisible] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const prevActRef = useRef<ActId>(SLIDES[index].act);
  const reduceMotion = useReducedMotion();
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();

  const slide = SLIDES[index];
  const act = ACTS[slide.act];
  const stagePhoto = STAGE_PHOTOS[slide.n];
  const isOverlayOpen = overviewOpen || helpOpen || archiveOpen || Boolean(activeReference);

  const goTo = useCallback((nextIndex: number) => {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, nextIndex));
    setIndex(clamped);
    setOverviewOpen(false);
  }, []);

  const next = useCallback(() => setIndex((current) => Math.min(SLIDES.length - 1, current + 1)), []);
  const prev = useCallback(() => setIndex((current) => Math.max(0, current - 1)), []);

  useEffect(() => {
    document.title = `${String(slide.n).padStart(2, "0")} · ${slide.title}${slide.titleAccent ? ` ${slide.titleAccent}` : ""} — Ethics in Software Design`;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#/slide/${slide.n}`);
  }, [slide]);

  useEffect(() => {
    const timer = window.setTimeout(() => setIntroVisible(false), reduceMotion ? 350 : 1700);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index]);

  useEffect(() => {
    for (const offset of [1, 2]) {
      const nextSlide = SLIDES[index + offset];
      if (!nextSlide) continue;
      const photo = photoForSlide(nextSlide.n);
      if (!photo) continue;
      const image = new Image();
      image.decoding = "async";
      image.src = photo.src;
    }
  }, [index]);

  useEffect(() => {
    if (prevActRef.current !== slide.act && !reduceMotion) {
      setCurtain(slide.act);
      prevActRef.current = slide.act;
      const timer = window.setTimeout(() => setCurtain(null), 1450);
      return () => window.clearTimeout(timer);
    }
    prevActRef.current = slide.act;
    return undefined;
  }, [slide.act, reduceMotion]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;

      if (event.key === "Escape") {
        if (activeReference) {
          event.preventDefault();
          setActiveReference(null);
          return;
        }
        if (archiveOpen) {
          event.preventDefault();
          setArchiveOpen(false);
          return;
        }
        if (helpOpen) {
          event.preventDefault();
          setHelpOpen(false);
          return;
        }
        if (overviewOpen) {
          event.preventDefault();
          setOverviewOpen(false);
          return;
        }
        if (document.fullscreenElement) {
          event.preventDefault();
          void document.exitFullscreen();
        }
        return;
      }

      const isTyping = target?.closest("input, textarea, select, [contenteditable='true']");
      const isButton = target?.closest("button, a, summary, [role='button']");
      if (isTyping || isOverlayOpen) return;
      if (event.key === " " && isButton) return;

      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault();
        next();
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        prev();
      } else if (event.key === "Home") {
        event.preventDefault();
        goTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goTo(SLIDES.length - 1);
      } else if (event.key.toLowerCase() === "o") {
        event.preventDefault();
        setOverviewOpen(true);
      } else if (event.key.toLowerCase() === "f") {
        event.preventDefault();
        void toggleFullscreen();
      } else if (event.key === "?") {
        event.preventDefault();
        setHelpOpen(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeReference, archiveOpen, helpOpen, isOverlayOpen, next, overviewOpen, prev, goTo, toggleFullscreen]);

  useLayoutEffect(() => {
    const root = stageRef.current;
    if (!root) return;
    const slideElement = root.querySelector(".slide");
    if (!slideElement) return;

    if (reduceMotion) {
      gsap.set(slideElement, { clearProps: "all" });
      gsap.set(root.querySelectorAll(".anim-fade, .anim-visual, .slide__title, .visual__photo, .visual__photo img"), { clearProps: "all" });
      return;
    }

    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      timeline
        .fromTo(slideElement, { opacity: 0, y: 26, filter: "blur(7px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, clearProps: "filter,transform" })
        .fromTo(root.querySelector(".slide__title"), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.85 }, 0.08)
        .fromTo(root.querySelectorAll(".anim-fade"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.045 }, 0.2)
        .fromTo(root.querySelector(".anim-visual"), { opacity: 0, scale: 1.045 }, { opacity: 1, scale: 1, duration: 0.95 }, 0.05);

      const photo = root.querySelector(".visual__photo");
      const photoImage = root.querySelector(".visual__photo img");
      if (photo) {
        timeline
          .fromTo(photo, { opacity: 0, clipPath: "inset(0 0 100% 0)" }, { opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 1.05 }, 0.15);
      }
      if (photoImage) {
        timeline.fromTo(photoImage, { scale: 1.14 }, { scale: 1, duration: 1.45, ease: "power2.out" }, 0.15);
      }
    }, root);

    return () => context.revert();
  }, [index, reduceMotion]);

  useEffect(() => {
    const root = stageRef.current;
    if (!root) return;
    let lastWheel = 0;
    const onWheel = (event: WheelEvent) => {
      if (window.innerWidth < 900 || isOverlayOpen) return;
      if ((event.target as HTMLElement | null)?.closest("[data-scrollable]")) return;
      if (Math.abs(event.deltaY) < 24) return;
      const now = performance.now();
      if (now - lastWheel < 900) return;
      event.preventDefault();
      lastWheel = now;
      if (event.deltaY > 0) next();
      else prev();
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [isOverlayOpen, next, prev]);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: (event.clientX - rect.left) / rect.width - 0.5,
      y: (event.clientY - rect.top) / rect.height - 0.5,
    };
    event.currentTarget.style.setProperty("--mx", pointerRef.current.x.toFixed(4));
    event.currentTarget.style.setProperty("--my", pointerRef.current.y.toFixed(4));
  };

  const onTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!touchRef.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchRef.current.x;
    const dy = touch.clientY - touchRef.current.y;
    touchRef.current = null;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) next();
      else prev();
    }
  };

  const openReference = (id: string) => {
    setActiveReference(id);
  };

  const openArchive = (focusId?: string | null) => {
    setArchiveFocus(focusId ?? null);
    setActiveReference(null);
    setArchiveOpen(true);
  };

  const appStyle = {
    "--accent": act.accent,
    "--accent-soft": act.accentSoft,
    "--scene": act.atmosphere,
  } as CSSProperties;

  return (
    <div className="app" style={appStyle} data-act={slide.act}>
      <a className="skip-link" href="#slide-content">Skip to slide content</a>

      <Topbar
        slide={slide}
        index={index}
        onHome={() => goTo(0)}
        onOverview={() => setOverviewOpen(true)}
        onHelp={() => setHelpOpen(true)}
      />

      <main
        id="slide-content"
        className="stage"
        ref={stageRef}
        tabIndex={-1}
        onPointerMove={onPointerMove}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {stagePhoto && <div className="stage__hero" style={{ backgroundImage: `url("${stagePhoto.src}")` }} aria-hidden="true" />}
        <div className="stage__texture" aria-hidden="true" />
        <div className="stage__light" aria-hidden="true" />
        <div className="stage__rail stage__rail--left" aria-hidden="true">RESPONSIBLE TECHNOLOGY / EDITION 01</div>
        <div className="stage__rail stage__rail--right" aria-hidden="true">ACT {slide.act} · {act.range}</div>
        <div className="stage__ghost" aria-hidden="true">{slide.act}</div>

        <div className="slide-mount" key={slide.n}>
          <SlideView
            slide={slide}
            onReference={openReference}
            onOpenArchive={() => openArchive()}
          />
        </div>

        <div className="stage__corner stage__corner--left" aria-hidden="true">
          <span>{act.atmosphere}</span>
          <span>{String(slide.n).padStart(2, "0")}—50</span>
        </div>
        <div className="stage__corner stage__corner--right" aria-hidden="true">
          <span>USE ← → OR SWIPE</span>
          <span>60 MIN</span>
        </div>
      </main>

      <Dock
        slide={slide}
        index={index}
        total={SLIDES.length}
        isFullscreen={isFullscreen}
        onPrev={prev}
        onNext={next}
        onOverview={() => setOverviewOpen(true)}
        onHelp={() => setHelpOpen(true)}
        onFullscreen={() => void toggleFullscreen()}
        onArchive={() => openArchive()}
      />

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        Slide {slide.n} of {SLIDES.length}: {slide.title} {slide.titleAccent ?? ""}. {act.title}.
      </div>

      {curtain && <ActCurtain act={curtain} />}
      {introVisible && <Intro />}

      <Overview
        open={overviewOpen}
        currentIndex={index}
        onClose={() => setOverviewOpen(false)}
        onSelect={goTo}
      />
      <ReferenceArchive
        key={archiveOpen ? archiveFocus ?? "all" : "closed"}
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        initialFocus={archiveFocus}
      />
      <ReferenceModal
        referenceId={activeReference}
        onClose={() => setActiveReference(null)}
        onOpenArchive={() => openArchive(activeReference)}
      />
      <HelpPanel open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
