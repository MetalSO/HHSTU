import { paginate } from './pagination'
import { el, get, clearHistory, recentIds, bookmarks } from './storage'

type Entry = {
  id: string
  title: string
  url: string
  chapters: { slug: string; text: string }[]
}
const saved = el('.saved')
const recent = el('.recent')
const library: Entry[] = JSON.parse(saved.dataset.library!)
const grid = el('.grid')
const order = el<HTMLSelectElement>('#sort')
const articles = [...grid.querySelectorAll<HTMLAnchorElement>('.card')].map((card) => ({
  card,
  date: card.querySelector('time')!.dateTime,
  title: card.querySelector('h2')!.textContent!,
}))
order.onchange = () => {
  const sorted = [...articles]
  if (order.value === 'title') sorted.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
  if (order.value === 'new') sorted.sort((a, b) => b.date.localeCompare(a.date))
  if (order.value === 'old') sorted.sort((a, b) => a.date.localeCompare(b.date))
  grid.replaceChildren(...sorted.map((item) => item.card))
  paginate()
}

function link(entry: Entry, slug: string) {
  const chapter = entry.chapters.find((c) => c.slug === slug)
  const a = document.createElement('a')
  a.href = entry.url + (chapter ? '#' + chapter.slug : '')
  a.textContent = entry.title + (chapter ? ' / ' + chapter.text : '')
  return a
}

function refresh() {
  const marks = library.flatMap((entry) => {
    const ids = bookmarks(
      'reader:' + entry.id + ':marks',
      entry.chapters.map((c) => c.slug),
    )
    return entry.chapters.filter((c) => ids.has(c.slug)).map((c) => link(entry, c.slug))
  })
  saved.querySelector('div')!.replaceChildren(...marks)
  saved.hidden = !marks.length
  const history = recentIds().flatMap((id) => {
    const entry = library.find((p) => p.id === id)
    return entry ? [link(entry, get('reader:' + id))] : []
  })
  recent.querySelector('div')!.replaceChildren(...history)
  recent.hidden = !history.length
}

recent.querySelector('button')!.onclick = () => {
  if (clearHistory()) refresh()
  else recent.querySelector('button')!.textContent = '无法清除，请检查浏览器存储权限'
}
addEventListener('pageshow', refresh)
addEventListener('storage', refresh)
refresh()
