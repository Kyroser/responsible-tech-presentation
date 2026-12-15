function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function buildPrintDeck(data, ui) {
  const deck = el("div", "print-deck");
  const fa = document.documentElement.lang === "fa";
  const digits = (value) => fa ? String(value).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]) : String(value);
  deck.setAttribute("aria-hidden", "true");

  const cover = el("section", "print-page print-page--cover");
  cover.append(
    el("p", "print-kicker", ui.printCoverKicker),
    el("h1", "print-cover-title", data.title),
    el("div", "print-cover-rule"),
    el("p", "print-cover-meta", ui.printCoverSub),
  );
  deck.append(cover);

  data.slides.forEach((slide, index) => {
    const page = el("section", "print-page");
    page.append(el("p", "print-section", `${ui.printSection}: ${slide.section} · ${digits(String(index + 1).padStart(2, "0"))} / ${digits(data.slides.length)}`));
    page.append(el("h2", "print-title", slide.title));

    if (slide.bullets.length) {
      const list = el("ul", "print-bullets");
      slide.bullets.forEach((bullet) => list.append(el("li", "", bullet)));
      page.append(list);
    }

    if (slide.body) page.append(el("p", "print-body", slide.body));
    if (slide.notes) {
      const notes = el("aside", "print-notes");
      notes.append(el("span", "print-notes-label", ui.printNotes), el("p", "", slide.notes));
      page.append(notes);
    }
    deck.append(page);
  });

  return deck;
}

export async function printPresentation(data, ui) {
  if (!data?.slides?.length) throw new Error("No presentation data");
  const previousTitle = document.title;
  const deck = buildPrintDeck(data, ui);
  document.body.append(deck);
  document.body.classList.add("is-printing");
  document.title = ui.pdfFileName;

  if (document.fonts?.ready) await document.fonts.ready;

  return new Promise((resolve) => {
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      window.removeEventListener("afterprint", cleanup);
      deck.remove();
      document.body.classList.remove("is-printing");
      document.title = previousTitle;
      resolve();
    };

    window.addEventListener("afterprint", cleanup, { once: true });
    requestAnimationFrame(() => {
      window.print();
    });
    window.setTimeout(cleanup, 60000);
  });
}
