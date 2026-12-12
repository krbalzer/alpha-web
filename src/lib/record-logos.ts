/**
 * Founder "On the record" row marks (Dec 2026). Press outlets, conferences and industry brands show their own logo,
 * from /public/record; everything else (boards, certifying bodies, schools, associations) gets a mono monogram.
 * Keys are the org as written in the record, lowercased; several spellings can point at one file.
 */
const LOGOS: Record<string, string> = {}

const SKIP = new Set(['of', 'the', 'and', 'for', 'in', 'at', 'by', 'a', 'an', '&'])

export function recordLogo(org: string): string {
  return LOGOS[org.trim().toLowerCase()] || ''
}

/** "American Academy of Facial Plastic and Reconstructive Surgery" -> "AAF"; "AMWC Americas" -> "AMWC"; "Allergan Medical Institute (AMI)" -> "AMI". */
export function monogram(org: string, title = ''): string {
  const paren = org.match(/\(([A-Z]{2,5})\)/)
  if (paren) return paren[1]
  const src = (org || title).replace(/\(.*?\)/g, ' ')
  if (/^[A-Z]{2,5}$/.test(src.trim())) return src.trim()
  const words = src.split(/[\s,/–-]+/).filter((w) => w && !SKIP.has(w.toLowerCase()) && /[A-Za-z]/.test(w))
  // a leading acronym or camel-cased name stands on its own: "AMWC Americas" -> "AMWC", "AmSpa" -> "AS"
  const caps = (words[0] || '').replace(/[^A-Z0-9]/g, '')
  if (caps.length >= 2) return caps.slice(0, 4)
  return words.slice(0, org ? 3 : 2).map((w) => w.replace(/[^A-Za-z0-9]/g, '')[0] || '').join('').toUpperCase()
}
