# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Marketing site for Busolv, an AI calorie counter app (iOS + Android). Static HTML, no build step, no framework, no dependencies. Deployed at busolv.app (see `CNAME`).

- `index.html` — landing page (hero, download dropdown, screenshots, community links)
- `faq.html` — FAQ accordion page
- `privacy-policy/index.html` — privacy policy (served at `/privacy-policy/`)
- `terms-of-use/index.html` — terms of service (served at `/terms-of-use/`)
- `assets/` — logo, App Store / Google Play badges, screenshots
- `sitemap.xml` — all 4 pages
- `f2a72ccb9b854dc78ee29edfa9059fcf.txt` — IndexNow key file (key: `f2a72ccb9b854dc78ee29edfa9059fcf`)

## Analytics

All 4 pages carry, right after `<head>`: GA4 (`gtag.js`, ID `G-LW1SLTFTGT`) then Microsoft Clarity (`xqtms80tr7`). Keep both in sync across files if changed — no shared partial.

## Architecture

Each HTML file is fully self-contained: CSS in a `<style>` block in its own `<head>`, small inline `<script>` at the bottom of pages that need JS. No shared stylesheet or JS file, no templating — header/footer/nav markup is duplicated across all four pages and must be updated in each file individually when changed.

- `index.html` has platform-aware download logic: nav download button detects iOS/Android via user agent and opens the matching store link directly; otherwise opens a dropdown (`#download-dropdown`) with both store badges.
- `faq.html` has a plain accordion: click toggles `.active` on `.faq-item`, closes other open items.
- Policy pages live in subdirectories (`privacy-policy/`, `terms-of-use/`) so links are clean paths, not `.html` files — keep that pattern for new policy-style pages.
- App Store / Google Play URLs are hardcoded in `index.html`'s script block — no config file.

## Running / previewing

No build or install step. Open the HTML files directly in a browser, or serve locally:

```
python3 -m http.server 8000
```

## Deployment

Static-first per global preferences: deploy as-is to Cloudflare Pages (or equivalent static host). `CNAME` pins the custom domain to `busolv.app`. No build command needed.
