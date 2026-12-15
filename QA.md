# Quality Assurance Report

**Project:** Ethics in Software Design & Responsible Technology
**Repository:** `kyroser/responsible-tech-presentation`
**Build:** React 19.2 + Vite 8 + TypeScript, static production build
**QA date:** 15 December 2026
**Scope:** 50 slides in English and Persian, RTL, content condensation, navigation, overlays, exports, accessibility, responsive layouts, performance and GitHub Pages readiness

## 1. Build and static analysis

| Check | Result |
| --- | --- |
| Clean dependency install (`npm ci` in a fresh copy) | Pass — 37 packages |
| Production build (`npm run build`) | Pass |
| Production output | `dist/`, local assets only |
| Lint (`npm run lint`, Oxlint) | Pass — 0 errors, 0 warnings |
| GitHub Actions YAML | Valid `build` + `deploy` jobs |
| Runtime console errors during 600 slide loads | 0 |
| Failed network requests | 0 |
| HTTP 4xx/5xx responses | 0 |

The `npm ci` check was run in `/tmp/kilo/ci2` from a copy without `node_modules` or `dist`, matching the workflow path.

## 2. Slide and bilingual completeness

| Check | Result |
| --- | --- |
| Slide count | 50 |
| Slide order | Unchanged |
| English slide text and source numbering | Unchanged apart from the permitted slide-1 note in `act1.ts` and the three permitted UI strings in `en.js`; source numbering unchanged |
| Persian keys | 50 / 50 |
| Persian visible content | Title + thesis + exactly 3 points on slides 1–49; slide 50 uses its full reference layout |
| Persian visible word cap | Pass — maximum measured 79 words; hard ceiling 90 |
| Persian body | Present in hidden full-text layer and opened through «توضیح بیشتر» |
| Persian body visible by default | No |
| Persian source slide / archive | Present in both languages; APA records remain in English |
| Language state | `?lang=fa` / `?lang=en` + `localStorage`, FA/EN toggle in the header |
| `lang` / `dir` | `fa`/`rtl` or `en`/`ltr`; set before paint by a small head script and confirmed in React |
| Persian numerals | ۰–۹, decimal `٫`, percent `٪` in Persian strings and UI counts |
| Glossary | Fixed terminology table in `src/content/glossary.js`, including the approved terms for this polish pass |
| ZWNJ | Checked across Persian content and UI copy |

The English source remains the previous 50-slide content, except for the single permitted slide-1 note change and the three permitted UI strings. The bilingual layer adds a separate Persian rendering; it does not reorder slides or alter references.

## 3. Browser and responsive layout QA

Tested in headless Chromium against the production build.

| Viewport | English | Persian | Result |
| --- | ---: | ---: | --- |
| 1920×1080 desktop | 50 | 50 | Pass |
| 1600×900 projector | 50 | 50 | Pass |
| 1366×768 laptop | 50 | 50 | Pass |
| 1024×768 tablet | 50 | 50 | Pass |
| 390×844 mobile | 50 | 50 | Pass |

**600 slide loads total.** Checks included:

- No horizontal document overflow.
- No text clipped outside the viewport at desktop sizes.
- No unintended overlap of copy, support panels, bottom line or export bar.
- Slide bounds fit within the stage at desktop sizes.
- All 49 Persian visual posters and all 20 Persian photo derivatives load with non-zero natural dimensions.
- English visual SVGs still render.
- Slide 50 reference grid scrolls vertically without horizontal overflow and is keyboard-focusable.
- Persian condensed slides keep the body hidden and expose «توضیح بیشتر».
- English slides keep the body, support and quote/note content.
- Mobile vertical scrolling reaches all content; no horizontal scroll.
- Export bar sits in the fixed dock on desktop and above the dock on mobile.
- No dock/export overlap after retaining the hidden meta grid cell.

## 4. Accessibility QA

`@axe-core/playwright` was run with WCAG 2.0 A/AA, WCAG 2.1 A/AA and WCAG 2.2 AA rules on:

- slides 1, 8, 30 and 50 in both languages;
- the Persian full-text dialog.

**9 audited states, 0 violations.**

Additional checks:

- One `h1` per content slide; slide titles announced through `aria-live`.
- Decorative visuals and SVG diagrams are `aria-hidden`.
- Persian text uses Vazirmatn at 800 for headings; Persian line-height is at least 1.9.
- Projector point text is at least 24px at 1600×900 and 1920×1080.
- Photo credits meet WCAG AA contrast; source/licence links are keyboard reachable.
- Language toggle exposes `aria-pressed`; the effect switch exposes `aria-pressed`.
- Focus returns to the source chip or archive button after closing overlays.
- The native full-text dialog traps focus and blocks slide navigation while open.
- `Esc` closes overlays, closes the full-text dialog, and exits fullscreen.
- `prefers-reduced-motion` removes GSAP/WAAPI/CSS motion.
- No analytics, tracking, ads or third-party runtime requests.
- Reference records are marked `lang="en" dir="ltr"` inside the Persian interface so assistive technology pronounces them correctly.

## 5. Navigation and interaction QA

