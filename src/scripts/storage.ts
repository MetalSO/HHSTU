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
export function list(key: string): string[] {
  try {
    const value = JSON.parse(get(key))
    if (Array.isArray(value)) return value.filter((v) => typeof v === 'string')
  } catch {}
  return []
}
export const el = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
