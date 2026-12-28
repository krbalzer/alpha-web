/**
 * "On the record" row visuals (Dec 2026), for the founders and Cotofana. In order: a cover or poster, the organization's own
 * logo, then a line plate for rows with no logo to show. All from /public/record. Initials are only left for a kind with no plate.
 * Keys are the org as written in the record, lowercased; several spellings can point at one file. Rows whose org is empty
 * or only a place ("New York", "Podcast") match on the title instead.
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
  // fourth batch (Dec 26): the rest of the founders' rows. White-only versions turned to ink, as above.
  'alpha': '/record/alpha.svg',
  'williams center': '/record/williams-center.svg',
  'williams center plastic surgery specialists': '/record/williams-center.svg',
  'blossom medical, now refined at blossom': '/record/refined-aesthetics.svg',
  'flawless medical spa': '/record/flawless.svg',
  // press
  'the wall street journal': '/record/wall-street-journal.png',
  'usa today': '/record/usa-today.png',
  'shape': '/record/shape.png',
  'forbes': '/record/forbes.png',
  'authority magazine': '/record/authority-magazine.png',
  // boards, societies and causes
  'american academy of facial plastic and reconstructive surgery': '/record/aafprs.png',
  'vascular birthmark foundation': '/record/vascular-birthmarks-foundation.png',
  'american medical association': '/record/american-medical-association.png',
  'facs': '/record/american-college-of-surgeons.png',
  'eo': '/record/entrepreneurs-organization.png',
  'wellspring of saratoga': '/record/wellspring.png',
  'a4m': '/record/a4m.png',
  'american society of plastic surgeons': '/record/asps.png',
  'virginia board of medicine': '/record/virginia-board-of-medicine.png',
  'american academy of physician assistants': '/record/aapa.png',
  'virginia academy of physician assistants': '/record/vapa.png',
  'american association of surgical physician assistants': '/record/aaspa.png',
  'aesthetic medical providers of nh (ampnh)': '/record/ampnh.png',
  'aesthetic medical providers of nh': '/record/ampnh.png',
  'new hampshire association of naturopathic doctors': '/record/nhand.png',
  'american academy of cosmetic surgery': '/record/american-academy-of-cosmetic-surgery.png',
  'american friends of the prado': '/record/american-friends-prado.png',
  'albuquerque museum foundation': '/record/albuquerque-museum-foundation.png',
  // awards
  'best of the 603 awards': '/record/best-of-603.png',
  'best of derry news': '/record/best-of-derry-news.png',
  'best of windham': '/record/best-of-windham.png',
  // schools and hospitals
  'albany medical college': '/record/albany-medical-college.png',
  'cotofana anatomy': '/record/cotofana-anatomy.png',
  'paracelsus medical university, salzburg': '/record/paracelsus-medical-university.png',
  'cleveland clinic': '/record/cleveland-clinic.png',
  'university of north carolina': '/record/unc-chapel-hill.png',
  'university of texas health science center, san antonio': '/record/ut-health-san-antonio.png',
  'shenandoah university': '/record/shenandoah.png',
  'shenandoah university pa program': '/record/shenandoah.png',
  'longwood university': '/record/longwood.png',
  'canadian college of naturopathic medicine': '/record/ccnm.png',
  'university of ottawa': '/record/university-of-ottawa.png',
  'thunderbird school of global management': '/record/thunderbird.png',
  'the ohio state university medical center': '/record/osu-wexner-medical-center.png',
  'the ohio state university college of medicine': '/record/osu-college-of-medicine.png',
  'uc san diego': '/record/uc-san-diego.png',
  'mayo clinic': '/record/mayo-clinic.png',
  'vanderbilt university': '/record/vanderbilt.png',
  'ross university school of medicine, dominica': '/record/ross-university.png',
  // industry, and trainers by their own practice or course
  'revance': '/record/revance.png',
  'skinmedica': '/record/skinmedica.png',
  'md owned surgery centers': '/record/md-owned-surgery-centers.png',
  'academy for injection anatomy': '/record/amspa.png', // AmSpa's academy; it has no logo of its own on AmSpa's site today
  'dr. chris surek': '/record/amspa.png', // the row is the academy's cadaver lab
  'dr. kate goldie': '/record/kate-goldie.png',
  'dr. thuy doan': '/record/doseffect.png',
  'arthur swift and sebastian cotofana': '/record/swift-beauty.png',
  'erika barry': '/record/aesthetic-intel.svg',
  'dr. tom van eijk': '/record/tom-van-eijk.png',
  'dr. gretchen frieling': '/record/faceit-live.png',
  'rana kennelly': '/record/confidence-lab.png',
  'rana kennelly, waseem garbia and erika barry': '/record/confidence-lab.png',
  'lori robertson': '/record/injection-expert.png',
  'dr. rachel rubin': '/record/rachel-rubin.png',
  'zack ally': '/record/sculpt.png',
  'sarah safa': '/record/refined-aesthetics.svg',
  // fifth batch (Dec 28): Alexa Nicholls Costa's record, from each organization's own site. White versions turned to ink.
  'regis college': '/record/regis-college.png',
  'regis today': '/record/regis-college.png',
  'brown university': '/record/brown.svg',
  'boston university': '/record/boston-university.png',
  'innovate@bu and boston voyager': '/record/boston-university.png',
  'boston college connell school of nursing': '/record/boston-college.svg',
  'columbia university school of nursing': '/record/columbia-nursing.svg',
  'unc chapel hill school of nursing': '/record/unc-chapel-hill.png',
  'university of pennsylvania school of nursing': '/record/penn.svg',
  'northeastern university': '/record/northeastern.svg',
  'evolus academy': '/record/evolus.svg',
  'abc news live': '/record/abc-news.svg',
  'cbs boston/wbz': '/record/cbs-boston.svg',
  'amspa/qp magazine and medical spa insider': '/record/amspa.png',
  'the medspa show': '/record/medical-spa-show.png',
  'the aesthetic academy': '/record/the-aesthetic-show.png', // its own address opens The Aesthetic Show
  'sigma theta tau': '/record/sigma.svg',
  'american academy of nurse practitioners': '/record/aanpcb.svg', // the certification board, which issues the FNP-C
}

/** Rows whose org is empty, or a place, so only the title says whose mark it is. */
const LOGOS_BY_TITLE: [RegExp, string][] = [
  [/^Castle Connolly Top Doctor/i, '/record/castle-connolly.svg'],
  [/^Board certified, facial plastic/i, '/record/abfprs.png'], // the American Board of Facial Plastic and Reconstructive Surgery
  [/^Best of Boston$/i, '/record/best-of-boston.png'],
  [/^Best of the City$/i, '/record/boston-common.png'], // Boston Common magazine's award
  [/^The White Coat Entrepreneur/i, '/record/white-coat-entrepreneur.svg'],
  [/^Board certified, otolaryngology/i, '/record/abohns.png'],
  [/^Board certified anesthesiologist/i, '/record/american-board-of-anesthesiology.png'],
  [/^Top 40 Under 40/i, '/record/dbt40.png'],
  [/^Women in Aesthetic Leadership Award/i, '/record/walc.png'], // the award is WALC's (Dec 26)
  [/^MSN, APRN, BC, CANS/i, '/record/psncb.png'], // one mark for the row: the CANS board (Dec 26)
]

