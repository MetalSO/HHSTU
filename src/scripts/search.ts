import { el, get, save } from './storage'
import { tokens } from '../lib/tokens.mjs'
const dialog = el<HTMLDialogElement>('dialog')
const input = el<HTMLInputElement>('dialog input')
const query = document.querySelector<HTMLInputElement>('.query input')
const results = el('dialog section')
const links = [...results.querySelectorAll('a')]
const base = document.body.dataset.base!
const cards = [...document.querySelectorAll<HTMLElement>('[data-category]')]
let tag = ''
const filters = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')]
if (query && filters.length > 1) {
  el('.tags').hidden = false
  for (const button of filters)
    button.onclick = () => {
      tag = button.dataset.filter!
      filters.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
      search(query)
    }
}
const tags = [...document.querySelectorAll<HTMLAnchorElement>('[data-tag]')]
el('#theme').hidden = false
el('#search').hidden = false
el('.back-top').onclick = (event) => {
  event.preventDefault()
  window.scrollTo(0, 0)
  const logo = el('.logo')
  const target = logo.offsetWidth ? logo : el('.tabs a')
  target.focus({ preventScroll: true })
}
function theme(dark: boolean) {
  el('#theme').setAttribute('aria-pressed', String(dark))
  document.documentElement.classList.toggle('dark', dark)
  el('#theme').textContent = dark ? '☾' : '☼'
}
theme(get('theme') === 'dark')
el('#theme').onclick = () => {
  const dark = !document.documentElement.classList.contains('dark')
  theme(dark)
  save('theme', dark ? 'dark' : 'light')
}
function scroll() {
  el('header').classList.toggle('compact', scrollY > 35)
}
addEventListener('scroll', scroll, { passive: true })
scroll()
function open() {
  dialog.showModal()
  input.focus()
  input.select()
}
results.onclick = (event) => {
  if (event.target instanceof Element && event.target.closest('a')) dialog.close()
}
dialog.addEventListener('keydown', (event) => {
  if (event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return
  if (event.key === 'Enter' && event.target === input) {
    if (results.getAttribute('aria-busy') !== 'true') results.querySelector('a')?.click()
    return
  }
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
  const items = [input, ...results.querySelectorAll('a')]
  const current = items.findIndex((item) => item === event.target)
  if (current < 0 || results.getAttribute('aria-busy') === 'true') return
  event.preventDefault()
  const step = event.key === 'ArrowDown' ? 1 : -1
  items[(current + step + items.length) % items.length].focus()
})
el('#search').onclick = open
el('dialog button').onclick = () => dialog.close()
document.addEventListener('keydown', (e) => {
  if (
    !dialog.open &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !(e.target instanceof HTMLInputElement) &&
    e.key.toLowerCase() === 'k'
  ) {
    e.preventDefault()
    open()
  }
})
type Hit = {
  path: string
  title: string
  chapter: string
  anchor: string
  category: string
  tags: string
  text: string
}
type Result = { data: () => Promise<{ meta: Hit }> }
function matches(text: string, q: string) {
  return q.split(/\s+/).every((w) => text.toLowerCase().includes(w))
}
const versions = new WeakMap<HTMLInputElement, number>()
function invalidate(field: HTMLInputElement) {
  const version = (versions.get(field) ?? 0) + 1
  versions.set(field, version)
  return version
}
async function search(field: HTMLInputElement) {
  if (field === query) setFiltering(true)
  const version = invalidate(field)
  const stale = () => versions.get(field) !== version
  const original = field.value,
    q = original.trim().toLowerCase()
  const hits: Hit[] = []
  let failed = false
  const directLinks = links.filter((a) => matches(a.textContent || '', q))
  const direct = new Set(directLinks.map((a) => a.getAttribute('href')))
  function relevant(h: Hit) {
    if (!h.chapter) return !direct.has(base + h.path)
    return (
      !matches([h.title, h.category, h.tags].join(' '), q) ||
      q.split(/\s+/).some((word) => matches(h.chapter + ' ' + h.text, word))
    )
  }
  const terms = tokens(q)
  if (terms) {
    try {
      const path = base + 'pagefind/pagefind.js'
      const api = await import(/* @vite-ignore */ path)
      const { results }: { results: Result[] } = await api.search(terms)
      // The resource grid needs every matching article. The dialog needs only 30 plus one.
      for (let i = 0; i < results.length; i += 6) {
        if (stale()) return
        const batch = await Promise.allSettled(
          results.slice(i, i + 6).map(async (r) => {
            const h = (await r.data()).meta
            if (!h || typeof h.text !== 'string') throw Error('Missing search metadata')
            return h
          }),
        )
        for (const item of batch) {
          if (item.status === 'rejected') {
            failed = true
            continue
          }
          const h = item.value
          if (
            matches([h.title, h.category, h.tags, h.chapter, h.text].join(' '), q) &&
            (field === query || relevant(h))
          )
            hits.push(h)
        }
        if (field === input && hits.length > 30) break
      }
    } catch {
      failed = true
    }
  }
  if (stale() || original !== field.value) return
  const warning = failed ? (hits.length ? '部分全文结果加载失败' : '全文索引不可用') : ''
  if (field === query) {
    setFiltering(false)
    const active = tags.find((t) => t.hash === location.hash) || tags[0]
    tags.forEach((t) => {
      if (t === active) t.setAttribute('aria-current', 'true')
      else t.removeAttribute('aria-current')
    })
    const byPath = new Map<string, Hit>()
    for (const hit of hits) {
      const url = base + hit.path
      if (!byPath.has(url) || !hit.chapter) byPath.set(url, hit)
    }
    for (const card of cards) {
      const hit = byPath.get(card.getAttribute('href')!.split('#')[0])
      const labels: string[] = JSON.parse(card.dataset.tags || '[]')
      card.hidden =
        (!!tag && !labels.includes(tag)) ||
        (!!active.dataset.tag && card.dataset.category !== active.dataset.tag) ||
        (!hit && !matches(card.textContent + ' ' + labels.join(' '), q))
      if (card.matches('.card')) {
        const path = card.getAttribute('href')!.split('#')[0]
        card.setAttribute('href', path + (hit?.chapter ? '#' + hit.anchor : ''))
      }
    }
    el('.grid').hidden = !el('.card:not([hidden])')
    el('.attachments').hidden = !el('.file-row:not([hidden])')
    const count = cards.filter((c) => !c.hidden).length
    el('.empty').hidden = count > 0
    el('.listing .tag').textContent =
      [active.dataset.tag, tag].filter(Boolean).join(' / ') || (q ? '搜索结果' : '全部资源')
    el('.stats').textContent = '共 ' + cards.length + ' 项 · 显示 ' + count + ' 项'
    const output = el('output')
    output.textContent =
      warning || String(count).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0')
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      output.animate(
        [
          { transform: 'translateY(5px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        260,
      )
    return
  }
  results.setAttribute('aria-busy', 'false')
  results.replaceChildren(...directLinks)
  for (const h of hits.slice(0, 30)) {
    const a = document.createElement('a')
    a.href = base + h.path + '#' + h.anchor
    a.textContent = h.title + (h.chapter ? ' / ' + h.chapter : '')
    const p = document.createElement('small')
    const at = Math.max(0, h.text.toLowerCase().indexOf(q.split(/\s+/)[0]))
    const snippet = h.text.slice(Math.max(0, at - 20), at + 60)
    const needle = q.split(/\s+/)[0]
    const pos = snippet.toLowerCase().indexOf(needle)
    if (pos < 0) p.textContent = snippet
    else {
      const mark = document.createElement('mark')
      mark.textContent = snippet.slice(pos, pos + needle.length)
      p.append(snippet.slice(0, pos), mark, snippet.slice(pos + needle.length))
    }
    a.append(p)
    results.append(a)
  }
  if (hits.length > 30) results.append('仅显示前 30 条全文结果，请缩小搜索范围。')
  if (warning) results.append(warning)
  if (!results.childElementCount && !failed) results.append('没有匹配的资源')
}
function setFiltering(busy: boolean) {
  for (const area of [el('.grid'), el('.attachments')]) {
    area.inert = busy
    area.setAttribute('aria-busy', String(busy))
  }
}
function bind(field: HTMLInputElement) {
  let timer: number
  field.oninput = () => {
    invalidate(field)
    if (field === query) setFiltering(true)
    if (field === input) {
      results.setAttribute('aria-busy', 'true')
      results.replaceChildren()
    }
    clearTimeout(timer)
    timer = window.setTimeout(() => search(field), 120)
  }
}
bind(input)
if (query) {
  el('.controls').hidden = false
  el('.query').hidden = false
  el('.categories').hidden = false
  el('#reset').onclick = () => {
    query.value = ''
    history.replaceState(null, '', location.pathname + location.search)
    if (filters.length > 1) filters[0].click()
    else search(query)
    query.focus()
  }
  bind(query)
  addEventListener('hashchange', () => search(query))
  search(query)
}
