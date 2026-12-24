# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Marketing site for Busolv, an AI calorie counter app (iOS + Android). Static HTML, no build step, no framework, no dependencies. Deployed at busolv.app (see `CNAME`).

- `index.html` — landing page: one purple screen with the logo, a line, both store badges and links, after Superfit's (`sagewarehq/superfit`, `superfit-www/`)
- `faq.html` — FAQ accordion page
- `support/index.html` — help and contact (served at `/support/`), the App Store listing's support link
- `privacy-policy/index.html` — privacy policy (served at `/privacy-policy/`)
- `terms-of-use/index.html` — terms of service (served at `/terms-of-use/`)
- `assets/` — logo, `pattern.svg` (the tiled food icons, from Lucide, ISC licence), favicons, `og.png` (link preview), App Store / Google Play badges. The screenshots and `busolv-icon-logo.png` aren't used by a page
- `sitemap.xml` — all 5 pages
- `f2a72ccb9b854dc78ee29edfa9059fcf.txt` — IndexNow key file (key: `f2a72ccb9b854dc78ee29edfa9059fcf`)

## Analytics

All 5 pages carry, right after `<head>`: GA4 (`gtag.js`, ID `G-LW1SLTFTGT`) then Microsoft Clarity (`xqtms80tr7`). Keep both in sync across files if changed — no shared partial.

## Architecture

Each HTML file is fully self-contained: CSS in a `<style>` block in its own `<head>`, no page needs JS beyond analytics. No shared stylesheet or JS file, no templating — header/footer/nav markup is duplicated across all five pages and must be updated in each file individually when changed.

- The brand purple is `#7653f6`, with white on it. `pattern.svg` drifts behind the landing page and every header, and stands still with Reduce Motion.
- `faq.html` is `<details>` elements; no page has JS of its own.
- Policy pages live in subdirectories (`privacy-policy/`, `terms-of-use/`, `support/`) so links are clean paths, not `.html` files — keep that pattern for new policy-style pages.
- App Store / Google Play URLs are hardcoded in `index.html`'s badge links — no config file.

## Running / previewing

No build or install step. Open the HTML files directly in a browser, or serve locally:

```
python3 -m http.server 8000
```

## Deployment

Static-first per global preferences: deploy as-is to Cloudflare Pages (or equivalent static host). `CNAME` pins the custom domain to `busolv.app`. No build command needed.
