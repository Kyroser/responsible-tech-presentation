const SOURCES = [
  "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js",
  "https://unpkg.com/pptxgenjs@3.12.0/dist/pptxgen.bundle.js",
];

let loading;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (window.PptxGenJS) return resolve();
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = () => (window.PptxGenJS ? resolve() : reject(new Error("PptxGenJS global missing")));
    script.onerror = () => reject(new Error("PptxGenJS failed to load"));
    document.head.append(script);
  });
}

async function ensurePptx() {
  if (window.PptxGenJS) return window.PptxGenJS;
  if (!loading) {
    loading = (async () => {
      let lastError;
      for (const src of SOURCES) {
        try {
          await loadScript(src);
          if (window.PptxGenJS) return window.PptxGenJS;
        } catch (error) {
          lastError = error;
        }
      }
      throw lastError ?? new Error("PptxGenJS unavailable");
    })();
  }
  return loading;
}

export async function exportPowerPoint(data, ui) {
  if (!data?.slides?.length) throw new Error("No presentation data");
  const PptxGenJS = await ensurePptx();
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "RESPONSIBLE_WIDE", width: 13.333, height: 7.5 });
  pptx.layout = "RESPONSIBLE_WIDE";
  pptx.author = "Ethics in Software Design";
  pptx.subject = data.subtitle;
  pptx.title = data.title;
  pptx.company = "Responsible Technology";
  pptx.lang = document.documentElement.lang === "fa" ? "fa-IR" : "en-US";
  pptx.theme = {
    headFontFace: "Vazirmatn",
    bodyFontFace: "Vazirmatn",
    lang: pptx.lang,
  };

  const rtl = document.documentElement.dir === "rtl";
  const ink = "0B0B0C";
  const bone = "F0E7D7";
  const faint = "A69E90";
  const accent = "FF5C35";
  const safeText = (value) => String(value ?? "").replace(/<[^>]*>/g, "");

  data.slides.forEach((slide, index) => {
    const s = pptx.addSlide();
    s.background = { color: ink };
    const isCover = index === 0;
    const titleSize = isCover ? 36 : slide.title.length > 72 ? 22 : 28;
    const titleY = isCover ? 2.05 : 0.95;

    s.addText(safeText(slide.section).toUpperCase(), {
      x: 0.65, y: 0.35, w: 8.2, h: 0.3,
      fontFace: "Vazirmatn", fontSize: 10, color: accent, charSpacing: 1.4,
      rtlMode: rtl, align: rtl ? "right" : "left",
    });

    s.addText(safeText(slide.title), {
      x: 0.65, y: titleY, w: 12, h: isCover ? 1.6 : 1.15,
      fontFace: "Vazirmatn", fontSize: titleSize, bold: true, color: bone,
      breakLine: false, rtlMode: rtl, align: rtl ? "right" : "left", valign: "top",
    });

    s.addShape(pptx.ShapeType.line, {
      x: 0.65, y: isCover ? 3.95 : 2.25, w: 2.2, h: 0,
      line: { color: accent, width: 1.2 },
    });

    if (isCover) {
      s.addText(safeText(data.subtitle), {
        x: 0.65, y: 4.2, w: 10.8, h: 0.6,
        fontFace: "Vazirmatn", fontSize: 16, color: faint,
        rtlMode: rtl, align: rtl ? "right" : "left",
      });
    } else if (slide.bullets.length) {
      const bullets = slide.bullets.map((text) => ({
        text: safeText(text),
        options: {
          bullet: { code: "2022" },
          breakLine: true,
          rtlMode: rtl,
          align: rtl ? "right" : "left",
        },
      }));
      s.addText(bullets, {
        x: 0.65, y: 2.55, w: 12, h: 3.9,
        fontFace: "Vazirmatn", fontSize: 17, color: bone, breakLine: true,
        paraSpaceAfterPt: 10, rtlMode: rtl, align: rtl ? "right" : "left", valign: "top",
      });
    }

    s.addText(`${String(index + 1).padStart(2, "0")} / ${data.slides.length}`, {
      x: 10.8, y: 7.04, w: 1.85, h: 0.2,
      fontFace: "Vazirmatn", fontSize: 9, color: faint, align: "right",
    });

    s.addNotes(`${safeText(slide.body)}\n\n${safeText(slide.notes)}`.trim());
  });

  await pptx.writeFile({ fileName: ui.pptFileName });
}
