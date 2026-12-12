export function get(key: string) {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}
export function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}
export function list(key: string, fallback: string[] = []): string[] {
  try {
    const value = JSON.parse(get(key))
    if (Array.isArray(value) && value.every((v) => typeof v === 'string')) return value
  } catch {}
  return fallback
}

// Older versions kept an array. Per-chapter changes are atomic even on immediate navigation.
export function bookmarks(key: string, ids: string[], fallback: string[] = []) {
  const previous = new Set(list(key, fallback))
  return new Set(
    ids.filter((id) => {
      const value = get(key + ':' + id)
      return value === '1' || (value !== '0' && previous.has(id))
    }),
  )
}

// Each visit gets its own key so navigating away never cancels a queued write.
// Pruning removes only older keys, never a concurrent visit to the same article.
const visitPrefix = 'reader:visit:'
export function recentIds(visit?: string): string[] {
  const seen = new Set<string>()
  try {
    if (visit) save(visitPrefix + (performance.timeOrigin + performance.now()) + ':' + visit, visit)
    const visits = Object.keys(localStorage).filter((key) => key.startsWith(visitPrefix))
    const time = (key: string) => Number(key.split(':')[2])
    visits.sort((a, b) => time(b) - time(a) || b.localeCompare(a))
    for (const key of visits) {
      const id = get(key)
      if (id && seen.size < 10 && !seen.has(id)) seen.add(id)
      else if (visit) localStorage.removeItem(key)
    }
  } catch {}
  for (const id of list('recent')) {
    if (seen.size === 10) break
    seen.add(id)
  }
  return [...seen]
}

export function clearHistory() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (
        key.startsWith(visitPrefix) ||
        /^reader:[a-z][a-z0-9-]*$/.test(key) ||
        (key.startsWith('reader:' + document.body.dataset.base) && key.endsWith('.html'))
      ) {
        localStorage.removeItem(key)
      }
    }
    localStorage.removeItem('recent')
    return true
  } catch {
    return false
  }
}
export const el = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
