// Builds the Guide (/guide/), Learn (/learn/), the FAQ (/faq.html), the health disclaimer, 404.html, sitemap.xml and every page's footer.
//
//   node build.mjs
//
// The sources are Markdown in content/: guide/<slug>.md, learn/<slug>.md and faq.md. The pages it writes are
// committed next to them, since the host serves this folder as it is. Never edit those by hand.
//
// An article starts with front matter: title, section (one of SITES' below), order (its place in the section),
// description (one sentence: search results and under the title), keywords (more words for the search), pro: true
// (a PRO badge) and also: <site>/<slug>, … (what to read next).
//
// The Markdown is a small part of it: ## and ###, paragraphs, "- " and "1. " lists, | tables |, **bold**, *italic*,
// [links](/guide/…), `what to tap`, "> " for a note, and ![what it shows](journal) for assets/app/journal.webp, or
// several of those on lines of their own to have them side by side.
// And three drawn ones: !goals(Cut, Fast Cut) has the seven goals with the first picked and the others in reach,
// !range(71 kg, 73 kg) has weeks inside a range, and !scale(rice = 180 g = Rice: 180 g; …) has kitchen scales side by
// side, each with foods of assets/food/, what it reads and what it says under it. "none" is a scale with nothing on.
// "### 1. Title" is a step, with its number in a circle. Anything else stops the build, and so does a link to a page or a heading that isn't there.

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const ORIGIN = 'https://busolv.app'
const SITES = {
  guide: {
    name: 'Guide', heading: 'How to use Busolv', intro: 'Every screen of Busolv 2.0 on iPhone and Apple Watch, one task at a time.',
    sections: ['Getting started', 'Logging food', 'Plan and progress', 'Solv and more', 'Settings and account'],
  },
  learn: {
    name: 'Learn', heading: 'Lose, gain or maintain weight', intro: 'Busolv is a calorie and nutrition tracking app. Here’s how to do each one with it.',
    sections: ['Your goal', 'Counting calories', 'Weighing your food', 'Food and your body'],
  },
}
// The first page of Learn opens with these, after "Which goal fits you?".
const CHOOSE = 'cut-bulk-or-maintain'
const CARDS = [
  { slug: 'how-to-cut', name: 'Lose weight', line: 'Eat a bit less than you use', icon: 'M9 14L20 25L26 19L39 33M39 23V33H29' },
  { slug: 'how-to-bulk', name: 'Gain weight', line: 'Eat a bit more, and lift', icon: 'M9 34L20 23L26 29L39 15M39 25V15H29' },
  { slug: 'how-to-maintain', name: 'Maintain weight', line: 'Stay in your range', icon: 'M9 24H39M15 17L8.5 24L15 31M33 17L39.5 24L33 31' },
]
// Setup's, for the made-up person in the screenshots.
const GOALS = [['Fast Cut', '−0.6 kg/wk', '1,703'], ['Cut', '−0.4 kg/wk', '1,919'], ['Slow Cut', '−0.2 kg/wk', '2,135'], ['Maintain', 'hold weight', '2,351'], ['Slow Bulk', '+0.2 kg/wk', '2,567'], ['Bulk', '+0.4 kg/wk', '2,783'], ['Fast Bulk', '+0.6 kg/wk', '2,999']]
// Written by hand; only their footer is the build's.
const BY_HAND = ['index.html', 'support/index.html', 'privacy-policy/index.html', 'terms-of-use/index.html']

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8')
const write = (f, text) => {
  fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true })
  fs.writeFileSync(path.join(ROOT, f), text)
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const slugify = (s) => s.toLowerCase().replace(/[’'“”]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const version = (f) => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8)
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()

/** Its width and height, from its first bytes. */
function webpSize(file) {
  const b = fs.readFileSync(path.join(ROOT, file))
  if (b.toString('latin1', 12, 16) !== 'VP8 ') throw new Error(`${file}: make it with cwebp, without transparency`)
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
}

// MARK: Markdown

// Straight quotes are easier to type, and curly ones to read.
const curly = (s) => s.replace(/(^|[\s(*])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’')
const inline = (s) => esc(curly(s))
  .replace(/`([^`]+)`/g, '<span class="tap">$1</span>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\*([^*]+)\*/g, '<em>$1</em>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')

function table(lines) {
  const rows = lines.map((l) => l.replace(/^\||\|$/g, '').split('|').map((c) => inline(c.trim())))
  const [head, , ...body] = rows
  // One with no names for its columns starts at its rows.
  if (head.every((c) => !c)) return `<div class="table"><table class="facts"><tbody>
${body.map(([name, ...cells]) => `<tr><th scope="row">${name}</th>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>`
  return `<div class="table"><table><thead><tr>${head.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>
${body.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>`
}

const IMAGE = /^!\[([^\]]+)\]\(([a-z]+)\)$/
function picture([, caption, name], where) {
  const file = `assets/app/${name}.webp`
  if (!fs.existsSync(path.join(ROOT, file))) throw new Error(`${where}: no ${file}`)
  const [width, height] = webpSize(file)
  // A whole screen stands beside the text, and part of one goes across it.
  return `<figure class="${width < height ? 'shot' : 'part'}"><img src="/${file}" alt="" width="${width}" height="${height}" loading="lazy"><figcaption>${inline(caption)}</figcaption></figure>`
}

// MARK: Drawn ones

function goals(names, where) {
  const [picked, ...near] = names.split(',').map((n) => n.trim())
  for (const n of [picked, ...near]) if (!GOALS.some(([name]) => name === n)) throw new Error(`${where}: no goal "${n}"`)
  return `<figure class="goals"><ul>${GOALS.map(([n, rate, kcal]) => `<li${n === picked ? ' class="on"' : near.includes(n) ? ' class="near"' : ''}><b>${n}</b><span>${rate}</span><b>${kcal} cal</b></li>`).join('')}</ul><figcaption>Example: someone who weighs 78.5 kg. Yours will differ.</figcaption></figure>`
}

function range(ends) {
  const [least, most] = ends.split(',').map((e) => e.trim())
  const weeks = [48, 36, 30, 40, 54, 50, 38, 32, 42, 53, 44, 39]
  return `<figure class="range"><svg viewBox="0 0 330 82" role="img" aria-label="Twelve weekly averages, all between ${least} and ${most}"><rect y="8" width="274" height="66" rx="10"/>${weeks.map((y, i) => `<circle cx="${16 + i * 22}" cy="${y}" r="4.5"/>`).join('')}<text x="282" y="18">${most}</text><text x="282" y="74">${least}</text></svg><figcaption>Each dot is a week’s average, all in range</figcaption></figure>`
}

function scales(text, where) {
  return `<div class="scales">${text.split(';').map((one) => {
    const [foods, ...rest] = one.split('=').map((s) => s.trim())
    // What it reads can be left out, for a step away from the scale.
    const [reads, caption] = rest.length > 1 ? [rest[0], rest.slice(1).join(' = ')] : ['', rest[0]]
    if (!caption) throw new Error(`${where}: a scale needs a caption: ${one}`)
    const icons = foods.split(' ').filter((f) => f !== 'none').map((f) => {
      if (!fs.existsSync(path.join(ROOT, `assets/food/${f}.svg`))) throw new Error(`${where}: no assets/food/${f}.svg`)
      return `<img src="/assets/food/${f}.svg" alt="" width="48" height="48">`
    }).join('')
    return `<figure><div class="on-it">${icons}</div><div class="scale"><b>${esc(reads) || '&nbsp;'}</b></div><figcaption>${inline(caption.replace(/(\d) g\b/g, '$1\u00a0g'))}</figcaption></figure>`
  }).join('')}</div>`
}

function markdown(text, where) {
  return text.trim().split(/\n{2,}/).map((block) => {
    const lines = block.split('\n')
    const every = (re) => lines.every((l) => re.test(l))
    const drawn = block.match(/^!(goals|range|scale)\((.+)\)$/)
    if (drawn) return { goals, range, scale: scales }[drawn[1]](drawn[2], where)
    const step = block.match(/^### (\d+)\. (.+)$/)
    if (step) return `<h3 class="step" id="${slugify(step[2])}"><span>${step[1]}</span>${inline(step[2])}</h3>`
    const h = block.match(/^(##+) (.+)$/)
    if (h && lines.length === 1) return `<h${h[1].length} id="${slugify(h[2])}">${inline(h[2])}</h${h[1].length}>`
    // Several together stand side by side.
    if (lines.length > 1 && every(IMAGE)) return `<div class="shots">\n${lines.map((l) => picture(l.match(IMAGE), where)).join('\n')}\n</div>`
    const shot = block.match(IMAGE)
    if (shot) return picture(shot, where)
    if (every(/^- /)) return `<ul>\n${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join('\n')}\n</ul>`
    if (every(/^\d+\. /)) return `<ol>\n${lines.map((l) => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('\n')}\n</ol>`
    if (every(/^\|/)) return table(lines)
    if (every(/^> /)) return `<p class="note">${inline(lines.map((l) => l.slice(2)).join(' '))}</p>`
    if (/^(#|[-*+] |\d+\. |!|\||>)/m.test(block)) throw new Error(`${where}: can't read this block:\n${block}`)
    return `<p>${inline(lines.join(' '))}</p>`
  }).join('\n')
}

// MARK: Articles

function articles(site) {
  const { sections } = SITES[site]
  return fs.readdirSync(path.join(ROOT, 'content', site)).filter((f) => f.endsWith('.md')).map((f) => {
    const where = `content/${site}/${f}`
    const m = read(where).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
    if (!m) throw new Error(`${where}: no front matter`)
    const fm = Object.fromEntries(m[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]))
    for (const key of ['title', 'section', 'order', 'description']) if (!fm[key]) throw new Error(`${where}: no ${key}`)
    if (!sections.includes(fm.section)) throw new Error(`${where}: no section "${fm.section}"`)
    fm.title = curly(fm.title)
    fm.description = curly(fm.description)
    const slug = f.replace(/\.md$/, '')
    return { ...fm, site, slug, url: `/${site}/${slug}/`, order: Number(fm.order), isPro: fm.pro === 'true', also: (fm.also ?? '').split(',').map((s) => s.trim()).filter(Boolean), body: markdown(m[2], where) }
  }).sort((a, b) => sections.indexOf(a.section) - sections.indexOf(b.section) || a.order - b.order)
}

const all = { guide: articles('guide'), learn: articles('learn') }
const find = (key, from) => {
  const found = [...all.guide, ...all.learn].find((a) => `${a.site}/${a.slug}` === key)
  if (!found) throw new Error(`${from.url}: nothing at "${key}" to read next`)
  return found
}
const badge = (a) => (a.isPro ? ' <span class="pro">PRO</span>' : '')

// MARK: What every page has

const FOOTER = `<footer>
        <nav aria-label="Footer">
            <a href="/">Home</a>
            <a href="/guide/">Guide</a>
            <a href="/learn/">Learn</a>
            <a href="/faq.html">FAQ</a>
            <a href="/support/">Support</a>
            <a href="/privacy-policy/">Privacy</a>
            <a href="/terms-of-use/">Terms</a>
        </nav>
        © 2026 Busolv
    </footer>`

// The analytics are the home page's, so there's one place to change them.
const ANALYTICS = read('index.html').match(/<!-- Google tag[\s\S]*?(?=\s*<meta charset)/)?.[0]
if (!ANALYTICS) throw new Error('index.html: no analytics to copy')
const [CSS, JS] = [version('assets/docs.css'), version('assets/docs.js')]

function page({ url, title, description, here, crumbs = [], main, isDocs = false, isMissing = false }) {
  const link = (href, name, key) => `<a href="${href}"${here === key ? ' class="here"' : ''}>${name}</a>`
  const trail = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + to })) }
  return `<!DOCTYPE html>
<html lang="en">
<!-- Written by build.mjs. Change content/, then run node build.mjs. -->
<head>
${ANALYTICS}
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="theme-color" content="${here === 'learn' ? '#000000' : '#7653f6'}">
    ${isMissing ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${ORIGIN}${url}">`}
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
    <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
    <meta property="og:site_name" content="Busolv">
    <meta property="og:type" content="${isDocs ? 'article' : 'website'}">
    <meta property="og:url" content="${ORIGIN}${url}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:image" content="${ORIGIN}/assets/og.png">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="stylesheet" href="/assets/docs.css?v=${CSS}">
    <script src="/assets/docs.js?v=${JS}" defer></script>${crumbs.length ? `\n    <script type="application/ld+json">${JSON.stringify(trail)}</script>` : ''}
</head>
<body${here === 'learn' ? ' class="learn"' : ''}>
    <a class="skip" href="#main">Skip to content</a>
    <header>
        <div class="icons" aria-hidden="true"></div>
        <div class="top">
            <a href="/"><img class="mark" src="/assets/busolv-logo-white.svg" alt="Busolv" width="588" height="154"></a>
            <nav aria-label="Main">${link('/guide/', 'Guide', 'guide')}${link('/learn/', 'Learn', 'learn')}${link('/faq.html', 'FAQ', 'faq')}</nav>
            <a class="app" href="/">Get the app</a>
        </div>${isDocs ? '' : `
        <div class="title">
            ${main.hero}
        </div>`}
    </header>

${isDocs ? main : main.body}

    ${FOOTER}
</body>
</html>
`
}

const SEARCH = (what) => `<div class="search" role="search"><input type="search" placeholder="${what}" aria-label="${what}" autocomplete="off"><ul class="results" aria-live="polite"></ul></div>`

// MARK: Pages

const CHEVRON = '<svg class="chev" viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8"/></svg>'
const row = (a) => `<li><a class="row" href="${a.url}"><span><strong>${esc(a.title)}</strong><small>${esc(a.description)}</small></span>${CHEVRON}</a></li>`

/** The three goals first, then everything else. */
function learnHome(list, sections, other) {
  const by = (slug) => {
    const a = list.find((one) => one.slug === slug)
    if (!a) throw new Error(`content/learn/${slug}.md: the first page of Learn opens with it`)
    return a
  }
  const first = [CHOOSE, ...CARDS.map((c) => c.slug)]
  const [goal, ...rest] = sections
  const [width, height] = webpSize('assets/app/goallist.webp')
  return `    <main id="main" class="cards-home">
<div id="${slugify(goal)}">
<a class="banner" href="${by(CHOOSE).url}"><span><strong>${esc(by(CHOOSE).title)}</strong><small>Find yours</small></span><img src="/assets/app/goallist.webp" alt="" width="${width}" height="${height}"></a>
<div class="cards">
${CARDS.map((c) => `<a class="card" href="${by(c.slug).url}"><svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><path d="${c.icon}"/></svg><span><strong>${c.name}</strong><small>${c.line}</small></span>${CHEVRON}</a>`).join('\n')}
</div>
<ul class="rows">${list.filter((a) => a.section === goal && !first.includes(a.slug)).map(row).join('\n')}</ul>
</div>
${rest.map((s) => `<section><h2 id="${slugify(s)}">${s}</h2><ul class="rows">
${list.filter((a) => a.section === s).map(row).join('\n')}
</ul></section>`).join('\n')}
<aside class="get"><p><strong>Get Busolv</strong><small>These steps are for Busolv 2.0 on iPhone. Android looks different.</small></p><a href="/">Get the app</a></aside>
<p class="other">${other[1]} <a href="${other[0]}">${other[2]}</a>.</p>
    </main>`
}

// Where an article says how to do it in the app, which app that is.
const STEPS = /<h2 id="(?:(?:do|pick)-it-)?in-busolv">.*<\/h2>/
const VERSION = '<p class="version">These steps are for Busolv 2.0 on iPhone.</p>'
function withVersion(a) {
  if (!STEPS.test(a.body)) throw new Error(`${a.url}: needs "## In Busolv", "## Do it in Busolv" or "## Pick it in Busolv"`)
  return a.body.replace(STEPS, (h) => `${h}\n${VERSION}`)
}
const GET = '<aside class="get"><p><strong>Do it with Busolv</strong><small>Busolv works out your daily calories, then adds up what you eat.</small></p><a href="/">Get the app</a></aside>'

const pages = []
const put = (file, url, html) => {
  write(file, html)
  pages.push({ file, url, html })
}

for (const [site, { name, heading, intro, sections }] of Object.entries(SITES)) {
  const list = all[site]
  // What was built from an article that's gone goes too.
  fs.rmSync(path.join(ROOT, site), { recursive: true, force: true })

  const other = site === 'guide' ? ['/learn/', 'New to counting calories?', 'Learn how to lose, gain or maintain weight'] : ['/guide/', 'Looking for something in the app?', 'The Guide goes through every screen']
  put(`${site}/index.html`, `/${site}/`, page({
    url: `/${site}/`, title: `${heading} - Busolv`, description: intro, here: site,
    main: {
      hero: `<h1>${heading}</h1>
            <p>${intro}</p>
            ${SEARCH('Search the guides')}`,
      body: site === 'learn' ? learnHome(list, sections, other) : `    <main id="main" class="home">
${sections.map((s) => `<section><h2 id="${slugify(s)}">${s}</h2><ul>
${list.filter((a) => a.section === s).map((a) => `<li><a href="${a.url}"><strong>${esc(a.title)}${badge(a)}</strong><span>${esc(a.description)}</span></a></li>`).join('\n')}
</ul></section>`).join('\n')}
<p class="other">${other[1]} <a href="${other[0]}">${other[2]}</a>.</p>
    </main>`,
    },
  }))

  const sidebar = (now) => sections.map((s) => `<h2>${s}</h2><ul>${list.filter((a) => a.section === s).map((a) => `<li><a href="${a.url}"${a === now ? ' aria-current="page"' : ''}>${esc(a.title)}</a></li>`).join('')}</ul>`).join('\n')
  list.forEach((a, i) => {
    const [before, after] = [list[i - 1], list[i + 1]]
    put(`${site}/${a.slug}/index.html`, a.url, page({
      url: a.url, title: `${a.title} - Busolv ${name}`, description: a.description, here: site, isDocs: true,
      crumbs: [[name, `/${site}/`], [a.title, a.url]],
      main: `    <div class="docs">
<details class="side"><summary>All articles</summary><nav aria-label="${name}">
${sidebar(a)}
</nav></details>
<main id="main"><article>
<p class="crumb"><a href="/${site}/">${name}</a> › <a href="/${site}/#${slugify(a.section)}">${a.section}</a></p>
<h1>${esc(a.title)}${badge(a)}</h1>
<p class="lede">${esc(a.description)}</p>
${site === 'learn' ? withVersion(a) : a.body}
${a.also.length ? `<h2 id="read-next">Read next</h2>\n<ul class="next">${a.also.map((k) => find(k, a)).map((n) => `<li><a href="${n.url}">${esc(n.title)}</a>${badge(n)}<br>${esc(n.description)}</li>`).join('\n')}</ul>` : ''}
${site === 'learn' ? `${GET}\n` : ''}</article>
<nav class="pager" aria-label="Previous and next">${before ? `<a href="${before.url}"><small>Previous</small>${esc(before.title)}</a>` : '<span></span>'}${after ? `<a class="on" href="${after.url}"><small>Next</small>${esc(after.title)}</a>` : ''}</nav>
<p class="help">Didn’t find your answer? See the <a href="/faq.html">FAQ</a>, or <a href="/support/">contact support</a>.</p>
</main></div>`,
    }))
  })
}

// "## topic", then "### question" and its answer.
const topics = read('content/faq.md').trim().split(/^## /m).slice(1).map((t) => {
  const [name, ...questions] = t.split(/^### /m)
  return { name: name.trim(), questions: questions.map((q) => ({ q: q.slice(0, q.indexOf('\n')).trim(), a: markdown(q.slice(q.indexOf('\n')), 'content/faq.md') })) }
})
put('faq.html', '/faq.html', page({
  url: '/faq.html', title: 'FAQ - Busolv: AI Calorie Counter', here: 'faq',
  description: 'Answers to common questions about Busolv: logging meals, calorie targets, weight, Busolv Pro and your data.',
  main: {
    hero: `<h1>Questions &amp; answers</h1>
            <p>Common questions about Busolv.</p>
            ${SEARCH('Search the guides')}`,
    body: `    <main id="main" class="faq">
${topics.map((t) => `<h2 id="${slugify(t.name)}">${inline(t.name)}</h2>
${t.questions.map(({ q, a }) => `<details id="${slugify(q)}"><summary>${inline(q)}</summary><div>${a}</div></details>`).join('\n')}`).join('\n')}
<p class="other">Still stuck? <a href="/support/">Contact support</a>, or look in the <a href="/guide/">Guide</a>.</p>
    </main>`,
  },
}))

// The App Store listing links to it.
put('health-disclaimer/index.html', '/health-disclaimer/', page({
  url: '/health-disclaimer/', title: 'Health disclaimer - Busolv',
  description: 'Busolv gives general information and estimates. It is not medical advice.',
  main: {
    hero: '<h1>Health disclaimer</h1>',
    body: `    <main id="main" class="plain">
<p>Busolv gives general information and estimates. It is not medical advice, and it does not diagnose or treat any condition. AI estimates can be wrong, so check them if accuracy matters to your health. Talk to a doctor or dietitian before changing your diet, especially if you have a medical condition, are pregnant, or have a history of disordered eating.</p>
    </main>`,
  },
}))

// GitHub Pages shows it for an address that isn't there. It isn't in the sitemap.
write('404.html', page({
  url: '/404.html', title: 'This page isn’t here - Busolv', description: 'Try the Guide, Learn, the FAQ or Support.', isMissing: true,
  main: {
    hero: '<h1>This page isn’t here</h1>',
    body: `    <main id="main" class="plain">
<p>Try the <a href="/guide/">Guide</a>, <a href="/learn/">Learn</a>, the <a href="/faq.html">FAQ</a> or <a href="/support/">Support</a>.</p>
    </main>`,
  },
}))

write('assets/search.json', JSON.stringify([
  ...['guide', 'learn'].flatMap((s) => all[s].map((a) => ({ url: a.url, title: a.title, in: SITES[s].name, words: `${a.description} ${curly(a.keywords ?? '')}`, text: plain(a.body) }))),
  ...topics.flatMap((t) => t.questions.map(({ q, a }) => ({ url: `/faq.html#${slugify(q)}`, title: curly(q), in: 'FAQ', words: '', text: plain(a) }))),
]))

