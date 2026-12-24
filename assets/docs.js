// The search of the Guide, Learn and the FAQ, and opening the question a link points at.

const openLinked = () => {
  const linked = location.hash.length > 1 && document.getElementById(location.hash.slice(1))
  if (linked instanceof HTMLDetailsElement) {
    linked.open = true
    linked.scrollIntoView()
  }
}
openLinked()
addEventListener('hashchange', openLinked)

// Beside the article there's room for all of them. Not every browser opens them by the stylesheet alone.
const side = document.querySelector('.side')
if (side && matchMedia('(min-width: 881px)').matches) side.open = true

// The article they're on, in view in a long list of them.
const list = document.querySelector('.side nav')
const current = list?.querySelector('[aria-current]')
if (current) list.scrollTop = current.offsetTop - list.clientHeight / 2

const input = document.querySelector('.search input')
if (input) {
  const results = document.querySelector('.results')
  let index
  const load = () => (index ??= fetch('/assets/search.json').then((r) => {
    if (!r.ok) throw new Error(r.statusText)
    return r.json()
  }).catch(() => {
    // Asked again with the next letter.
    index = undefined
    return null
  }))

  const make = (tag, text, more = {}) => Object.assign(document.createElement(tag), { textContent: text, ...more })
  const say = (text) => {
    const line = make('p', `${text} `)
    line.append(make('a', 'Contact support', { href: '/support/' }))
    const item = make('li', '')
    item.append(line)
    results.replaceChildren(item)
  }

  // In the title counts most, then in what it's about, then in the text. Every word has to be somewhere.
  const score = (page, words) => {
    const [title, about, text] = [page.title, page.words, page.text].map((t) => t.toLowerCase())
    let total = 0
    for (const word of words) {
      const found = title.includes(word) ? 10 : about.includes(word) ? 4 : text.includes(word) ? 1 : 0
      if (!found) return 0
      total += found
    }
    return total + (title.includes(words.join(' ')) ? 5 : 0)
  }

  const show = async () => {
    const asked = input.value
    const words = asked.toLowerCase().replaceAll("'", '’').split(/\s+/).filter(Boolean)
    if (!words.length) return results.replaceChildren()
    const pages = await load()
    // Something else was typed while it loaded.
    if (asked !== input.value) return
    if (!pages) return say('The search couldn’t load.')
    const found = pages.map((page) => ({ page, at: score(page, words) })).filter((f) => f.at).sort((a, b) => b.at - a.at).slice(0, 7)
    if (!found.length) return say('Nothing found.')
    results.replaceChildren(...found.map(({ page }) => {
      const link = make('a', page.title, { href: page.url })
      link.prepend(make('small', page.in))
      link.addEventListener('click', () => results.replaceChildren())
      const item = make('li', '')
      item.append(link)
      return item
    }))
  }

  input.addEventListener('focus', load)
  input.addEventListener('input', show)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') results.querySelector('li > a')?.click()
    if (e.key === 'Escape') {
      input.value = ''
      results.replaceChildren()
    }
  })
}
