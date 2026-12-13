import { CORE_REFERENCES, getReference } from "../data/references";
import { photoForSlide } from "../data/photos";
import type { Slide } from "../types";
import { VisualGraphic } from "./Visuals";

interface SlideViewProps {
  slide: Slide;
  onReference: (id: string) => void;
  onOpenArchive: () => void;
}

function SourceChips({ slide, onReference }: { slide: Slide; onReference: (id: string) => void }) {
  if (slide.sources.length === 0) {
    return (
      <div className="slide__sources">
        <span className="sources__label">Archive</span>
        <span className="sources__note">Full bibliography available in the reference archive.</span>
      </div>
    );
  }
  return (
    <div className="slide__sources" aria-label="Sources for this slide">
      <span className="sources__label">Sources</span>
      <div className="sources__list">
        {slide.sources.map((id) => {
          const reference = getReference(id);
          if (!reference) return null;
          return (
            <button
              key={id}
              type="button"
              className="source-chip"
              onClick={() => onReference(id)}
              aria-label={`Open reference: ${reference.authors} (${reference.year}), ${reference.title}`}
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
  const { visual } = slide;
  const photo = photoForSlide(slide.n);
  return (
    <figure className="visual" aria-label={visual.caption}>
      <div className="visual__frame" data-photo={photo ? "true" : undefined}>
        {photo && (
          <div className="visual__photo">
            <img
              src={photo.src}
              alt={photo.alt}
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
          <span className="visual__value" aria-hidden="true">{visual.value}</span>
          <VisualGraphic spec={visual} />
          <div className="visual__scan" aria-hidden="true" />
        </div>
        <div className="visual__footer">
          <span className="visual__label">{visual.label}</span>
          <figcaption>
            {visual.caption}
            {photo && (
              <span className="visual__credit">
                {" "}Image:{" "}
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

export function SlideView({ slide, onReference, onOpenArchive }: SlideViewProps) {
  const isOpening = slide.layout === "opening";
  const isClosing = slide.layout === "closing";
  const isReferences = slide.layout === "references";
  const hasSupport = Boolean(slide.panels || slide.steps || slide.metrics);
  const hasPoints = Boolean(slide.points?.length);

  if (isReferences) {
    return (
      <article className="slide slide--references" data-slide={slide.n} aria-labelledby={`slide-title-${slide.n}`}>
        <div className="slide__topline">
          <span className="slide__act">ACT {slide.act} <span>/ {slide.section}</span></span>
          <span className="slide__figcode">{slide.visual.code}</span>
        </div>
        <div className="references-layout">
          <div className="references-intro">
            <p className="eyebrow anim-fade">{slide.eyebrow}</p>
            <h1 id={`slide-title-${slide.n}`} className="slide__title anim-title">
              References, further reading
              <span className="slide__title-accent"> & academic sources</span>
            </h1>
            <p className="slide__thesis anim-fade">{slide.thesis}</p>
            <p className="references-note">{slide.body[0]}</p>
            <button type="button" className="button button--accent" onClick={onOpenArchive}>
              Open the complete source library
            </button>
          </div>
          <div className="references-list" data-scrollable tabIndex={0} role="region" aria-label="Scrollable list of core APA references">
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
          <span>APA 7 · Primary standards and official documents prioritised</span>
          <span>{CORE_REFERENCES.length} core sources · complete archive inside</span>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`slide slide--${slide.layout} slide--act-${slide.act} ${hasSupport ? "has-support" : ""} ${hasPoints ? "has-points" : ""}`}
      data-slide={slide.n}
      aria-labelledby={`slide-title-${slide.n}`}
    >
      <div className="slide__topline">
        <span className="slide__act">ACT {slide.act} <span>/ {slide.section}</span></span>
        <span className="slide__figcode">{slide.visual.code}</span>
      </div>

      <div className="slide__main">
        <div className={`slide__copy ${isOpening || isClosing ? "slide__copy--hero" : ""}`}>
          <p className="eyebrow anim-fade">{slide.eyebrow}</p>
          <h1 id={`slide-title-${slide.n}`} className="slide__title anim-title">
            {slide.title}
            {slide.titleAccent && <span className="slide__title-accent"> {slide.titleAccent}</span>}
          </h1>
          <p className="slide__thesis anim-fade">{slide.thesis}</p>

          {slide.body.map((paragraph, index) => (
            <p key={index} className="slide__body anim-fade">{paragraph}</p>
          ))}

          {slide.points && !isOpening && (
            <ul className="points">
              {slide.points.map((point) => (
                <li key={point.term} className="point anim-fade">
                  <span className="point__term">{point.term}</span>
                  <span className="point__text">{point.text}</span>
                </li>
              ))}
            </ul>
          )}

          {slide.quote && (
            <blockquote className="quote anim-fade">
              <p>“{slide.quote.text}”</p>
              <cite>{slide.quote.attribution}</cite>
            </blockquote>
          )}

          {slide.note && !(slide.layout === "case" && slide.metrics) && (
            <aside className="note anim-fade">
              <span className="note__label">{slide.note.label}</span>
              <h2>{slide.note.title}</h2>
              <p>{slide.note.text}</p>
            </aside>
          )}

          {slide.question && (
            <p className="slide__question anim-fade">
              <span>Question to carry</span>
              {slide.question}
            </p>
          )}
        </div>

        {!isReferences && (
          <div className="visual-wrap anim-visual">
            <VisualStage slide={slide} />
          </div>
        )}
      </div>

      {hasSupport && <Support slide={slide} />}

      {isOpening && slide.points && (
        <div className="opening-index" aria-label="Lecture overview">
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
          {String(slide.n).padStart(2, "0")} / 50
        </span>
      </div>
    </article>
  );
}
