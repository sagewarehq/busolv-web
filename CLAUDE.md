# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Marketing site for Busolv, an AI calorie counter app (iOS + Android). Static HTML, no framework, no dependencies. The Guide, Learn and FAQ are built from Markdown by `build.mjs`, and the built pages are committed, so the host serves the folder as it is. Deployed at busolv.app (see `CNAME`).

- `index.html` — landing page: one purple screen with the logo, a line, both store badges and links, after Superfit's (`sagewarehq/superfit`, `superfit-www/`)
- `content/` — **the source of the Guide, Learn and the FAQ**: `guide/<slug>.md`, `learn/<slug>.md`, `faq.md`
- `build.mjs` — writes `guide/`, `learn/`, `faq.html`, `health-disclaimer/`, `404.html`, `assets/search.json`, `sitemap.xml` and every page's footer. Never edit those by hand
- `guide/` — how to use the iPhone and Watch app, a page a task (served at `/guide/<slug>/`)
- `learn/` — losing, gaining and maintaining weight, counting calories, weighing food and nutrition, each with how it's done in Busolv. Its first page opens with the three goals (`CARDS` in `build.mjs`)
- `faq.html` — short answers that link to the Guide and Learn. Keep its address: the apps and search engines have it
- `health-disclaimer/`, `404.html` — written by the build too, with their words in `build.mjs`. The App Store listing of 1.3.71 links to the first. GitHub Pages shows the second for an address that isn't there
- `support/index.html` — help and contact (served at `/support/`), the App Store listing's support link
- `privacy-policy/index.html` — privacy policy (served at `/privacy-policy/`)
- `terms-of-use/index.html` — terms of service (served at `/terms-of-use/`)
- `assets/` — logo, `pattern.svg` (the tiled food icons, from Lucide, ISC licence), favicons, `docs.css` and `docs.js` (the built pages), `app/` (screenshots for the Guide and Learn), `food/` (pixel foods, from `food-pixels/out/`), `og.png` (link preview), App Store / Google Play badges. The screenshots and `busolv-icon-logo.png` aren't used by a page
- `.nojekyll` — tells GitHub Pages to serve the folder as it is, and not build `content/` into pages
- `sitemap.xml` — every page, written by the build
- `robots.txt` — lets every crawler in and points to the sitemap. Written by hand
- `f2a72ccb9b854dc78ee29edfa9059fcf.txt` — IndexNow key file (key: `f2a72ccb9b854dc78ee29edfa9059fcf`)

## Analytics

Every page carries, right after `<head>`: GA4 (`gtag.js`, ID `G-LW1SLTFTGT`) then Microsoft Clarity (`xqtms80tr7`). The built pages copy them from `index.html`. The other pages written by hand have their own: keep them in sync.

## Architecture

The pages written by hand (`index.html`, `support/`, `privacy-policy/`, `terms-of-use/`) are self-contained: CSS in a `<style>` block, no JS beyond analytics. Their header is duplicated and has to be changed in each. Their footer is the build's. The built pages share `assets/docs.css` and `assets/docs.js`.

- The brand purple is `#7653f6`, with white on it. `pattern.svg` drifts behind the landing page and every header, and stands still with Reduce Motion.
- Learn is black, like the app (`.learn` in `docs.css`). The Guide and FAQ are white with a purple header.
- Policy pages live in subdirectories (`privacy-policy/`, `terms-of-use/`, `support/`) so links are clean paths, not `.html` files — keep that pattern for new policy-style pages.
- App Store / Google Play URLs are hardcoded in `index.html`'s badge links — no config file.

## Changing the Guide, Learn or the FAQ

1. Edit or add a file in `content/`. The top of `build.mjs` says what the front matter and the Markdown can have.
2. Run `node build.mjs`. It stops at a broken link or Markdown it can't read.
3. Commit the source and the built pages together.

- **It describes the iPhone and Apple Watch app, 2.0.0 and later,** and was checked against `busolv-ios/`. When a screen or a label changes, change its article. Android isn't covered.
- **Use the app's own words** for anything to tap, in `backticks`.
- Every Learn article needs `## In Busolv`, `## Do it in Busolv` or `## Pick it in Busolv`: the build says under it that the steps are for 2.0 on iPhone, and ends the article with what Busolv is and `Get the app`.
- **Name no prices,** as the App Store listing doesn't. They change with the offer.
- A goal's article has the steps in the app first, then what to aim for and what to do if it isn't working.
- The numbers in `GOALS` in `build.mjs` are the setup screenshot's. Change them together.
- Learn is general advice, not medical. Articles on eating less or fasting say who should ask a doctor first.
- Removing or renaming an article breaks its address. The host has no redirects.
- Screenshots are of the made-up day in the App Store ones, `busolv-ios/docs/app-store/src/screens/`. A new one should have the same day: `cwebp -q 82 -resize 660 0 <name>.png -o assets/app/<name>.webp`.

## Running / previewing

Nothing to install. Links start at the root, so serve the folder instead of opening the files:

```
python3 -m http.server 8000
```

## Deployment

Static-first per global preferences: deploy as-is to Cloudflare Pages (or equivalent static host). `CNAME` pins the custom domain to `busolv.app`. No build command needed on the host.
