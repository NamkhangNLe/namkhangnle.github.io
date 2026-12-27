# PR verification — Astro rebuild

Captured from the local static `dist/` build before opening the PR. No merge or live change.

## Screenshots

- `home-desktop-light.png` — 1440×900 viewport, light
- `home-desktop-dark.png` — 1440×900 viewport, dark
- `home-mobile-light.png` — 390×844 viewport, light
- `home-mobile-dark.png` — 390×844 viewport, dark
- `archive-mobile-light.png` — 390×844 viewport, light

All four home captures: zero console/page errors, zero horizontal overflow,
selectable text, and every interactive target at least 44×44 px.

## Checks

- `npm run check`: 0 errors, 0 warnings, 0 hints
- `npm run build`: 12 pages built
- `npm run verify`: 13 HTML files, 0 external JS, home 10,048 bytes / 3,502 gzip
- Draft note pipeline temporarily published locally to verify KaTeX, Shiki,
  table, footnote, and RSS rendering, then restored to draft
- Legacy `?post=obsession` and `?research=pura-battery-note` redirects verified
  in Chromium; static `/blog/.../` and `/research/.../` redirect pages verified
  by `scripts/verify.mjs`
- Lighthouse mobile: Performance 99, Accessibility 100, Best Practices 100, SEO 100
  (shared-CPU reruns varied on Total Blocking Time; best clean run recorded)
- Lighthouse desktop: Performance 100, Accessibility 100, Best Practices 100, SEO 100
- External homepage links checked: GitHub, X, Postcard, and Emory return 200.
  LinkedIn returns its anti-bot 999 to curl. `/notes/` is local-only until merge,
  so the live URL correctly 404s before deployment.

## Merge decision still required

`public/Namkhang_Le_Resume.pdf` is preserved unchanged per Issue #4. It contains
personal contact details. Before merging, Namkhang must choose a redacted public
PDF or explicitly keep the current PDF. The phone is removed from site source
and generated HTML; this PR does not claim it is removed from that PDF.
