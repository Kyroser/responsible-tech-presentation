# Ethics in Software Design & Responsible Technology

A 50-slide academic presentation delivered as a cinematic, interactive website rather than a conventional slide deck. It ships in two editions: the complete English presentation, and a condensed Persian edition with full RTL support and full explanatory text kept in an accessible “More explanation” dialog. Both editions can be exported from the site as a print-ready PDF or an editable PowerPoint file.

- **Live site:** <https://kyroser.github.io/responsible-tech-presentation/>
- **Repository:** <https://github.com/kyroser/responsible-tech-presentation>
- **Quality report:** [`QA.md`](QA.md)
- **Image credits and licences:** [`public/IMAGE_CREDITS.md`](public/IMAGE_CREDITS.md)

The presentation covers 50 slides in 7 sections, from the foundations of ethical design to privacy, algorithmic fairness, accessibility, responsible engineering, emerging AI risks and professional responsibility. The 86-source bibliography is shared by both editions and remains unchanged.

## Features

- **Bilingual switching:** `?lang=fa` / `?lang=en` plus `localStorage`; the FA / EN switch stays visible in the header and the active language is highlighted.
- **Full RTL Persian edition:** `lang="fa"`, `dir="rtl"`, mirrored navigation and entry direction, Persian numerals, Vazirmatn (self-hosted, weights 400/500/800), 1.9 line-height and RTL-aware SVG posters.
- **Condensed Persian slides:** each Persian content slide shows a title, thesis and at most three key points, capped at 90 words. The complete body remains available in the “توضیح بیشتر” dialog, closed by default.
- **Light mode by default:** ambient CSS loops, backdrop blur and parallax are off unless the user enables full effects. GSAP is loaded lazily only in that optional mode.
- **PDF export:** built from a temporary print-only deck with no third-party library. Cover page, one landscape A4 page per slide, section labels and instructor notes.
- **PPTX export:** generated on demand with `pptxgenjs@3.12.0` from a CDN. The custom 16:9 layout is 13.333 × 7.5 inches, with RTL text, right alignment and speaker notes.
- **Performance:** only the current slide is mounted; the English content pack, SVG library, overlays, exports and GSAP are split into dynamic chunks; slide updates use React transitions; Persian diagrams are pre-rendered WebP posters.
- **Accessible by design:** semantic landmarks, keyboard navigation, focus trapping, reduced-motion support, visible focus states, alt text, AA contrast and no analytics or tracking.
- **Static hosting:** no backend, no paid API and no runtime third-party requests.

## Quick start

Requires Node.js 22 or newer and npm.

```bash
npm install
npm run dev
```

Build and inspect the production output:

```bash
npm run build
npm run preview
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot module replacement |
| `npm run build` | Type-check with TypeScript and build the static site into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run Oxlint over the source |

## Presentation controls

| Input | Action |
| --- | --- |
| `→`, `Space`, `PageDown` | Next slide (English) |
| `←`, `PageUp` | Previous slide (English) |
| `←` | Next slide in Persian RTL |
| `→` | Previous slide in Persian RTL |
| `Home` / `End` | First / last slide |
| `O` | Open the slide index |
| `F` | Toggle fullscreen |
| `?` | Open keyboard and accessibility help |
| `Esc` | Close an overlay, close the full-text dialog or exit fullscreen |
| Swipe left / right | Move between slides on touch devices; direction reverses in RTL |

Mouse and trackpad users can use the fixed dock, the slide index, the reference chips and wheel navigation. In Persian, navigation arrows and slide entry animate in the opposite direction. The “Light mode” switch lives in the help panel (`?`) and is on by default.

## Exporting

Both buttons sit in a fixed bottom bar, hidden when printing and repositioned above the dock on small screens.

- **PDF:** opens the browser print dialog from a generated print-only branch. Choose “Save as PDF”. Text remains selectable, including Persian text. The file is a cover plus 50 landscape A4 pages, with an instructor note under every slide.
- **PowerPoint:** creates `ارائه-فناوری-مسئولانه.pptx` in Persian or `responsible-technology-presentation.pptx` in English. The library is injected from a CDN only on first click. PowerPoint substitutes a font if Vazirmatn is not installed on the destination computer.

The presentation exposes the same plain-text contract to both exporters:

```js
window.__PRESENTATION__ = {
  title,
  subtitle,
  slides: [{ kind, section, title, bullets, body, notes }],
};
```

## Project structure

```text
src/
  components/
    Presentation.tsx      Current slide state, navigation, language direction and entry motion
    SlideView.tsx         English full layout, Persian condensed layout and full-text dialog
    Chrome.tsx            Header, language switch, dock, progress and section curtain
    Overlays.tsx          Slide index, source library, reference modal and help
    OverlayHost.tsx       Lazy boundary for overlay modules
    ExportBar.tsx         PDF and PowerPoint buttons, busy states and toasts
    Visuals.tsx           Original SVG language for the English edition
  content/
    en.js                 English content adapter and UI copy
    fa.js                 Persian content adapter, UI copy and section metadata
    fa-slides-01-10.js    Persian translations, slides 1–10
    fa-slides-11-20.js    Persian translations, slides 11–20
    fa-slides-21-30.js    Persian translations, slides 21–30
    fa-slides-31-40.js    Persian translations, slides 31–40
    fa-slides-41-50.js    Persian translations, slides 41–50
    glossary.js           Fixed English → Persian terminology
    format.js             Persian digits, decimal and percent formatting
    languageContext.ts    Language context and hook
    LanguageContext.tsx   Language provider, URL and localStorage persistence
  data/
    slides/               Original English slide definitions
    acts.ts               Seven section identities and accents
    references.ts         86 shared references
    photos.ts             Local photographs, alt text and credits
  export/
    presentationData.js   window.__PRESENTATION__ adapter
    print.js              Print-only PDF deck
    pptx.js               Lazy PptxGenJS loader and slide builder
  styles/
    tokens.css            Design tokens and spacing scale
    base.css              Reset, typography, focus and colour
    chrome.css            Header, dock, progress and section curtain
    slide.css             English slide compositions and 50 visual frames
    overlays.css          Slide index, archive, reference modal and help
    responsive.css        Tablet and mobile adjustments
    i18n.css              RTL, Persian typography, condensed layout and light mode
    export.css            Export bar and toast
    print.css             A4 print layout
```

## English and Persian content

English remains the full original edition. Its slide data, slide order and 86 references are not rewritten by the bilingual layer. The English content adapter exposes those definitions without duplicating the text.

The Persian edition keeps the same argument and evidence but changes the presentation density: the slide shows a title, thesis and up to three points; the full translated body, panels, steps, metrics, notes and quotes remain in the “توضیح بیشتر” dialog. The glossary in `src/content/glossary.js` keeps terminology consistent across all 50 slides.

## GitHub Pages deployment

The repository is configured for GitHub Pages with a relative Vite base, so it works at a user site or a project subpath.

1. Push the `main` branch to GitHub.
2. Open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. The workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) installs dependencies with `npm ci`, runs the production build, uploads `dist/` and deploys it.

Assets, Persian visual posters and exported documents use paths relative to the deployed `index.html` (via `document.baseURI` where needed), so the build works under `/responsible-tech-presentation/` without a hard-coded repository name. The production build has been tested locally under a `/repo/` subpath. A live deployment should be confirmed in the repository’s Actions tab after pushing.

## Quality and accessibility

The project is checked with:

- `npm ci`, `npm run build` and `npm run lint`;
- browser-level checks of all 50 slides in both languages at desktop, projector, laptop, tablet and mobile sizes;
- axe-core WCAG 2.0/2.1/2.2 A/AA checks on slides, the full-text dialog, overlays and the help panel;
- keyboard, focus-trap, fullscreen, reduced-motion, language-persistence and RTL tests;
- PDF and PowerPoint export tests in both languages;
- Lighthouse desktop audits for the Persian and English entry points.

Metrics and the detailed checklist are kept in [`QA.md`](QA.md). Local Lighthouse reports are ignored by Git and are not part of the repository.