for (const file of BY_HAND) {
  const html = read(file)
  // The home page has its own links, and no footer.
  const now = html.replace(/<footer>[\s\S]*?<\/footer>/, () => FOOTER)
  if (now !== html) write(file, now)
  pages.push({ file, url: `/${file.replace(/index\.html$/, '')}`, html: now })
}

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => p.url).sort().map((u) => `  <url>\n    <loc>${ORIGIN}${u}</loc>\n  </url>`).join('\n')}
</urlset>
`)

// MARK: Links

const broken = []
for (const { file, url, html } of pages) {
  for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(href)) continue
    const to = new URL(href, ORIGIN + url)
    const target = path.join(ROOT, to.pathname.endsWith('/') ? `${to.pathname}index.html` : to.pathname)
    if (!fs.existsSync(target)) broken.push(`${file}: ${href}`)
    else if (to.hash && !fs.readFileSync(target, 'utf8').includes(`id="${to.hash.slice(1)}"`)) broken.push(`${file}: ${href} (no such heading)`)
  }
}
if (broken.length) {
  console.error(`Broken links:\n${broken.join('\n')}`)
  process.exit(1)
}
console.log(`${all.guide.length} guide articles, ${all.learn.length} to learn from, ${topics.flatMap((t) => t.questions).length} questions. ${pages.length} pages, no broken links.`)
