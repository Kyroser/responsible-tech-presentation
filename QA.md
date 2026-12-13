# Quality Assurance Report

**Project:** Ethics in Software Design & Responsible Technology
**Build:** React 19 + Vite 8 + TypeScript, static production build
**QA date:** 13 December 2026
**Scope:** 50-slide presentation, navigation, overlays, references, accessibility, responsive layouts, photography and GitHub Pages readiness

## 1. Build and static analysis

| Check | Result |
| --- | --- |
| Clean dependency install (`npm ci` in a fresh copy) | Pass — 36 packages installed |
| TypeScript production build (`npm run build`) | Pass |
| Vite production bundle | Pass — 59 files in `dist/` |
| Lint (`npm run lint`, Oxlint) | Pass — 0 errors, 0 warnings |
| Workflow YAML parse | Pass — `build` and `deploy` jobs detected |
| Console errors during browser QA | 0 |
| Failed network requests during browser QA | 0 |
| HTTP 4xx/5xx responses during browser QA | 0 |

The clean-install check was run in `/tmp/kilo/ci` from a copy of the repository without `node_modules` or `dist`, reproducing the GitHub Actions build path.

## 2. Slide completeness

| Check | Result |
| --- | --- |
| Slide count | 50 |
| Slide numbering | Exactly 1–50, no gaps, no duplicates |
| Acts | VII acts, 7/7/7/8/6/7/8 slides |
| Unique slide titles | 50 |
| Placeholder content | None found |
| Substantive copy | Every content slide has thesis, body prose, support content and source chips |
| Case-study slides | Cambridge Analytica, facial recognition/Gender Shades, COMPAS, Amazon recruiting, Horizon/Post Office, Therac-25, Boeing 737 MAX, Flock/Flash Crash, Robles v. Domino's |
| Quantitative claims | Key figures traced to WebAIM (2026), IEA (2024), NIST, ProPublica, Dressel & Farid, Buolamwini & Gebru, Obermeyer et al., ACM/IEEE and official enforcement documents |
| Source integrity | All 86 reference IDs used; no source ID missing from the library |
| Citation format | APA 7-style entries on slide 50 and in the searchable archive |

The presentation contains **86 references**, **41 core references** printed on slide 50, and per-slide source chips for every factual slide. Slide 50 opens the complete archive; the archive is searchable, filterable by act and includes DOI/URL links.

## 3. Academic review notes

- The WebAIM figure was updated to the **February 2026** Million report (95.9% of home pages with detected WCAG 2 failures).
- The Horizon case cites both the **Post Office (Horizon System) Offences Act 2024** and the **Post Office Horizon IT Inquiry**.
- Contested cases use careful language: the Cambridge Analytica slide notes that claims about psychographic targeting effectiveness remain contested; the COMPAS slide separates the ProPublica analysis, Northpointe's dispute, independent research and the fairness trade-off.
- The “nudge becomes manipulation” line is explicitly labelled an analytical summary rather than a quotation.
- Photographs are labelled as illustrative atmosphere and do not imply that a stock image depicts a named event.

## 4. Browser and responsive layout QA

Tested in headless Chromium via Playwright against the production build.

| Viewport | Slides checked | Result |
| --- | --- | --- |
| 1920×1080 desktop | 50 | Pass — no overflow or clipping |
| 1600×900 projector | 50 | Pass — no overflow or clipping |
| 1366×768 laptop | 50 | Pass — no overflow or clipping |
| 1024×768 tablet | 50 | Pass — no overflow or clipping |
| 390×844 mobile | 50 | Pass — no horizontal overflow; vertical document scroll works as intended |

Checks included:

- Slide bounds within the stage at desktop/projector sizes.
- No horizontal document overflow at any tested width.
- No text elements outside the viewport at desktop sizes.
- No unintended overlap between copy, support panels, metrics and opening index.
- Opening slide copy clears the three-item lecture index at every tested desktop size.
- All 24 photo placements load (20 unique local WebP files); no broken image requests.
- All 50 slides have one `h1` (slide 50 is the reference layout).
- Slide 50’s reference grid scrolls vertically without horizontal overflow; its scroll region is keyboard-focusable.
- Muted source and visual metadata remain within their containers.
- 50 distinct slide screenshots were generated and inspected for content presence and variation; no duplicates or blank frames.

## 5. Navigation and interaction QA

| Test | Result |
| --- | --- |
| `→` next slide | Pass |
| `←` previous slide | Pass |
| `Space` next slide | Pass |
| `Space` on a focused source chip | Pass — opens reference without advancing the slide |
| `Space` on the next button | Pass — advances exactly one slide |
| `Home` first slide | Pass |
| `End` last slide | Pass |
| `O` opens slide index with 50 cards | Pass |
| `?` opens keyboard help | Pass |
| `F` enters fullscreen; `Esc` exits | Pass in Chromium |
| `Esc` closes help, index, archive and reference modal | Pass |
| `Esc` closes archive while the search input has focus | Pass |
| Clicking dock previous/next | Pass |
| Clicking a source chip opens the correct reference | Pass |
| Reference modal exposes DOI/URL links | Pass |
| Archive search filters 86 references | Pass — e.g. “Nissenbaum” returns 1 result |
| Archive Escape returns focus and closes | Pass |
| Hash deep link (`/#/slide/37`) opens Safety by design | Pass |
| Touch swipe implementation | Present; mouse/keyboard path verified in automation |
| Overlay focus trap | Pass — 12 consecutive Tab presses stayed inside the panel |

