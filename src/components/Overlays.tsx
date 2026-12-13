import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, BookOpen, ExternalLink, Search, X } from "lucide-react";
import { ACT_ORDER, ACTS } from "../data/acts";
import { CORE_REFERENCES, getReference, REFERENCES } from "../data/references";
import { SLIDES } from "../data/slides";
import type { ActId } from "../types";

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: ReactNode;
}

function Overlay({ open, onClose, label, className = "", children }: OverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement;
    const panel = panelRef.current;
    const focusTarget = panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel;
    window.setTimeout(() => focusTarget?.focus(), 20);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={label}>
      <div className="overlay__scrim" onClick={onClose} aria-hidden="true" />
      <div className={`overlay__panel ${className}`} ref={panelRef} tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}

interface CloseButtonProps {
  onClick: () => void;
}

function CloseButton({ onClick }: CloseButtonProps) {
  return (
    <button type="button" className="overlay__close" onClick={onClick} aria-label="Close panel" data-autofocus>
      <X size={20} strokeWidth={1.4} />
    </button>
  );
}

interface OverviewProps {
  open: boolean;
  currentIndex: number;
  onClose: () => void;
  onSelect: (index: number) => void;
}

export function Overview({ open, currentIndex, onClose, onSelect }: OverviewProps) {
  return (
    <Overlay open={open} onClose={onClose} label="Slide index" className="overlay__panel--overview">
      <div className="overlay__header">
        <div>
          <span className="overline">Navigation</span>
          <h2>All 50 slides</h2>
          <p>Seven acts · one argument about the moral life of software.</p>
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="overview">
        {ACT_ORDER.map((actId) => {
          const act = ACTS[actId];
          const actSlides = SLIDES.filter((slide) => slide.act === actId);
          return (
            <section key={actId} className="overview__act" style={{ "--act": act.accent } as CSSProperties}>
              <header className="overview__act-head">
                <span className="overview__act-num">ACT {actId}</span>
                <div>
                  <h3>{act.title}</h3>
                  <p>{act.subtitle}</p>
                </div>
                <span className="overview__act-range">{act.range}</span>
              </header>
              <div className="overview__grid">
                {actSlides.map((slide) => {
                  const index = slide.n - 1;
                  return (
                    <button
                      key={slide.n}
                      type="button"
                      className={`overview__card ${index === currentIndex ? "is-current" : ""}`}
                      onClick={() => onSelect(index)}
                      aria-current={index === currentIndex ? "true" : undefined}
                    >
                      <span className="overview__card-num">{String(slide.n).padStart(2, "0")}</span>
                      <span className="overview__card-title">{slide.title}{slide.titleAccent ? ` ${slide.titleAccent}` : ""}</span>
                      <span className="overview__card-meta">{slide.section}</span>
                      <ArrowRight className="overview__card-arrow" size={14} strokeWidth={1.4} />
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </Overlay>
  );
}

interface ArchiveProps {
  open: boolean;
  onClose: () => void;
  initialFocus?: string | null;
}

export function ReferenceArchive({ open, onClose, initialFocus }: ArchiveProps) {
  const [query, setQuery] = useState(() => {
    const reference = initialFocus ? getReference(initialFocus) : undefined;
    return reference ? reference.authors.split(",")[0].trim() : "";
  });
  const [actFilter, setActFilter] = useState<ActId | "ALL">("ALL");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return REFERENCES.filter((reference) => {
      const matchesAct = actFilter === "ALL" || reference.tags.includes(actFilter);
      const haystack = `${reference.authors} ${reference.year} ${reference.title} ${reference.publisher} ${reference.short}`.toLowerCase();
      return matchesAct && (!needle || haystack.includes(needle));
    });
  }, [query, actFilter]);

  return (
    <Overlay open={open} onClose={onClose} label="Complete source library" className="overlay__panel--archive">
      <div className="overlay__header overlay__header--sticky">
        <div>
          <span className="overline">APA 7 · Complete bibliography</span>
          <h2>Source library <span className="overlay__count">{filtered.length}</span></h2>
          <p>Every reference used across the presentation, plus further reading.</p>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <div className="archive-controls">
        <label className="search-field">
          <Search size={16} strokeWidth={1.5} aria-hidden="true" />
          <span className="sr-only">Search references</span>
          <input
            type="search"
            placeholder="Search authors, titles, years…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            data-autofocus
          />
        </label>
        <div className="filter-row" role="group" aria-label="Filter by act">
          <button type="button" className={actFilter === "ALL" ? "filter-chip is-active" : "filter-chip"} onClick={() => setActFilter("ALL")}>All acts</button>
          {ACT_ORDER.map((actId) => (
            <button
              type="button"
              key={actId}
              className={actFilter === actId ? "filter-chip is-active" : "filter-chip"}
              style={{ "--act": ACTS[actId].accent } as CSSProperties}
              onClick={() => setActFilter(actId)}
            >
              {actId}
            </button>
          ))}
        </div>
      </div>

      <div className="archive-list">
        {filtered.map((reference, index) => (
          <article key={reference.id} className="archive-entry" id={`ref-${reference.id}`}>
            <span className="archive-entry__num">{String(index + 1).padStart(2, "0")}</span>
            <div className="archive-entry__body">
              <p className="archive-entry__citation">
                {reference.authors} ({reference.year}). <em>{reference.title}</em>. {reference.publisher}.
              </p>
              <div className="archive-entry__meta">
                <span className="archive-entry__tags">
                  {reference.tags.map((tag) => <i key={tag}>{tag}</i>)}
                </span>
                {reference.doi && (
                  <a href={`https://doi.org/${reference.doi}`} target="_blank" rel="noreferrer">
                    doi:{reference.doi} <ExternalLink size={12} strokeWidth={1.5} />
                  </a>
                )}
                {reference.url && !reference.doi && (
                  <a href={reference.url} target="_blank" rel="noreferrer">
                    Open source <ExternalLink size={12} strokeWidth={1.5} />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
        {filtered.length === 0 && <p className="archive-empty">No references match that search.</p>}
      </div>
    </Overlay>
  );
}

interface ReferenceModalProps {
  referenceId: string | null;
  onClose: () => void;
  onOpenArchive: () => void;
}

export function ReferenceModal({ referenceId, onClose, onOpenArchive }: ReferenceModalProps) {
  const reference = referenceId ? getReference(referenceId) : null;
  return (
    <Overlay open={Boolean(reference)} onClose={onClose} label="Source reference" className="overlay__panel--reference">
      {reference && (
        <>
          <div className="overlay__header">
            <div>
              <span className="overline">Source note</span>
              <h2>{reference.short}</h2>
            </div>
            <CloseButton onClick={onClose} />
          </div>
          <div className="reference-detail">
            <p className="reference-detail__citation">
              {reference.authors} ({reference.year}). <em>{reference.title}</em>. {reference.publisher}.
            </p>
            <div className="reference-detail__meta">
              <span>Relevant to</span>
              {reference.tags.map((tag) => <i key={tag}>Act {tag}</i>)}
            </div>
            <div className="reference-detail__links">
              {reference.doi && (
                <a href={`https://doi.org/${reference.doi}`} target="_blank" rel="noreferrer" className="text-link">
                  Open DOI <ExternalLink size={14} strokeWidth={1.5} />
                </a>
              )}
              {reference.url && (
                <a href={reference.url} target="_blank" rel="noreferrer" className="text-link">
                  Open source <ExternalLink size={14} strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
          <div className="reference-detail__footer">
            <button type="button" className="button" onClick={onOpenArchive}>
              <BookOpen size={16} strokeWidth={1.5} /> Browse the full source library
            </button>
            <button type="button" className="button button--ghost" onClick={onClose}>Close</button>
          </div>
        </>
      )}
    </Overlay>
  );
}

interface HelpProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  ["→ / Space", "Next slide"],
  ["←", "Previous slide"],
  ["Home / End", "First / last slide"],
  ["O", "Open slide index"],
  ["F", "Toggle fullscreen"],
  ["?", "Open this help panel"],
  ["Esc", "Close overlay / exit fullscreen"],
];

export function HelpPanel({ open, onClose }: HelpProps) {
  return (
    <Overlay open={open} onClose={onClose} label="Keyboard help" className="overlay__panel--help">
      <div className="overlay__header">
        <div>
          <span className="overline">Presentation controls</span>
          <h2>Keyboard & accessibility</h2>
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="shortcut-list">
        {SHORTCUTS.map(([key, action]) => (
          <div key={key} className="shortcut">
            <kbd>{key}</kbd>
            <span>{action}</span>
          </div>
        ))}
      </div>
      <p className="help-note">
        The presentation also supports mouse, trackpad and swipe navigation. Motion respects your
        operating-system reduced-motion setting. No analytics, tracking or external requests are used.
        <a className="text-link help-credits" href={`${import.meta.env.BASE_URL}IMAGE_CREDITS.md`} target="_blank" rel="noreferrer">
          Image credits <ExternalLink size={11} strokeWidth={1.5} />
        </a>
      </p>
      <div className="help-footer">
        <span>{SLIDES.length} slides · 7 acts · approximately 60 minutes</span>
        <span>{CORE_REFERENCES.length} core sources · {REFERENCES.length} in the archive</span>
      </div>
    </Overlay>
  );
}
