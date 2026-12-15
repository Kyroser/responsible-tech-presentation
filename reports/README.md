# Lighthouse reports

Desktop Lighthouse runs against the production Vite build.

| File | Build | Performance | Accessibility | Best practices | SEO |
| --- | --- | ---: | ---: | ---: | ---: |
| `lighthouse-before.report.html` / `.json` | English, pre-optimisation | 97 | 100 | 100 | 92 |
| `lighthouse-after-fa.report.html` / `.json` | Persian default, final | 98 | 100 | 100 | 91 |
| `lighthouse-after-en.report.html` / `.json` | English, final | 99 | 100 | 100 | 92 |

Final Persian metrics: FCP 0.7 s, LCP 0.9 s, TBT 10 ms, CLS 0.001.
Final English metrics: FCP 0.7 s, LCP 0.8 s, TBT 0 ms, CLS 0.012.

Command used:

```bash
lighthouse 'http://127.0.0.1:4173/?lang=fa#/slide/1' \
  --preset=desktop \
  --chrome-flags='--headless --no-sandbox --disable-gpu' \
  --output=json,html \
  --output-path=reports/lighthouse-after-fa
```

The HTML files are self-contained and can be opened directly.
