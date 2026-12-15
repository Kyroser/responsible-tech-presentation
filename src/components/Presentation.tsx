import { lazy, Suspense, startTransition, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { PHOTOS, STAGE_PHOTOS, photoForSlide } from "../data/photos";
import type { ActId } from "../types";
import { ActCurtain, Dock, Topbar } from "./Chrome";
import { ExportBar } from "./ExportBar";
import { SlideView } from "./SlideView";
import { useFullscreen } from "../hooks/useFullscreen";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useLanguage } from "../content/languageContext";
import { formatNumber } from "../content/format";
import { buildPresentationData } from "../export/presentationData";

const OverlayHost = lazy(() => import("./OverlayHost"));

function readInitialIndex(total: number) {
  const match = window.location.hash.match(/(?:slide[/-]?)(\d+)/i) ?? window.location.hash.match(/#(\d+)/);
  if (!match) return 0;
  const parsed = Number(match[1]) - 1;
  return Number.isFinite(parsed) ? Math.max(0, Math.min(total - 1, parsed)) : 0;
}

function readLightMode() {
  try {
    return window.localStorage.getItem("lightMode") !== "off";
  } catch {
    return true;
  }
}

function Intro() {
  const { content } = useLanguage();
  const { ui } = content;
  const style = { "--intro-photo": `url("${PHOTOS.city.src}")` } as CSSProperties;
  return (
    <div className="intro" style={style} aria-hidden="true">
      <div className="intro__top">
        <span>{ui.introKicker}</span>
        <span>{ui.introTopRight}</span>
      </div>
      <div className="intro__center">
        <div className="intro__title">
          <span>{ui.introTitleA}</span>
          <span>{ui.introTitleB}</span>
        </div>
        <div className="intro__rule"><i /></div>
        <div className="intro__sub">{ui.introSub}</div>
      </div>
      <div className="intro__bottom">
        <span>{ui.introBottomLeft}</span>
        <span className="intro__count">{formatNumber(50, content.lang)}</span>
      </div>
    </div>
  );
}

export function Presentation() {
  const { content, lang } = useLanguage();
  const slides = content.slides;
  const [index, setIndex] = useState(() => readInitialIndex(slides.length));
  const [direction, setDirection] = useState(1);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiveFocus, setArchiveFocus] = useState<string | null>(null);
  const [activeReference, setActiveReference] = useState<string | null>(null);
  const [curtain, setCurtain] = useState<ActId | null>(null);
  const [introVisible, setIntroVisible] = useState(true);
  const [lightMode, setLightMode] = useState(readLightMode);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const reduceMotion = useReducedMotion();
  const previousAct = useRef<ActId>(slides[index].act as ActId);
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();

  const slide = slides[index];
  const act = content.acts[slide.act as ActId];
  const stagePhoto = STAGE_PHOTOS[slide.n];
  const isOverlayOpen = overviewOpen || helpOpen || archiveOpen || Boolean(activeReference);

  useEffect(() => {
    window.__PRESENTATION__ = buildPresentationData(content);
  }, [content]);

  useEffect(() => {
    try {
      window.localStorage.setItem("lightMode", lightMode ? "on" : "off");
    } catch {
      // The setting is a convenience; the presentation still works without storage.
    }
  }, [lightMode]);

  const goTo = useCallback((nextIndex: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
    setDirection(clamped >= index ? 1 : -1);
    startTransition(() => setIndex(clamped));
    setOverviewOpen(false);
  }, [index, slides.length]);

  const next = useCallback(() => {
    setDirection(1);
    startTransition(() => setIndex((current) => Math.min(slides.length - 1, current + 1)));
  }, [slides.length]);

  const prev = useCallback(() => {
    setDirection(-1);
    startTransition(() => setIndex((current) => Math.max(0, current - 1)));
  }, []);

  useEffect(() => {
    document.title = `${formatNumber(String(slide.n).padStart(2, "0"), lang)} · ${slide.title}${slide.titleAccent ? ` ${slide.titleAccent}` : ""} — ${content.ui.siteShort}`;
  }, [content.ui.siteShort, lang, slide]);

  useEffect(() => {
    const timer = window.setTimeout(() => setIntroVisible(false), reduceMotion ? 350 : 1700);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index, lang]);

  useEffect(() => {
    const nextSlide = slides[index + 1];
    if (!nextSlide) return;
    const urls: string[] = [];
    const photo = photoForSlide(nextSlide.n);
    if (photo) urls.push(content.condensed ? photo.src.replace("/images/", "/images/duo/") : photo.src);
    if (content.condensed && nextSlide.n < 50) {
      urls.push(`${import.meta.env.BASE_URL}visuals/${String(nextSlide.n).padStart(2, "0")}.webp`);
    }
    for (const src of urls) {
      const image = new Image();
      image.decoding = "async";
      image.src = src;
      if ("decode" in image) void image.decode().catch(() => undefined);
    }
  }, [content.condensed, index, slides]);

  useEffect(() => {
    if (!curtain) return;
    const timer = window.setTimeout(() => setCurtain(null), 1450);
    return () => window.clearTimeout(timer);
  }, [curtain]);

  useEffect(() => {
    if (previousAct.current !== slide.act && !reduceMotion && !lightMode) {
      setCurtain(slide.act);
    }
    previousAct.current = slide.act;
  }, [lightMode, reduceMotion, slide.act]);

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
      if (document.querySelector("dialog[open]") || isTyping || isOverlayOpen) return;
      if (event.key === " " && isButton) return;

      const nextKey = content.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
      const prevKey = content.dir === "rtl" ? "ArrowRight" : "ArrowLeft";

      if (event.key === nextKey || event.key === "PageDown" || event.key === " ") {
        event.preventDefault();
        next();
      } else if (event.key === prevKey || event.key === "PageUp") {
        event.preventDefault();
        prev();
      } else if (event.key === "Home") {
        event.preventDefault();
        goTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goTo(slides.length - 1);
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
  }, [activeReference, archiveOpen, content.dir, goTo, helpOpen, isOverlayOpen, next, overviewOpen, prev, slides.length, toggleFullscreen]);

  useLayoutEffect(() => {
    const root = stageRef.current;
    if (!root) return;
    const slideElement = root.querySelector<HTMLElement>(".slide");
    if (!slideElement) return;

    if (reduceMotion) {
      slideElement.style.removeProperty("opacity");
      slideElement.style.removeProperty("transform");
      root.querySelectorAll<HTMLElement>(".anim-fade, .anim-visual, .slide__title, .visual__photo, .visual__photo img, .slide-mount").forEach((element) => {
        element.style.removeProperty("opacity");
        element.style.removeProperty("transform");
      });
      return;
    }

    if (lightMode) {
      const physicalDirection = content.dir === "rtl" ? -1 : 1;
      const entrance = physicalDirection * direction * 18;
      slideElement.animate(
        [
          { opacity: 0, transform: `translate3d(${entrance}px, 0, 0)` },
          { opacity: 1, transform: "translate3d(0, 0, 0)" },
        ],
        { duration: 480, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "both" },
      );
      const title = root.querySelector<HTMLElement>(".slide__title");
      title?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 30, fill: "both" });
      return;
    }

    let cancelled = false;
    let context: any;
    let timeline: any;
    let gsapApi: any;

    import("gsap").then(({ default: gsap }) => {
      if (cancelled) return;
      gsapApi = gsap;
      gsap.ticker.wake();
      context = gsap.context(() => {
        const physicalDirection = content.dir === "rtl" ? -1 : 1;
        const entrance = physicalDirection * direction * 26;
        timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
        timeline
          .fromTo(slideElement, { opacity: 0, x: entrance }, { opacity: 1, x: 0, duration: 0.56, clearProps: "transform,opacity" })
          .fromTo(root.querySelector(".slide__title"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.72, clearProps: "transform,opacity" }, 0.08)
          .fromTo(root.querySelectorAll(".anim-fade"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.04, clearProps: "transform,opacity" }, 0.16)
          .fromTo(root.querySelector(".anim-visual"), { opacity: 0, scale: 1.035 }, { opacity: 1, scale: 1, duration: 0.84, clearProps: "transform,opacity" }, 0.05);

        const photo = root.querySelector(".visual__photo");
        const photoImage = root.querySelector(".visual__photo img");
        if (photo) {
          timeline.fromTo(photo, { opacity: 0 }, { opacity: 1, duration: 0.8, clearProps: "opacity" }, 0.12);
        }
        if (photoImage) {
          timeline.fromTo(photoImage, { scale: 1.1 }, { scale: 1, duration: 1.1, ease: "power2.out", clearProps: "transform" }, 0.12);
        }

        timeline.eventCallback("onComplete", () => {
          gsap.ticker.sleep();
          timeline?.kill();
        });
      }, root);
    });

    return () => {
      cancelled = true;
      timeline?.kill();
      context?.revert();
      gsapApi?.ticker.sleep();
    };
  }, [content.dir, direction, index, lang, lightMode, reduceMotion]);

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
    if (reduceMotion || lightMode || event.pointerType !== "mouse") return;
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
      const forward = content.dir === "rtl" ? dx > 0 : dx < 0;
      if (forward) next();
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

  const toggleLightMode = () => setLightMode((value) => !value);

  const appStyle = {
    "--accent": act.accent,
    "--accent-soft": act.accentSoft,
    "--scene": act.atmosphere,
  } as CSSProperties;

  return (
    <div className="app" style={appStyle} data-act={slide.act} data-effects={lightMode ? "light" : "full"} data-condensed={content.condensed ? "true" : undefined} dir={content.dir}>
      <a className="skip-link" href="#slide-content">{content.ui.skip}</a>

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
        <div className="stage__rail stage__rail--left" aria-hidden="true">{content.ui.stageRailLeft}</div>
        <div className="stage__rail stage__rail--right" aria-hidden="true">{content.ui.act} {slide.act} · {formatNumber(act.range, lang)}</div>
        <div className="stage__ghost" aria-hidden="true">{slide.act}</div>

        <div className="slide-mount" key={lang}>
          <SlideView
            slide={slide}
            onReference={openReference}
            onOpenArchive={() => openArchive()}
          />
        </div>

        <div className="stage__corner stage__corner--left" aria-hidden="true">
          <span>{act.atmosphere}</span>
          <span>{formatNumber(String(slide.n).padStart(2, "0"), lang)}—{formatNumber(50, lang)}</span>
        </div>
        <div className="stage__corner stage__corner--right" aria-hidden="true">
          <span>{content.ui.useArrows}</span>
          <span>{content.ui.minutesShort}</span>
        </div>
      </main>

      <Dock
        slide={slide}
        index={index}
        total={slides.length}
        isFullscreen={isFullscreen}
        onPrev={prev}
        onNext={next}
        onOverview={() => setOverviewOpen(true)}
        onHelp={() => setHelpOpen(true)}
        onFullscreen={() => void toggleFullscreen()}
        onArchive={() => openArchive()}
      />

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {content.ui.slide} {formatNumber(slide.n, lang)} {content.ui.of} {formatNumber(slides.length, lang)}: {slide.title} {slide.titleAccent ?? ""}. {act.title}.
      </div>

      {curtain && <ActCurtain act={curtain} />}
      {introVisible && <Intro />}

      <ExportBar />

      {isOverlayOpen && (
        <Suspense fallback={null}>
          <OverlayHost
            overviewOpen={overviewOpen}
            helpOpen={helpOpen}
            archiveOpen={archiveOpen}
            archiveFocus={archiveFocus}
            activeReference={activeReference}
            currentIndex={index}
            lightMode={lightMode}
            onCloseOverview={() => setOverviewOpen(false)}
            onCloseHelp={() => setHelpOpen(false)}
            onCloseArchive={() => setArchiveOpen(false)}
            onCloseReference={() => setActiveReference(null)}
            onSelectSlide={goTo}
            onOpenArchive={openArchive}
            onLightMode={toggleLightMode}
          />
        </Suspense>
      )}
    </div>
  );
}
