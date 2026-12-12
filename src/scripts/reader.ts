import { get, list, save, el } from './storage'
const root = el('.reader')
const links = [...root.querySelectorAll<HTMLAnchorElement>('.toc a')]
const ids = links.map((a) => a.hash.slice(1))
const old = root.dataset.map!.split(',')
const key = 'reader:' + root.dataset.id
const legacy =
  'reader:' +
  document.body.dataset.base +
  root.dataset.legacy?.split('/').map(encodeURIComponent).join('/')
function translate(id: string) {
  return /^s\d+$/.test(id) ? old[Number(id.slice(1))] || 'intro' : id
}
const marksKey = key + ':marks'
const saved = new Set(
  list(get(marksKey) ? marksKey : legacy + ':marks')
    .map(translate)
    .filter((id) => ids.includes(id)),
)
if (saved.size && !get(marksKey)) save(marksKey, JSON.stringify([...saved]))
const resume = el<HTMLAnchorElement>('.resume')
const last = translate(get(key) || get(legacy))
if (ids.includes(last)) {
  resume.hidden = false
  resume.href = '#' + last
}
const historyKey = 'recent'
save(
  historyKey,
  JSON.stringify(
    [root.dataset.id, ...list(historyKey).filter((id) => id !== root.dataset.id)].slice(0, 10),
  ),
)
const menu = el<HTMLDetailsElement>('aside details')
const mobile = matchMedia('(max-width:800px)')
const body = el('.body')
const intro = el('#intro')
const pages = [intro]
for (const child of [...body.childNodes]) {
  if (child instanceof HTMLHeadingElement && child.tagName === 'H2') {
    const section = document.createElement('section')
    body.append(section)
    pages.push(section)
  }
  pages.at(-1)!.append(child)
}
const mode = el('#mode'),
  bookmark = el('.bookmark'),
  pager = el('.pager')
let book = (get(key + ':mode') || root.dataset.layout) === 'book'
let current = -1
function select(i: number) {
  current = i
  links.forEach((a, n) => {
    a.classList.toggle('marked', saved.has(ids[n]))
    a.setAttribute('aria-current', n === i ? 'page' : 'false')
  })
  const marked = saved.has(ids[i])
  bookmark.setAttribute('aria-pressed', String(marked))
  bookmark.textContent = marked ? '已加书签' : '书签'
  if (i) {
    save(key, ids[i])
    resume.href = '#' + ids[i]
    resume.hidden = false
  }
  const toc = el('.toc')
  toc.scrollTop = links[i].offsetTop - toc.clientHeight / 2
}
function read() {
  const hash = translate(decodeHash())
  const target = document.getElementById(hash)
  const index = Math.max(
    0,
    pages.findIndex((p) => target && p.contains(target)),
  )
  select(index)
  pages.forEach((p, n) => (p.hidden = book && n !== index))
  mode.textContent = book ? '连续阅读' : '分章阅读'
  menu.open = !mobile.matches
  pager.hidden = !book || !index
  const [prev, , next] = pager.querySelectorAll('a')
  prev.textContent = index === 1 ? '← 介绍' : '← 上一章'
  prev.href = '#' + (ids[index - 1] ?? 'intro')
  next.hidden = index === ids.length - 1
  if (next.hidden) next.removeAttribute('href')
  else next.href = '#' + ids[index + 1]
  if (target) target.scrollIntoView()
  progress()
}
function decodeHash() {
  try {
    return decodeURIComponent(location.hash.slice(1))
  } catch {
    return ''
  }
}
bookmark.onclick = () => {
  const id = ids[current]
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  const ok = save(marksKey, JSON.stringify([...saved]))
  select(current)
  if (!ok) bookmark.textContent = '仅本次有效'
}
mode.onclick = () => {
  book = !book
  save(key + ':mode', book ? 'book' : 'article')
  history.replaceState(null, '', '#' + ids[current])
  read()
}
function progress() {
  const height = document.documentElement.scrollHeight - innerHeight
  el('.progress').style.transform = 'scaleX(' + scrollY / Math.max(1, height) + ')'
  if (!book) {
    const i =
      height > 0 && scrollY >= height - 1
        ? pages.length - 1
        : pages.findLastIndex((p) => p.getBoundingClientRect().top <= (mobile.matches ? 205 : 165))
    if (i >= 0 && i !== current) select(i)
  }
}
const article = el('article')
let size = Number(get('size')) || 17
function font(delta: number) {
  size = Math.min(26, Math.max(14, size + delta))
  article.style.fontSize = size + 'px'
  el<HTMLButtonElement>('#minus').disabled = size === 14
  el<HTMLButtonElement>('#plus').disabled = size === 26
  if (delta) save('size', String(size))
}
font(0)
el('#minus').onclick = () => font(-1)
el('#plus').onclick = () => font(1)
article.style.lineHeight = get('spacing')
el('#spacing').onclick = () => {
  article.style.lineHeight = article.style.lineHeight === '2.2' ? '1.75' : '2.2'
  save('spacing', article.style.lineHeight)
}
el('.tools').hidden = false
mobile.onchange = () => (menu.open = !mobile.matches)
// Clicking the current fragment does not dispatch hashchange.
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const link = event.target instanceof Element && event.target.closest('a')
  if (link && link.hash && link.href === location.href) {
    event.preventDefault()
    read()
  }
})
addEventListener('hashchange', read)
addEventListener('resize', progress)
addEventListener('scroll', progress, { passive: true })
read()
