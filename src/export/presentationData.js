export function buildPresentationData(content) {
  return {
    title: content.ui.siteTitle,
    subtitle: content.ui.introSub,
    slides: content.slides.map((slide) => {
      const notes = [];
      if (slide.note) notes.push(`${slide.note.title}: ${slide.note.text}`);
      if (slide.quote) notes.push(`${slide.quote.text} — ${slide.quote.attribution}`);
      if (slide.metrics?.length) {
        notes.push(slide.metrics.map((metric) => `${metric.value} — ${metric.label}${metric.detail ? ` (${metric.detail})` : ""}`).join(" · "));
      }
      if (slide.question) notes.push(slide.question);
      if (!notes.length) notes.push(slide.thesis);

      return {
        kind: slide.layout === "opening" || slide.layout === "closing" ? "divider" : "content",
        section: slide.section,
        title: [slide.title, slide.titleAccent].filter(Boolean).join(" "),
        bullets: (slide.points ?? []).map((point) => `${point.term}: ${point.text}`),
        body: slide.body.join("\n\n"),
        notes: notes.join("\n\n"),
      };
    }),
  };
}
