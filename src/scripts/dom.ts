export const el = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!

export function decodeHash() { try { return decodeURIComponent(location.hash.slice(1)) } catch { return '' } }
export const modified = (e: MouseEvent) => e.ctrlKey || e.metaKey || e.shiftKey || e.altKey
