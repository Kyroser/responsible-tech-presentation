> This is the previous English README. The primary, up-to-date documentation for the bilingual release is [`README.md`](README.md) (Persian).

# Ethics in Software Design & Responsible Technology

A 50-slide, seven-act academic presentation for a 60-minute university lecture, built as a cinematic interactive website rather than a conventional slide deck.

The presentation combines editorial typography, locally hosted photography and diagrams, GSAP transitions, keyboard-first navigation, a slide index, a full reference archive and a print-friendly static build. It requires no backend, no paid API and no analytics.

## Quick start

Requirements: Node.js 22 or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The default deck starts at slide 1.

To create and inspect a production build:

```bash
npm run build
npm run preview
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot module replacement. |
| `npm run build` | Type-check with TypeScript and build the static site into `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run lint` | Run Oxlint over the source. |

## Presentation controls

| Input | Action |
| --- | --- |
| `→`, `Space`, `PageDown` | Next slide |
| `←`, `PageUp` | Previous slide |
| `Home` / `End` | First / last slide |
| `O` | Open the slide index |
| `F` | Toggle fullscreen |
| `?` | Open keyboard help |
| `Esc` | Close an overlay or exit fullscreen |
| Swipe left / right | Move between slides on touch devices |

Mouse and trackpad users can use the dock controls, the slide index, the next/previous buttons and a vertical wheel gesture. The reference chips at the bottom of each slide open an APA-style source detail panel; the archive button opens the complete bibliography with search and act filters.

## Structure

```text
src/
  components/
    Presentation.tsx      Presentation state, navigation, GSAP transition orchestration
    SlideView.tsx         Per-slide layout and source chips
    Visuals.tsx           Original SVG visual language (50 distinct figures)
    Chrome.tsx            Top bar, dock, progress and act curtain
    Overlays.tsx          Slide index, reference archive, source modal and help
  data/
    acts.ts               Seven-act structure and colour system
    photos.ts             Curated local photographs, alt text and credits
    references.ts         86-source APA 7 library with act tags and core selections
    slides/               All 50 slides, grouped by act
  hooks/                  Fullscreen and reduced-motion hooks
  styles/                 Tokens, layout, chrome, overlays and responsive behaviour
public/
  images/                 Optimised local WebP photography
  IMAGE_CREDITS.md        Image provenance and licensing
```

Each act has its own accent colour and atmosphere while sharing the same grid, type scale, borders and motion grammar. The layout system includes opening, editorial, split, data, compare, case, framework, closing and references compositions.

## Content and sources

The 50 slides are written as self-contained educational content: a title, a central argument, explanatory prose, supporting evidence, examples, and a visual concept. They do not rely on speaker notes.

The bibliography prioritises primary standards and official documents, including:

- ACM Code of Ethics and Professional Conduct
- IEEE Code of Ethics
- UNESCO Recommendation on the Ethics of AI
- OECD AI Principles
- NIST AI Risk Management Framework and NIST SSDF
- GDPR, EDPB guidance and official enforcement decisions
- W3C WCAG 2.2 and the UN CRPD
- Peer-reviewed research and documented investigations

The complete archive contains 86 references. Forty-one core references are printed on slide 50, and every factual slide exposes its own source chips. Slide-level content distinguishes documented findings from interpretation and clearly labels analytical summaries. Sources are formatted in APA 7.

## Art direction and photography

The visual identity is original: deep charcoal and warm bone, Fraunces display type, Archivo for reading, IBM Plex Mono for metadata, fine rules, engraved SVG diagrams and a restrained cinematic grain. Photography is hosted locally as WebP and treated with a monochrome, duotone-compatible grade so it supports the diagrams without competing with the text.

All photographs are used as illustrative atmosphere, not as documentary evidence of the events discussed. Provenance, creator, licence and source links are recorded in [`public/IMAGE_CREDITS.md`](public/IMAGE_CREDITS.md) and repeated discreetly in each photographic visual.

## Accessibility and responsible design

- Semantic article, heading, navigation, dialog and button structure.
- Skip link, visible focus states, keyboard-operable navigation and focus trapping in overlays.
- `prefers-reduced-motion` support for GSAP and CSS motion, including the intro and act curtain.
- Meaningful alt text for photographs and figure labels for diagrams.
- No analytics, tracking pixels, third-party requests or dark patterns.
- Responsive layouts for projectors, laptops, tablets and phones; the 16:9 projector layout is the primary target.
- All slides remain reachable by keyboard and touch.

## GitHub Pages deployment

The project is preconfigured for GitHub Pages.

1. Push the repository to GitHub with the default branch named `main`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main`, or run the **Deploy presentation to GitHub Pages** workflow manually from the Actions tab.
4. The workflow installs dependencies, builds the site, uploads `dist/` and deploys it. The deployed URL is shown in the workflow's `github-pages` environment.

`vite.config.ts` uses `base: "./"`, so the same build works at a user site (`https://user.github.io/`) and a project subpath (`https://user.github.io/repository/`). Assets are requested relative to the deployed `index.html`; no hard-coded repository name is required.

The workflow is in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Deployment has not been performed in this workspace because there is no remote repository; the local production build and subpath asset resolution have been verified.

## Quality assurance

A browser-level QA pass covers all 50 slides at 1920×1080, 1600×900, 1366×768, 1024×768 and 390×844, plus navigation, overlays, reduced motion, reference scrolling and asset loading. The results and the exact checks performed are documented in [`QA.md`](QA.md).

## Assumptions

- The lecture is delivered in English and uses a 16:9 projector as the primary display.
- The site is intentionally static; there is no attendance, analytics or persistence layer.
- Where a public case remains contested, the slide reports the documented finding and labels interpretation.
- Photographs are illustrative. The deck does not imply that a stock photograph depicts a named real-world event.

## Licence

The presentation code and original written content are provided for educational use. Third-party photographs retain the licences recorded in [`public/IMAGE_CREDITS.md`](public/IMAGE_CREDITS.md). Academic works remain the property of their respective authors and publishers.
