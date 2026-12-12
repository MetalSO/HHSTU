import { el } from './storage'

const pageSize = 12

export function paginate(page = 1) {
  const items = [...document.querySelectorAll<HTMLElement>('.shelf [data-category]')]
  const start = (page - 1) * pageSize
  let count = 0
  for (const item of items) {
    const excluded = item.hasAttribute('data-excluded')
    item.hidden = excluded || count < start || count >= start + pageSize
    if (!excluded) count++
  }
  const pages = Math.ceil(count / pageSize)
  el('.grid').hidden = !el('.card:not([hidden])')
  el('.attachments').hidden = !el('.file-row:not([hidden])')
  el('.pagination').hidden = !count
  const range = pages > 1 ? start + 1 + '–' + Math.min(count, start + pageSize) : count
  el('.stats').textContent = '共 ' + items.length + ' 项 · 显示 ' + range + ' 项'
  el('.pagination span').textContent = String(page)
  el('.pagination p').textContent = '第 ' + page + ' 页 / 共 ' + pages + ' 页 · ' + pageSize + ' 项/页'
  const prev = el<HTMLButtonElement>('.pagination .prev')
  const next = el<HTMLButtonElement>('.pagination .next')
  prev.disabled = page <= 1
  next.disabled = page >= pages
  function go(target: number) {
    paginate(target)
    el('.listing').scrollIntoView()
    el('.shelf [data-category]:not([hidden])').focus({ preventScroll: true })
  }
  prev.onclick = () => go(page - 1)
  next.onclick = () => go(page + 1)
  return count
}