| Test | Result |
| --- | --- |
| `→` / `Space` next in English | Pass |
| `←` / `PageUp` previous in English | Pass |
| `←` next and `→` previous in Persian RTL | Pass |
| `Home` / `End` | Pass |
| `O` slide index | Pass |
| `?` help panel | Pass |
| `F` / fullscreen button | Pass in Chromium |
| `Esc` from archive search input | Pass |
| `Space` on a focused source chip or nav button | Pass; native activation only, no double navigation |
| Touch swipe direction reverses in RTL | Implemented; mouse/keyboard paths verified |
| Source chip and modal links | Pass |
| Archive search | Pass — e.g. “Nissenbaum” filters to one record |
| Full-text dialog blocks arrow-key slide changes | Pass |
| Hash deep link | Pass |
| Language toggle preserves the current slide | Pass |
| Language persistence after reload | Pass |

## 6. Performance

### Lighthouse Desktop

| Version | Performance | Accessibility | Best Practices | SEO | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Before — English | 97 | 100 | 100 | 92 | 80 ms | 0.02 |
| After — Persian default | **98** | **100** | 100 | 91 | **0 ms** | **0.001** |
| After — English | **99** | **100** | 100 | 92 | **0 ms** | 0.012 |

Lighthouse reports are generated locally and ignored by Git; they are not part of the repository.

### Runtime measurements

- 50-slide Persian traversal at 1600×900: **no long task above 50 ms** in the final run.
- Frame pacing over 195 frames during repeated slide changes: average **16.5 ms**, p95 **16.7 ms**, no frame above 20 ms in the final run.
- Default light mode: **no GSAP request**; GSAP is loaded only after the user disables light mode.
- Only the current slide is mounted; overlays, exports, GSAP, the English content pack and the English SVG library are dynamic chunks. The Persian entry does not download the English content pack.
- 49 Persian diagrams are pre-rendered WebP posters; the full SVG component tree is not mounted in Persian mode.
- Persian photos are pre-graded 900px WebP derivatives; no runtime `filter` or `backdrop-filter` is applied to them.
- Act curtain and GSAP timeline are disabled in default light mode; the CSS entry is one-shot.
- React `startTransition` breaks slide commits into yielding work.
- Visual layer uses `contain: layout paint`.
- Next-slide photo/poster is preloaded and `decode()`d.
- Persian UI labels no longer show the decorative atmosphere strings, and the former duration claims and their unused UI keys were removed.

No claim is made that every possible browser or low-power device will be free of frame drops. The measured desktop/projector build meets the target profiles. The original brief mentioned a simultaneous `framer-motion` dependency; this repository used React 19 and GSAP only, so there was no duplicate animation library to remove.

## 7. Export QA

### PDF

| Check | Result |
| --- | --- |
| Dynamic print deck built only on click | Pass |
| Pages | 51 — cover + 50 slides, 50 instructor notes |
| Page size | A4 landscape |
| One slide per page | Pass |
| Section label above title | Pass |
| Instructor notes with dashed separator | Pass — 50 notes (one per slide) |
| `document.title` filename | Pass; restored after print |
| Deck removed after `afterprint` | Pass |
| Persian text shaping/selectable text | Native browser print path |

### PowerPoint

| Check | Result |
| --- | --- |
| Lazy CDN load of `pptxgenjs@3.12.0` | Pass; not in initial bundle |
| Download filename | `ارائه-فناوری-مسئولانه.pptx` |
| Slide count | 50 |
| Notes slides | 50, via `addNotes` |
| Layout | 13.333 × 7.5 in (12191695 × 6858000 EMU) |
| RTL | `rtl="1"` and right alignment present in slide XML |
| Font | `Vazirmatn` typefaces present |
| Button busy state / toast | Pass |
| No data / CDN failure path | User-facing Persian error messages implemented |

## 8. GitHub Pages readiness

| Check | Result |
| --- | --- |
| `vite.config.ts` base | `./` |
| Assets under `/repo/` | Pass |
| Persian poster under `/repo/visuals/` | Pass — 900px image loaded |
| Persian photo under `/repo/images/duo/` | Pass — 900px image loaded |
| Language toggle under subpath | Pass |
| `IMAGE_CREDITS.md` under `/repo/` | Pass |
| No 404s under `/repo/` | Pass |
| Actions workflow | `.github/workflows/deploy.yml` |

**Deployment status:** not pushed or deployed from this workspace. Live deployment can only be confirmed after the workflow runs in GitHub. The production build and repository-subpath behaviour were verified locally.

## 9. Known limitations

- Automated accessibility audits cannot replace manual screen-reader testing with disabled users.
- The Persian visual posters are static images of the original SVG diagrams; they intentionally omit embedded English diagram labels, which are represented by the translated visual caption and accessible figure label.
- The live GitHub Pages URL was not re-deployed or verified as the new build from this environment.
- PowerPoint font substitution depends on the destination machine; the UI states this next to the export button.
- Lighthouse and frame timings are from headless Chromium in this workspace. Results can vary by GPU, display refresh rate and browser.

## 10. Reproduction

```bash
npm ci
npm run build
npm run preview
npm run lint
```

Then verify `?lang=fa` and `?lang=en`, open the full-text dialog, run both exports, and serve `dist/` from a `repo/` subdirectory for the GitHub Pages path check.