/** Pictures rather than marks (a cover, a journal tile): shown full-bleed in the tile, no ink treatment. By org, or by the row's title. */
const COVERS: Record<string, string> = {
  'journal of cosmetic dermatology': '/record/journal-of-cosmetic-dermatology.jpg',
  'aesthetic surgery journal': '/record/aesthetic-surgery-journal.jpg',
  'plastic and reconstructive surgery': '/record/plastic-and-reconstructive-surgery.jpg',
  'journal of the german society of dermatology (jddg)': '/record/jddg.jpg',
  'best of the north shore': '/record/best-of-the-north-shore.jpg',
}
const COVERS_BY_TITLE: [RegExp, string][] = [[/^Hold Time Back/i, '/record/hold-time-back.jpg'], [/^Facial and Nasal Anatomy/i, '/record/facial-and-nasal-anatomy.jpg'], [/^Facial Anatomy: Layer by Layer/i, '/record/facial-anatomy-layer-by-layer.jpg']]
/** Wide pictures by title: they fill the tile, where a book runs its full height. */
const WIDE_BY_TITLE: [RegExp, string][] = [
  [/^Surgical books: Extended Deep Plane Facelift/i, '/record/williams-books.jpg'],
  [/^BALANCE: A Perimenopause Journey/i, '/record/balance.jpg'],
  [/^Surviving Sex Trafficking/i, '/record/surviving-sex-trafficking.jpg'],
  [/^Licensed in Virginia, Texas and North Carolina/i, '/record/licenses-va-tx-nc.svg'],
]

/**
 * Line plates: one ink drawing per idea, for rows with no logo to show (a person, a role, a practice that left no mark)
 * or whose mark is not confirmed yet. Set by title or org first, then by the row's kind, so a new row never lands on initials.
 */
const PLATES: [RegExp, string][] = [
  [/anesthesi/i, 'breath'], // the capnograph trace
  [/emergency medicine/i, 'rhythm'], // the heart strip
  [/facial plastic and reconstructive|Boston University/i, 'profile'], // the face in thirds
  [/medical witness/i, 'transcript'],
  [/five additional practices/i, 'doors'],
  [/Kundalini/i, 'coil'],
  [/roundtable/i, 'table'],
  [/Sculptra/i, 'layers'],
]
const PLATES_BY_KIND: Record<string, string> = {
  award: 'rosette', board: 'table', credentials: 'layers', community: 'strands', member: 'strands', education: 'profile', expert: 'transcript', faculty: 'needle',
  founder: 'doors', practice: 'doors', press: 'transcript', stage: 'needle', study: 'transcript', trainer: 'needle', training: 'needle', post: 'profile',
}

/** The line plate for a row, or '' when it has a logo, or a kind with no plate. */
export function recordPlate(org: string, title = '', kind = ''): string {
  if (recordLogo(org, title)) return ''
  const name = PLATES.find(([re]) => re.test(title) || re.test(org))?.[1] || PLATES_BY_KIND[kind.trim().toLowerCase()]
  return name ? `/record/plate-${name}.svg` : ''
}

/** A book cover keeps the tile's width and runs its own full height. */
export function isBook(title = ''): boolean {
  return COVERS_BY_TITLE.some(([re]) => re.test(title))
}

/** What fills the whole tile: a cover, a poster, or the row's line plate. */
export function recordCover(org: string, title = '', kind = ''): string {
  return COVERS[org.trim().toLowerCase()] || [...COVERS_BY_TITLE, ...WIDE_BY_TITLE].find(([re]) => re.test(title))?.[1] || recordPlate(org, title, kind)
}

const SKIP = new Set(['of', 'the', 'and', 'for', 'in', 'at', 'by', 'a', 'an', '&'])

export function recordLogo(org: string, title = ''): string {
  return LOGOS[org.trim().toLowerCase()] || LOGOS_BY_TITLE.find(([re]) => re.test(title))?.[1] || ''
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
