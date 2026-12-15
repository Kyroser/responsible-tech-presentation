import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, BookOpen, ExternalLink, Search, X } from "lucide-react";
import { ACT_ORDER } from "../data/acts";
import { CORE_REFERENCES, getReference, REFERENCES } from "../data/references";
import { useLanguage } from "../content/languageContext";
import { formatNumber } from "../content/format";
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
  const { content } = useLanguage();
  return (
    <button type="button" className="overlay__close" onClick={onClick} aria-label={content.ui.closePanel} data-autofocus>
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
  const { content, lang } = useLanguage();
  const { ui, acts, slides } = content;
  return (
    <Overlay open={open} onClose={onClose} label={ui.slideIndex} className="overlay__panel--overview">
      <div className="overlay__header">
        <div>
          <span className="overline">{ui.navigation}</span>
          <h2>{ui.allSlides}</h2>
          <p>{ui.overviewSubtitle}</p>
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="overview">
        {ACT_ORDER.map((actId) => {
          const act = acts[actId];
          const actSlides = slides.filter((slide) => slide.act === actId);
          return (
            <section key={actId} className="overview__act" style={{ "--act": act.accent } as CSSProperties}>
              <header className="overview__act-head">
                <span className="overview__act-num">{ui.act} {actId}</span>
                <div>
                  <h3>{act.title}</h3>
                  <p>{act.subtitle}</p>
                </div>
                <span className="overview__act-range">{formatNumber(act.range, lang)}</span>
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
                      <span className="overview__card-num">{formatNumber(String(slide.n).padStart(2, "0"), lang)}</span>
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
  const { content, lang } = useLanguage();
  const { ui, acts } = content;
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
    <Overlay open={open} onClose={onClose} label={ui.sourceLibrary} className="overlay__panel--archive">
      <div className="overlay__header overlay__header--sticky">
        <div>
          <span className="overline">{ui.completeBibliography}</span>
          <h2>{ui.sourceLibrary} <span className="overlay__count">{formatNumber(filtered.length, lang)}</span></h2>
          <p>{ui.everyReference}</p>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <div className="archive-controls">
        <label className="search-field">
          <Search size={16} strokeWidth={1.5} aria-hidden="true" />
          <span className="sr-only">{ui.searchReferences}</span>
          <input
            type="search"
            placeholder={ui.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            data-autofocus
          />
        </label>
        <div className="filter-row" role="group" aria-label={ui.filterByAct}>
          <button type="button" className={actFilter === "ALL" ? "filter-chip is-active" : "filter-chip"} onClick={() => setActFilter("ALL")}>{ui.allActs}</button>
          {ACT_ORDER.map((actId) => (
            <button
              type="button"
              key={actId}
              className={actFilter === actId ? "filter-chip is-active" : "filter-chip"}
              style={{ "--act": acts[actId].accent } as CSSProperties}
              onClick={() => setActFilter(actId)}
            >
              {actId}
            </button>
          ))}
        </div>
      </div>

      <div className="archive-list">
        {filtered.map((reference, index) => (
          <article key={reference.id} className="archive-entry" id={`ref-${reference.id}`} lang="en" dir="ltr">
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
        {filtered.length === 0 && <p className="archive-empty">{ui.noReferences}</p>}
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
  const { content } = useLanguage();
  const { ui } = content;
  const reference = referenceId ? getReference(referenceId) : null;
  return (
    <Overlay open={Boolean(reference)} onClose={onClose} label={ui.sourceNote} className="overlay__panel--reference">
      {reference && (
        <>
          <div className="overlay__header">
            <div>
              <span className="overline">{ui.sourceNote}</span>
              <h2>{reference.short}</h2>
            </div>
            <CloseButton onClick={onClose} />
          </div>
          <div className="reference-detail">
            <p className="reference-detail__citation" lang="en" dir="ltr">
              {reference.authors} ({reference.year}). <em>{reference.title}</em>. {reference.publisher}.
            </p>
            <div className="reference-detail__meta">
              <span>{ui.relevantTo}</span>
              {reference.tags.map((tag) => <i key={tag}>Act {tag}</i>)}
            </div>
            <div className="reference-detail__links">
              {reference.doi && (
                <a href={`https://doi.org/${reference.doi}`} target="_blank" rel="noreferrer" className="text-link">
                  {ui.openDoi} <ExternalLink size={14} strokeWidth={1.5} />
                </a>
              )}
              {reference.url && (
                <a href={reference.url} target="_blank" rel="noreferrer" className="text-link">
                  {ui.openSource} <ExternalLink size={14} strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
          <div className="reference-detail__footer">
            <button type="button" className="button" onClick={onOpenArchive}>
              <BookOpen size={16} strokeWidth={1.5} /> {ui.browseArchive}
            </button>
            <button type="button" className="button button--ghost" onClick={onClose}>{ui.close}</button>
          </div>
        </>
      )}
    </Overlay>
  );
}

interface HelpProps {
  open: boolean;
  onClose: () => void;
  lightMode: boolean;
  onToggleLightMode: () => void;
}

export function HelpPanel({ open, onClose, lightMode, onToggleLightMode }: HelpProps) {
  const { content, lang } = useLanguage();
  const { ui } = content;
  return (
    <Overlay open={open} onClose={onClose} label={ui.keyboardHelp} className="overlay__panel--help">
      <div className="overlay__header">
        <div>
          <span className="overline">{ui.presentationControls}</span>
          <h2>{ui.keyboardAccessibility}</h2>
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <button type="button" className={`effect-switch ${lightMode ? "is-on" : ""}`} aria-pressed={lightMode} onClick={onToggleLightMode}>
        <span>{lightMode ? ui.lightModeOn : ui.lightModeOff}</span>
        <small>{ui.effectsDescription}</small>
      </button>
      <div className="shortcut-list">
        {ui.shortcuts.map(([key, action]) => (
          <div key={key} className="shortcut">
            <kbd>{key}</kbd>
            <span>{action}</span>
          </div>
        ))}
      </div>
      <p className="help-note">
        {ui.helpNote}
        <a className="text-link help-credits" href={`${import.meta.env.BASE_URL}IMAGE_CREDITS.md`} target="_blank" rel="noreferrer">
          {ui.imageCredits} <ExternalLink size={11} strokeWidth={1.5} />
        </a>
      </p>
      <div className="help-footer">
        <span>{ui.footerSlides}</span>
        <span>{formatNumber(CORE_REFERENCES.length, lang)} {ui.coreSources} · {formatNumber(REFERENCES.length, lang)} {ui.inArchive}</span>
      </div>
    </Overlay>
  );
}
