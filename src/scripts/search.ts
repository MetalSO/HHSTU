import { el, get, save, list } from './storage'
import { tokens } from '../lib/tokens.mjs'
const dialog = el<HTMLDialogElement>('dialog')
const input = el<HTMLInputElement>('dialog input')
const query = document.querySelector<HTMLInputElement>('.query input')
const results = el('dialog section')
const links = [...results.querySelectorAll('a')]
const base = document.body.dataset.base!
const cards = [...document.querySelectorAll<HTMLElement>('[data-category]')]
const recent = document.querySelector<HTMLElement>('.recent')
if (recent) {
  const items = recent.querySelector('div')!
  for (const id of list('recent')) {
    const card = cards.find((c) => c.getAttribute('href') === base + 'read/' + id + '/')
    if (!card) continue
    const a = document.createElement('a')
    const chapter = get('reader:' + id)
    a.href = card.getAttribute('href')! + (chapter ? '#' + chapter : '')
    a.textContent = card.querySelector('h2')!.textContent
    items.append(a)
  }
  recent.hidden = !items.childElementCount
  recent.querySelector('button')!.onclick = () => {
    save('recent', '[]')
    recent.hidden = true
  }
}
let tag = ''
const filters = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')]
if (query && filters.length > 1) {
  el('.filters').hidden = false
  for (const button of filters)
    button.onclick = () => {
      tag = button.dataset.filter!
      filters.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
      search(query)
    }
}
const tags = [...document.querySelectorAll<HTMLAnchorElement>('[data-tag]')]
function theme(dark: boolean) {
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
}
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
async function search(field: HTMLInputElement) {
  const original = field.value,
    q = original.trim().toLowerCase()
  let hits: Hit[] = [],
    failed = false
  if (q && tokens(q)) {
    try {
      const path = base + 'pagefind/pagefind.js'
      const api = await import(/* @vite-ignore */ path)
      const { results }: { results: Result[] } = await api.search(tokens(q))
      hits = (await Promise.all(results.map(async (r) => (await r.data()).meta))).filter((h) =>
        matches([h.title, h.category, h.tags, h.chapter, h.text].join(' '), q),
      )
    } catch {
      failed = true
    }
  }
  if (original !== field.value) return
  if (field === query) {
    const active = tags.find((t) => t.hash === location.hash) || tags[0]
    tags.forEach((t) => t.classList.toggle('active', t === active))
    for (const card of cards) {
      const hit = hits.find((h) => base + h.path === card.getAttribute('href')?.split('#')[0])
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
    el('output').textContent = count + ' 项' + (failed ? ' · 全文索引不可用' : '')
    return
  }
  results.replaceChildren(...links.filter((a) => matches(a.textContent || '', q)))
  for (const h of hits.filter((h) => h.chapter || !matches(h.title, q)).slice(0, 30)) {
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
  if (failed) results.append('全文索引不可用')
  if (!results.childElementCount && !failed) results.append('没有匹配的资源')
}
function bind(field: HTMLInputElement) {
  let timer: number
  field.oninput = () => {
    clearTimeout(timer)
    timer = window.setTimeout(() => search(field), 120)
  }
}
bind(input)
if (query) {
  bind(query)
  addEventListener('hashchange', () => search(query))
  search(query)
}
