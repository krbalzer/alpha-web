/**
 * Episode titles as they should read on the site. Libsyn titles arrive in several shapes:
 * "052: John Wheeler | Unlocking Generational Wealth…", "025: Favorite Children…", "War, Addiction… | Giovanni Antonello".
 * The number moves to the meta line (taken from the episode, else from the "NNN:" prefix) and a "| Guest Name" part is
 * dropped, since the guests show as faces. Anything else (event names, colons inside the title) is kept as written.
 */
const isName = (s: string) => {
  const w = s.trim().split(/\s+/)
  return w.length >= 2 && w.length <= 4 && !/[:,?!]/.test(s) && w.every((x) => /^(?:Dr\.?|[A-Z][\p{L}.'’-]*)$/u.test(x))
}

export function cleanTitle(raw: string, number?: number | null): { title: string; n: string } {
  let t = (raw || '').trim()
  let n = number ?? null
  const m = /^(?:ep(?:isode)?\.?\s*)?(\d{1,3})\s*[:|.\-–]\s+/i.exec(t)
  if (m) { if (n == null) n = Number(m[1]); t = t.slice(m[0].length) }
  const parts = t.split(/\s+\|\s+/)
  if (parts.length === 2) {
    if (isName(parts[1]) && !isName(parts[0])) t = parts[0]
    else if (isName(parts[0]) && !isName(parts[1])) t = parts[1]
  }
  return { title: t, n: n != null ? String(n).padStart(3, '0') : '' }
}
