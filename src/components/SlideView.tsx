import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { CORE_REFERENCES, getReference } from "../data/references";
import { photoForSlide } from "../data/photos";
import { useLanguage } from "../content/languageContext";
import { formatNumber, toFaDigits } from "../content/format";
import type { Slide } from "../types";
const VisualGraphic = lazy(() => import("./Visuals").then((module) => ({ default: module.VisualGraphic })));

interface SlideViewProps {
  slide: Slide;
  onReference: (id: string) => void;
  onOpenArchive: () => void;
}

function SourceChips({ slide, onReference }: { slide: Slide; onReference: (id: string) => void }) {
  const { content } = useLanguage();
  const { ui } = content;
  if (slide.sources.length === 0) {
    return (
      <div className="slide__sources">
        <span className="sources__label">{ui.archive}</span>
        <span className="sources__note">{ui.everyReference}</span>
      </div>
    );
  }
  return (
    <div className="slide__sources" aria-label={ui.sources}>
      <span className="sources__label">{ui.sources}</span>
      <div className="sources__list">
        {slide.sources.map((id) => {
          const reference = getReference(id);
          if (!reference) return null;
          return (
            <button
              key={id}
              type="button"
              className="source-chip"
              lang="en"
              onClick={() => onReference(id)}
              aria-label={`${ui.openReference} ${reference.authors} (${reference.year}), ${reference.title}`}
            >
              {reference.short}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function VisualStage({ slide }: { slide: Slide }) {
  const { content, lang } = useLanguage();
  const { visual } = slide;
  const photo = photoForSlide(slide.n);
  return (
    <figure className="visual" aria-label={visual.caption}>
      <div className="visual__frame" data-photo={photo ? "true" : undefined}>
        {photo && (
          <div className="visual__photo" aria-hidden={lang === "fa" ? "true" : undefined}>
            <img
              src={lang === "fa" ? photo.src.replace("/images/", "/images/duo/") : photo.src}
              alt={lang === "fa" ? "" : photo.alt}
              loading="eager"
              decoding="async"
              draggable={false}
              style={{ objectPosition: photo.position }}
            />
          </div>
        )}
        <div className="visual__meta">
          <span>{visual.code}</span>
          <span>{visual.meta}</span>
        </div>
        <div className="visual__canvas">
          <span className="visual__value" aria-hidden="true">{lang === "fa" ? toFaDigits(visual.value) : visual.value}</span>
          {lang === "fa" ? (
            <img
              className="viz-poster"
              src={`${import.meta.env.BASE_URL}visuals/${String(slide.n).padStart(2, "0")}.webp`}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
              draggable={false}
            />
          ) : (
            <Suspense fallback={null}>
              <VisualGraphic spec={visual} />
            </Suspense>
          )}
          <div className="visual__scan" aria-hidden="true" />
        </div>
        <div className="visual__footer">
          <span className="visual__label">{visual.label}</span>
          <figcaption>
            {visual.caption}
            {photo && (
              <span className="visual__credit" lang="en">
                {" "}{content.ui.imageLabel}:{" "}
                <a href={photo.sourceUrl} target="_blank" rel="noreferrer">{photo.creator}</a>
                {" / "}
                <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>
              </span>
            )}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}

function Support({ slide }: { slide: Slide }) {
  if (slide.panels) {
    return (
      <div className={`support support--panels support--${slide.panels.length}`}>
        {slide.panels.map((panel) => (
          <section key={panel.label} className="panel anim-fade">
            <span className="panel__label">{panel.label}</span>
            <h2 className="panel__title">{panel.title}</h2>
            <p>{panel.text}</p>
          </section>
        ))}
      </div>
    );
  }

  if (slide.steps) {
    return (
      <div className={`support support--steps support--steps-${slide.steps.length}`}>
        {slide.steps.map((step) => (
          <section key={step.num} className="step anim-fade">
            <span className="step__num">{step.num}</span>
            <h2 className="step__title">{step.title}</h2>
            <p>{step.text}</p>
          </section>
        ))}
      </div>
    );
  }

  if (slide.metrics) {
    const caseNote = slide.layout === "case" ? slide.note : undefined;
    return (
      <div className={`support support--metrics ${caseNote ? "support--case" : ""}`}>
        {slide.metrics.map((metric) => (
          <section key={metric.label} className="metric anim-fade">
            <span className="metric__value">{metric.value}</span>
            <span className="metric__label">{metric.label}</span>
            {metric.detail && <span className="metric__detail">{metric.detail}</span>}
          </section>
        ))}
        {caseNote && (
          <aside className="metric-note anim-fade">
            <span className="note__label">{caseNote.label}</span>
            <h2>{caseNote.title}</h2>
            <p>{caseNote.text}</p>
          </aside>
        )}
      </div>
    );
  }

  return null;
}

function MoreDialog({ slide }: { slide: Slide }) {
  const { content } = useLanguage();
  const { ui } = content;
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.showModal();
  }, [open]);

  return (
    <>
      <button type="button" className="read-more anim-fade" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span>{ui.readMore}</span>
        <span aria-hidden="true">+</span>
      </button>
      {open && createPortal(
        <dialog
          ref={dialogRef}
          className="more-dialog"
          aria-labelledby={`more-title-${slide.n}`}
          onClose={() => setOpen(false)}
          onClick={(event) => {
            if (event.target === dialogRef.current) setOpen(false);
          }}
        >
          <div className="more-dialog__panel">
            <header className="more-dialog__header">
              <div>
                <span className="overline">{ui.explanationKicker}</span>
                <h2 id={`more-title-${slide.n}`}>{ui.explanationTitle}</h2>
              </div>
              <button type="button" className="overlay__close" onClick={() => setOpen(false)} aria-label={ui.closePanel}>
                <X size={19} strokeWidth={1.4} />
              </button>
            </header>
            <div className="more-dialog__body">
              {slide.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              {slide.panels?.map((panel) => (
                <section key={panel.label} className="more-block">
                  <span>{panel.label}</span>
                  <h3>{panel.title}</h3>
                  <p>{panel.text}</p>
                </section>
              ))}
              {slide.steps?.map((step) => (
                <section key={step.num} className="more-block">
                  <span>{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </section>
              ))}
              {slide.metrics?.length ? (
                <div className="more-metrics">
                  {slide.metrics.map((metric) => (
                    <div key={metric.label}>
                      <strong>{metric.value}</strong>
                      <span>{metric.label}</span>
                      {metric.detail && <small>{metric.detail}</small>}
                    </div>
                  ))}
                </div>
              ) : null}
              {slide.quote && (
                <blockquote className="more-quote">
                  <p>«{slide.quote.text}»</p>
                  <cite>{slide.quote.attribution}</cite>
                </blockquote>
              )}
              {slide.note && (
                <aside className="more-block">
                  <span>{slide.note.label}</span>
                  <h3>{slide.note.title}</h3>
                  <p>{slide.note.text}</p>
                </aside>
              )}
              {slide.question && <p className="more-question">{slide.question}</p>}
            </div>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}

export function SlideView({ slide, onReference, onOpenArchive }: SlideViewProps) {
  const { content, lang } = useLanguage();
  const { ui } = content;
  const isOpening = slide.layout === "opening";
  const isClosing = slide.layout === "closing";
  const isReferences = slide.layout === "references";
  const condensed = content.condensed;
  const hasSupport = Boolean(slide.panels || slide.steps || slide.metrics);
  const hasPoints = Boolean(slide.points?.length);

  if (isReferences) {
    return (
      <article className="slide slide--references" data-slide={slide.n} aria-labelledby={`slide-title-${slide.n}`} lang={lang}>
        <div className="slide__topline">
          <span className="slide__act">{ui.act} {slide.act} <span>/ {slide.section}</span></span>
          <span className="slide__figcode">{slide.visual.code}</span>
        </div>
        <div className="references-layout">
          <div className="references-intro">
            <p className="eyebrow anim-fade">{slide.eyebrow}</p>
            <h1 id={`slide-title-${slide.n}`} className="slide__title anim-title">
              {lang === "en" ? (
                <>
                  {ui.referencesTitleA}
                  <span className="slide__title-accent">{ui.referencesTitleB}</span>
                </>
              ) : (
                <>
                  {slide.title}
                  {slide.titleAccent && <span className="slide__title-accent"> {slide.titleAccent}</span>}
                </>
              )}
            </h1>
            <p className="slide__thesis anim-fade">{slide.thesis}</p>
            <p className="references-note">{slide.body[0]}</p>
            <button type="button" className="button button--accent" onClick={onOpenArchive}>
              {ui.openLibrary}
            </button>
          </div>
          <div className="references-list" data-scrollable tabIndex={0} role="region" aria-label={ui.apaFooter} lang="en" dir="ltr">
            {CORE_REFERENCES.map((reference, index) => (
              <div className="reference-row" key={reference.id}>
                <span className="reference-row__index">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <p className="reference-row__citation">
                    {reference.authors} ({reference.year}). <em>{reference.title}</em>. {reference.publisher}.
                    {reference.doi && <> <span className="reference-row__doi">https://doi.org/{reference.doi}</span></>}
                    {reference.url && !reference.doi && <> <span className="reference-row__doi">{reference.url}</span></>}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="slide__bottomline">
          <span>{ui.apaFooter}</span>
          <span>{formatNumber(CORE_REFERENCES.length, lang)} {ui.coreSourcesInside}</span>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`slide slide--${slide.layout} slide--act-${slide.act} ${hasSupport ? "has-support" : ""} ${hasPoints ? "has-points" : ""} ${condensed ? "slide--condensed" : ""}`}
      data-slide={slide.n}
      aria-labelledby={`slide-title-${slide.n}`}
      lang={lang}
    >
      <div className="slide__topline">
        <span className="slide__act">{ui.act} {slide.act} <span>/ {slide.section}</span></span>
        <span className="slide__figcode">{slide.visual.code}</span>
      </div>

      <div className="slide__main">
        <div className={`slide__copy ${isOpening || isClosing ? "slide__copy--hero" : ""}`}>
          {!condensed && <p className="eyebrow anim-fade">{slide.eyebrow}</p>}
          <h1 id={`slide-title-${slide.n}`} className="slide__title anim-title">
            {slide.title}
            {slide.titleAccent && <span className="slide__title-accent"> {slide.titleAccent}</span>}
          </h1>
          <p className="slide__thesis anim-fade">{slide.thesis}</p>

          {!condensed && slide.body.map((paragraph, index) => (
            <p key={index} className="slide__body anim-fade">{paragraph}</p>
          ))}

          {slide.points && (!isOpening || condensed) && (
            <ul className="points">
              {slide.points.map((point) => (
                <li key={point.term} className="point anim-fade">
                  <span className="point__term">{point.term}</span>
                  <span className="point__text">{point.text}</span>
                </li>
              ))}
            </ul>
          )}

          {condensed && <MoreDialog slide={slide} />}

          {!condensed && slide.quote && (
            <blockquote className="quote anim-fade">
              <p>“{slide.quote.text}”</p>
              <cite>{slide.quote.attribution}</cite>
            </blockquote>
          )}

          {!condensed && slide.note && !(slide.layout === "case" && slide.metrics) && (
            <aside className="note anim-fade">
              <span className="note__label">{slide.note.label}</span>
              <h2>{slide.note.title}</h2>
              <p>{slide.note.text}</p>
            </aside>
          )}

          {!condensed && slide.question && (
            <p className="slide__question anim-fade">
              <span>{ui.questionLabel}</span>
              {slide.question}
            </p>
          )}
        </div>

        <div className="visual-wrap anim-visual">
          <VisualStage slide={slide} />
        </div>
      </div>

      {!condensed && hasSupport && <Support slide={slide} />}

      {!condensed && isOpening && slide.points && (
        <div className="opening-index" aria-label={ui.lectureOverview}>
          {slide.points.map((point) => (
            <div key={point.term} className="opening-index__item">
              <span>{point.term}</span>
              <p>{point.text}</p>
            </div>
          ))}
        </div>
      )}

      <div className="slide__bottomline">
        <SourceChips slide={slide} onReference={onReference} />
        <span className="slide__counter" aria-hidden="true">
          {formatNumber(String(slide.n).padStart(2, "0"), lang)} / {formatNumber(50, lang)}
        </span>
      </div>
    </article>
  );
}
