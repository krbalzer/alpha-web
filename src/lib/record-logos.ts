/**
 * Founder "On the record" row marks (Dec 2026). Press outlets, conferences and industry brands show their own logo,
 * from /public/record; everything else (boards, certifying bodies, schools, associations) gets a mono monogram.
 * Keys are the org as written in the record, lowercased; several spellings can point at one file.
 */
const LOGOS: Record<string, string> = {
  // Dr. Amanda Holden's set (Kevin, Dec 12): brand colors kept, white background removed so they sit on the cream page
  'the aesthetic guide': '/record/the-aesthetic-guide.png',
  'amspa': '/record/amspa.png',
  'american med spa association': '/record/amspa.png',
  'american spa': '/record/american-spa.png',
  'aesthetic next': '/record/aesthetic-next.png',
  'san diego magazine': '/record/san-diego-magazine.png',
  'amwc americas': '/record/amwc-americas.png',
  // second batch (Kevin, Dec 12)
  'allergan': '/record/allergan-aesthetics.png',
  'allergan medical aesthetics': '/record/allergan-aesthetics.png',
  'allergan medical institute': '/record/allergan-aesthetics.png',
  'allergan medical institute (ami)': '/record/allergan-aesthetics.png',
  'uc san diego school of medicine': '/record/uc-san-diego-som.png',
  'cep america': '/record/cep-america.png',
  'repeatmd': '/record/repeatmd.png',
  'american academy of procedural medicine (aaopm), through empire medical training': '/record/aaopm.png',
  'the aesthetic show': '/record/the-aesthetic-show.png',
  'sxsw': '/record/sxsw.png',
  'amwc thailand': '/record/amwc-southeast-asia.png',
  'amwc asia': '/record/amwc-southeast-asia.png',
  'btl': '/record/btl.png',
  'women in aesthetics leadership conference': '/record/walc.png',
  'vegas cosmetic surgery': '/record/vegas-cosmetic-surgery.png',
  'galderma gain business': '/record/galderma-gain.svg',
  'galderma aesthetic injector network': '/record/galderma-gain.svg',
  'modern aesthetics': '/record/modern-aesthetics.svg',
  // third batch (Dec 25): pulled from each organization's own site, white versions turned to ink. Plain Galderma is separate from GAIN.
  'galderma': '/record/galderma.svg',
  'zo skin health': '/record/zo-skin-health.svg',
  'zo skin health by zein obagi': '/record/zo-skin-health.svg',
  'sciton': '/record/sciton.svg',
  'sciton, dr. christopher robb': '/record/sciton.svg',
  'mtf biologics': '/record/mtf-biologics.png',
  'ariessence': '/record/ariessence.png',
  'alma lasers': '/record/alma.svg',
  'cynosure': '/record/cynosure.svg',
  'aesthetic intel': '/record/aesthetic-intel.svg',
  'ami': '/record/allergan-aesthetics.png',
  'modern beauty con': '/record/modern-beauty-con.png',
  'modern mom magazine': '/record/modern-mom.png',
  'the new york times': '/record/nyt.svg',
  'glamour': '/record/glamour.svg',
  'newbeauty': '/record/newbeauty.png',
  'plastic surgery products': '/record/psp.png',
  'local newschannel 13': '/record/wnyt.png',
  'vogue': '/record/vogue.svg',
  'harper’s bazaar': '/record/harpers-bazaar.png',
  "harper's bazaar": '/record/harpers-bazaar.png',
  'extra': '/record/extra.png',
  'us weekly': '/record/us-weekly.svg',
  'the pmfa journal': '/record/pmfa.png',
  'pubmed': '/record/pubmed.svg',
}

/** Pictures rather than marks (a cover, a journal tile): shown full-bleed in the tile, no ink treatment. By org, or by the row's title. */
const COVERS: Record<string, string> = {
  'journal of cosmetic dermatology': '/record/journal-of-cosmetic-dermatology.jpg',
}
const COVERS_BY_TITLE: [RegExp, string][] = [[/^Hold Time Back/i, '/record/hold-time-back.jpg'], [/^Facial and Nasal Anatomy/i, '/record/facial-and-nasal-anatomy.jpg'], [/^Facial Anatomy: Layer by Layer/i, '/record/facial-anatomy-layer-by-layer.jpg']]

/** A book cover keeps the tile's width and runs its own full height. */
export function isBook(title = ''): boolean {
  return COVERS_BY_TITLE.some(([re]) => re.test(title))
}

export function recordCover(org: string, title = ''): string {
  return COVERS[org.trim().toLowerCase()] || COVERS_BY_TITLE.find(([re]) => re.test(title))?.[1] || ''
}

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