## 6. Accessibility QA

`@axe-core/playwright` was run with the WCAG 2.0 A/AA and WCAG 2.1 A/AA rule sets on slides 1, 8, 25, 30 and 50, plus the slide index, source archive, help panel and reference modal.

**Result: 0 violations across all tested states.**

Additional checks:

- Skip link present and moves focus to main slide content.
- Semantic `article`, `h1`, navigation/button labels and dialog roles.
- Focus-visible outlines are defined globally.
- Reference archive and help panel trap Tab focus and restore prior focus on close.
- Scrollable reference list has `tabIndex={0}` and an accessible label.
- Photo credits meet contrast after correction; source and licence links are keyboard reachable.
- `prefers-reduced-motion: reduce` removes the intro, act curtain and GSAP transforms; content remains visible and static.
- All decorative SVG is hidden from assistive technology; figures have text labels and photographs have meaningful alt text.
- No analytics, tracking scripts, advertising or third-party runtime requests.

## 7. Art direction and motion

- Custom visual identity: Fraunces display serif, Archivo reading face, IBM Plex Mono metadata and a warm-bone-on-charcoal palette.
- Seven act accents: ember, brass, cold water, signal green, flesh and neon, blueprint, violet hour.
- 50 original SVG figures, with photo-backed visual frames on 24 slides to preserve contrast between photographic and diagram-only compositions.
- Local WebP photography is downsized, monochrome-graded and masked behind the diagrams; full-bleed atmospheric hero photographs appear on the opening and closing slides.
- GSAP transition timeline: slide fade/rise, title reveal, staggered copy, visual scale and masked photograph reveal.
- Pointer parallax, ambient hero drift, scan lines, progress bar and act curtain transitions.
- Motion is subtle and fully bypassed under reduced-motion preferences.

## 8. GitHub Pages readiness

| Check | Result |
| --- | --- |
| Vite `base: "./"` | Pass |
| Built HTML asset references are relative | Pass |
| Local production copy served at `/repo/` | Pass — HTTP 200 |
| Photographs resolved under `/repo/` | Pass — 1300px image loaded from `/repo/images/...` |
| Intro and hero background resolved under `/repo/` | Pass |
| Navigation under subpath | Pass |
| `IMAGE_CREDITS.md` served under `/repo/` | Pass — HTTP 200 |
| Favicon under `/repo/` | Pass — HTTP 200 |
| No 404s under subpath | Pass |
| GitHub Actions Pages workflow | Present and YAML-valid |

The workflow is `.github/workflows/deploy.yml` and uses `actions/configure-pages`, `actions/upload-pages-artifact` and `actions/deploy-pages`.

**Deployment status:** not deployed to a live GitHub repository in this workspace because no remote repository is configured. Local production and repository-subpath behaviour have been verified. The project is ready to deploy by pushing to `main` and selecting **GitHub Actions** as the Pages source.

## 9. Fixes made during QA

1. Replaced CSS multi-column reference scrolling with a scrollable CSS grid to stop horizontal overflow on slide 50.
2. Added `tabIndex` and an accessible label to the reference list.
3. Increased photo-credit text contrast from 3.66:1 to WCAG AA compliance.
4. Fixed `Esc` so it closes overlays even when focus is inside the archive search input.
5. Made mobile copy a single column and overrode the desktop points/note placement to prevent implicit second-column squeezing.
6. Prevented the opening slide’s copy from overlapping the lecture index by retuning the display title size.
7. Reduced the stagger translation to prevent transient text overlap during dense-slide reveals.
8. Resolved GitHub Pages image paths by resolving photos against `document.baseURI`.
9. Updated WebAIM 2024 figures to the February 2026 report.
10. Added the Horizon IT Inquiry source and connected previously unused further-reading references.
11. Prevented Space from both activating a focused button and advancing the slide; focused controls now use their native activation without double navigation.

## 10. Known limitations

- The presentation is a static site: there is no attendance tracking, saved progress or server-side personalisation.
- Some photographs are illustrative and intentionally do not show the real individuals or organisations in the cases.
- Automated accessibility checks cover representative slides and all overlays; automated tools cannot replace manual testing with disabled users or a screen-reader session.
- The fullscreen API requires a user gesture, as required by browsers; the automated Chromium test used a click and verified entry and exit.
- Live GitHub Pages deployment was not performed, as stated above.

## Reproduction commands

```bash
npm ci
npm run build
npm run preview
npm run lint
```

For the subpath check, copy `dist/` into a `repo/` directory served by any static server and open `/repo/`.
