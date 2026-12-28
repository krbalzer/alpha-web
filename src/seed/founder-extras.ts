/**
 * Founder page copy that the Webflow import never had (src/seed/content/founders-extra.json), first Michelle Paty
 * from the Founder board. Quotes and trait lines are verbatim from the founder interview with timecodes; bios are drafted.
 * Applied once per founder: only while the founder has no traits, so CMS edits after that are never overwritten.
 */
import type { Payload } from 'payload'
import extra from './content/founders-extra.json'

type X = { milestonesWas?: string; pathBio?: boolean; record?: { year: string; kind: string; title: string; org: string; url?: string }[]; bioWas?: string | string[]; headline?: string; credentials?: string; brandEstablished?: [string, number]; bio?: string[]; traits?: { label: string; line: string }[]; quotes?: { text: string; source: string }[]; milestones?: [number, string][] }
const t = (s: string) => ({ type: 'text', text: s, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const rich = (ps: string[]) => ({ root: { type: 'root', direction: 'ltr', format: '', indent: 0, version: 1, children: ps.map((p) => ({ type: 'paragraph', direction: 'ltr', format: '', indent: 0, version: 1, textFormat: 0, children: [t(p)] })) } })

export async function applyFounderExtras(p: Payload) {
  let n = 0
  for (const [slug, x] of Object.entries(extra as unknown as Record<string, X>)) {
    const f = (await p.find({ collection: 'founders', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0] as { id: number; bio?: unknown; traits?: unknown[]; milestones?: unknown[]; record?: unknown[] } | undefined
    if (!f) continue
    // On the record fills on its own, once, while the founder has none
    if (x.record && !(f.record || []).length) await p.update({ collection: 'founders', id: f.id, data: { record: x.record } as never })
    // milestonesWas: a founder's own corrected path replaces the interview timeline, only while that old line is still in it
    if (x.milestonesWas) {
      // "2002 First Botox." matches that line in that year only, so a line kept in the new path under another year doesn't re-trigger
      const ym = x.milestonesWas.match(/^(\d{4}) (.+)$/)
      const had = ym ? ((f.milestones || []) as { year?: number; line?: string }[]).some((m) => String(m.year) === ym[1] && m.line === ym[2]) : JSON.stringify(f.milestones || []).includes(x.milestonesWas)
      if (x.milestones && had) {
        // her own path and record come together (Dr. Anne Stubbs, Dec 2026): the record and credentials she sent replace ours too;
        // pathBio: her own bio too (Heather Badal, Dec 13)
        await p.update({ collection: 'founders', id: f.id, data: { milestones: x.milestones.map(([year, line]) => ({ year, line })), ...(x.record && { record: x.record }), ...(x.credentials && { credentials: x.credentials }), ...(x.pathBio && x.bio && { bio: rich(x.bio) }) } as never })
        if (x.brandEstablished) { const b = (await p.find({ collection: 'brands', where: { slug: { equals: x.brandEstablished[0] } }, limit: 1, depth: 0 })).docs[0]; if (b) await p.update({ collection: 'brands', id: b.id, data: { established: x.brandEstablished[1] } as never }) }
        n++
      }
      continue
    }
    // once: a founder with traits or milestones already has page copy (ours or the CMS's). bioWas: replace copy that
    // came from an earlier pass, only while the bio still holds that text (interview traits and quotes are kept)
    const text = JSON.stringify(f.bio || ''), was = x.bioWas ? ([] as string[]).concat(x.bioWas) : []
    // with bioWas: only while the bio still holds one of those earlier texts, and not once this bio's last paragraph is in
    const done = !!x.bio?.length && text.includes(x.bio[x.bio.length - 1].slice(0, 60))
    if (was.length ? done || !was.some((w) => text.includes(w)) : (f.traits || []).length || (f.milestones || []).length) continue
    if (x.brandEstablished) {
      const [bslug, year] = x.brandEstablished
      const b = (await p.find({ collection: 'brands', where: { slug: { equals: bslug } }, limit: 1, depth: 0 })).docs[0]
      if (b) await p.update({ collection: 'brands', id: b.id, data: { established: year } as never })
    }
    await p.update({ collection: 'founders', id: f.id, data: {
      ...(x.credentials && { credentials: x.credentials }),
      ...(x.headline && { headline: x.headline }),
      ...(x.bio && { bio: rich(x.bio) }),
      ...(x.traits && { traits: x.traits.map((r) => ({ label: r.label, line: r.line })) }),
      ...(x.quotes && { quotes: x.quotes }),
      ...(x.milestones && { milestones: x.milestones.map(([year, line]) => ({ year, line })) }),
    } as never })
    n++
  }
  p.logger.info(`founders: ${n} filled from founders-extra.json`)
  await amandaFixes(p)
  await williamsFixes(p)
  await bioFixes(p)
  await nameFixes(p)
  await michelleRecord(p)
  await recordLinks(p)
  await alexaBio(p)
}

/** On the record links (Dec 12): each fills a row's empty url, matched by the start of its title, and its org when given. Verified pages only. */
const RECORD_LINKS: Record<string, [title: string, url: string, org?: string][]> = {
  'amanda-holden-md': [
    ['Hold Time Back', 'https://www.amazon.com/dp/B0HP8HFFVX'],
    ['“Synchronized RF and HIFES', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12344545/'],
    ['Faces of Healthcare', 'https://sandiegomagazine.com/partner-content/faces-of-healthcare-2025-holden-timeless-beauty/'],
    ['Distinguished Women in Medical Aesthetics', 'https://www.americanmedspa.org/news/introducing-the-distinguished-women-in-medical-aesthetics-part-3/'],
    ['“Looking Beyond the Chair', 'https://modernaesthetics.com/articles/2024-may-june/looking-beyond-the-chair-e-commerce-helps-med-spas-grow'],
  ],
  // Dec 28: org set where several rows share a title
  'alexa-nicholls-costa': [
    ['Course Director', 'https://www.inquirer.com/health/botox-filler-training-nursing-university-of-pennsylvania-practice-aesthetics-20261202.html', 'University of Pennsylvania School of Nursing'],
    ['Course Director', 'https://americanmedspa.org/news/university-continuing-ed-intro-to-clinical-injectables-unc-chapel-hill-lexrx', 'UNC Chapel Hill School of Nursing'],
    ['Course Director', 'https://americanmedspa.org/news/university-continuing-ed-intro-to-clinical-injectables-unc-chapel-hill-lexrx', 'Columbia University School of Nursing'],
    ['Course Director', 'https://bc.edu/bc-web/schools/cson/sites/continuing-education/offerings/All-Clinical-Aesthetics-Offerings.html', 'Boston College Connell School of Nursing'],
    ['Segment correspondent', 'https://abcnews.com/video/122343540'],
    ['Distinguished Women in Medical Aesthetics', 'https://www.americanmedspa.org/news/introducing-the-distinguished-women-in-medical-aesthetics-part-4/'],
    ['Professional recognition', 'https://www.americanmedspa.org/news/boston-college-pioneers-university-level-aesthetic-injector-training/'],
    ['Best Places to Work', 'https://www.bizjournals.com/boston/c/best-places-to-work.html'],
    ['Inaugural keynote, Women Who Inspire', 'https://www.regiscollege.edu/about-regis/news/regis-womens-network-launches-new-speaker-series-featuring-inspirational-leaders'],
    ['Boston College aesthetic injectables', 'https://www.cbsnews.com/boston/news/boston-college-partners-with-injectables-training-program-lexrx/'],
    ['Best of Boston', 'https://www.bostonmagazine.com/best-of-boston-archive/2020/lexrx-2/'],
    ['Entrepreneurship and founder profiles', 'https://www.bu.edu/innovate/alexa-nicholls-costa-np-sar-10-revamping-the-dermatology-industry/'],
    ['Entrepreneurial alumni feature', 'https://alumni.regiscollege.edu/file/Regis-Today-Spring-2017_FINAL.pdf'],
    ['“The Effect of Pressure and Shear', 'https://pubmed.ncbi.nlm.nih.gov/23385989/'],
  ],
}

async function recordLinks(p: Payload) {
  for (const [slug, links] of Object.entries(RECORD_LINKS)) {
    const f = (await p.find({ collection: 'founders', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as { id: number; record?: { title?: string; org?: string | null; url?: string | null }[] | null } | undefined
    if (!f?.record?.length) continue
    let n = 0
    const record = f.record.map((r) => { const hit = !r.url && links.find(([t, , org]) => (r.title || '').startsWith(t) && (!org || r.org === org)); if (hit) n++; return hit ? { ...r, url: hit[1] } : r })
    if (n) { await p.update({ collection: 'founders', id: f.id, overrideAccess: true, data: { record } as never }); p.logger.info(`founders: ${slug} ${n} record links`) }
  }
}

/**
 * Alexa Nicholls Costa (Dec 28): a fuller bio from her CV, her founder interview (lexrx1 01:04 to 09:59, 17:38, 18:03, 18:32)
 * and the pages her record links to. Only while the bio is still those two paragraphs from the PTR 15 copy pass.
 */
const ALEXA_WAS = [
  "A Bostonian born, raised and educated, Alexa grew up on the North Shore",
  'She launched in 2015, straight out of school, treating friends and family house to house',
]
const ALEXA_BIO = [
  "A Bostonian born, raised and educated, Alexa grew up on the North Shore and studied pre-med health science at Boston University. She went straight into plastic surgery research at Massachusetts General Hospital, working under Dr. William Gerald Austen, Jr., and co-authored a study on fat grafting in Plastic and Reconstructive Surgery. The job led her to nursing school at Regis College, where she found she liked her patients awake, and she told her mentor she'd do Botox the rest of her life. Her mentor said there was no way.",
  "She launched in 2015, straight out of school, treating friends and family house to house, then rented a room by the hour on Newbury Street for the address. The practice started as the Lex NPs until a Boston University alumni mentor told her the name kept getting misread, and LexRx, with its prescriptive authority, took its place just as she opened on Charles Street. South Boston, Nantucket and Charlestown followed.",
  "She built it while working in emergency medicine. The year she launched, she began a postgraduate emergency fellowship at Brown University, and she stayed on as a nurse practitioner in the Mass General emergency department until 2021.",
  "Her own injector training is why she teaches. “There was just not a lot of focus on safety evidence,” she says, and “no one was actually bringing it to higher education or university.” She started Inject With Lex in 2018, took it to Boston College in 2023 as the first university-based training partnership in clinical aesthetics, and has since added Columbia, UNC Chapel Hill and the University of Pennsylvania, as course director at each. That work is now the foundation of Practice Aesthetics.",
  "She also trains injectors nationally for Galderma and Evolus, and has served on the Regis alumni board since 2015. AmSpa named her one of its Distinguished Women in Medical Aesthetics in 2024, and LexRx has placed first in the Boston Business Journal's Best Places to Work four years running. She still calls herself “a professional student first and foremost.”",
]
async function alexaBio(p: Payload) {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return // a preview never writes it
  const f = (await p.find({ collection: 'founders', where: { slug: { equals: 'alexa-nicholls-costa' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as { id: number; bio?: { root?: { children?: { children?: { text?: string }[] }[] } } } | undefined
  const ps = (f?.bio?.root?.children || []).map((c) => (c.children || []).map((x) => x.text || '').join('')).filter(Boolean)
  if (!f || ps.length !== ALEXA_WAS.length || !ALEXA_WAS.every((w, i) => ps[i].startsWith(w))) return
  await p.update({ collection: 'founders', id: f.id, overrideAccess: true, data: { bio: rich(ALEXA_BIO) } as never })
  p.logger.info('founders: Alexa Nicholls Costa bio updated')
}

/**
 * Michelle Doran (Dec 26): Best of the North Shore gets its dates. The undated Hall of Fame row gives way to the 2025
 * Hall of Fame, Best Med Spa 2013 to 2025 and the 2026 Editors' Choice. Once, only while that undated row is still there,
 * and only from the production build, so a preview never writes them.
 */
async function michelleRecord(p: Payload) {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return
  const f = (await p.find({ collection: 'founders', where: { slug: { equals: 'michelle-doran' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as { id: number; record?: { year?: string | null; title?: string; org?: string | null }[] | null } | undefined
  const rec = f?.record || [], x = (extra as unknown as Record<string, X>)['michelle-doran'].record || []
  if (!f || !rec.some((r) => r.title === 'Hall of Fame' && !r.year)) return
  // rows edited or added in the CMS keep their own copy; only the North Shore rows come from here
  const ours = x.filter((r) => r.org === 'Best of the North Shore'), kept = rec.filter((r) => !(r.title === 'Hall of Fame' && !r.year))
  const at = (y?: string | null) => Number(/^Since/.test(y || '') ? 0 : (y || '').match(/\d{4}(?!.*\d{4})/)?.[0] || 0)
  const record = [...kept.filter((r) => at(r.year)), ...ours].sort((a, z) => at(z.year) - at(a.year)).concat(kept.filter((r) => !at(r.year)) as typeof ours)
  await p.update({ collection: 'founders', id: f.id, overrideAccess: true, data: { record } as never })
  p.logger.info('founders: Michelle Doran Best of the North Shore dates')
}

/** Names spelled one way across every founder's bio, path and record (Kevin, Dec 11): the Academy is "for" Injection Anatomy. */
const NAME_FIXES: [string, string][] = [['Academy of Injection Anatomy', 'Academy for Injection Anatomy']]

async function nameFixes(p: Payload) {
  for (const [was, now] of NAME_FIXES) {
    const docs = (await p.find({ collection: 'founders', limit: 200, depth: 0, overrideAccess: true })).docs as unknown as Record<string, unknown>[]
    for (const f of docs) {
      const data: Record<string, unknown> = {}
      for (const k of ['bio', 'milestones', 'record']) { const j = JSON.stringify(f[k] ?? null); if (j.includes(was)) data[k] = JSON.parse(j.split(was).join(now)) }
      if (Object.keys(data).length) { await p.update({ collection: 'founders', id: f.id as number, overrideAccess: true, data: data as never }); p.logger.info(`founders: ${f.slug} "${now}"`) }
    }
  }
}

/** One-phrase corrections to founder bios already in the CMS, each only while the old phrase is still there. */
const BIO_FIXES: { slug: string; was: string; now: string }[] = [
  // Michelle Doran (Dec 11): her co-founder is not named
  { slug: 'michelle-doran', was: "She and Linda, a master's-prepared nurse, started RN Esthetics in 2012 because", now: "She co-founded RN Esthetics in 2012 because" },
  // Waseem Garbia (Dec 8): his first Botox was 2012, not 2002 (he graduated PA school in 2003); teaching began in 2016
  { slug: 'waseem-garbia', was: 'before his first Botox in 2002', now: 'before his first Botox in 2012' },
  { slug: 'waseem-garbia', was: 'and he has been teaching other injectors ever since', now: 'and he started teaching other injectors in 2016' },
]
async function bioFixes(p: Payload) {
  for (const fx of BIO_FIXES) {
    const f = (await p.find({ collection: 'founders', where: { slug: { equals: fx.slug } }, limit: 1, depth: 0 })).docs[0] as { id: number; bio?: unknown } | undefined
    const j = JSON.stringify(f?.bio || '')
    if (!f || !j.includes(fx.was)) continue
    await p.update({ collection: 'founders', id: f.id, data: { bio: JSON.parse(j.split(fx.was).join(fx.now)) } as never })
    p.logger.info(`founders: ${fx.slug} bio corrected`)
  }
}

/**
 * Dr. Edwin Williams (Dec 11): the bio from his own update (24,000 sq ft, Albany Medical College, Castle Connolly to 2026,
 * Rejuva, CAB chair) replaces ours, only while ours still has the old 21,000 square foot line. His path and record go
 * through milestonesWas in founders-extra.json.
 */
async function williamsFixes(p: Payload) {
  const f = (await p.find({ collection: 'founders', where: { slug: { equals: 'edwin-f-williams' } }, limit: 1, depth: 0 })).docs[0] as { id: number; bio?: unknown } | undefined
  const x = (extra as unknown as Record<string, X>)['edwin-f-williams']
  if (!f || !x?.bio?.length || !JSON.stringify(f.bio || '').includes('21,000 square foot')) return
  await p.update({ collection: 'founders', id: f.id, data: { bio: rich(x.bio) } as never })
  p.logger.info('founders: Edwin Williams bio updated')
}

/**
 * Dr. Amanda Holden (Dec 8): her bio is the one paragraph she sent (our interview paragraph, with a personal detail, is
 * dropped), and her AAOPM certification names Empire Medical Training. Each only while the old text is still there.
 */
async function amandaFixes(p: Payload) {
  const f = (await p.find({ collection: 'founders', where: { slug: { equals: 'amanda-holden-md' } }, limit: 1, depth: 0 })).docs[0] as { id: number; bio?: unknown; record?: { title?: string | null; org?: string | null }[] | null } | undefined
  if (!f) return
  const x = (extra as unknown as Record<string, X>)['amanda-holden-md']
  const data: Record<string, unknown> = {}
  if (JSON.stringify(f.bio || '').includes('A single mom in medical school') && x?.bio?.length) data.bio = rich(x.bio)
  const rec = f.record || []
  if (rec.some((r) => r.org === 'American Academy of Procedural Medicine (AAOPM)'))
    data.record = rec.map((r) => (r.org === 'American Academy of Procedural Medicine (AAOPM)' ? { ...r, org: 'American Academy of Procedural Medicine (AAOPM), through Empire Medical Training' } : r))
  if (Object.keys(data).length) { await p.update({ collection: 'founders', id: f.id, data: data as never }); p.logger.info('founders: Amanda Holden bio and record corrected') }
}

/**
 * Tuck-in founders (Dec 2026): Dr. Lynn Nieman of Blossom Medical, now Refined at Blossom. Her founder page hangs on the
 * tuck-in (getFounder in src/lib/pages.ts). Created once, linked to the tuck-in, headshot from her location lead photo.
 * Trait and quote lines are verbatim from her interview with timecodes; the bio is drafted from the facts already on the
 * Refined at Blossom location page (anesthesiologist, the riding fall, the borrowed room, the festival, Sarah's classes).
 */
const LYNN = {
  slug: 'lynn-nieman', tuckIn: 'blossom-medical', location: 'refined-aesthetics-winchester',
  data: {
    name: 'Dr. Lynn Nieman', credentials: 'MD', kind: 'provider', status: 'active',
    bio: [
      'A board-certified anesthesiologist, Dr. Nieman came to aesthetics while a riding fall kept her out of the operating room for twelve weeks. Some of her first hands-on injectables training was with Sarah Safa of Refined Aesthetics, an hour away in Leesburg.',
      'She opened Blossom Medical in Old Town Winchester in a single treatment room, offered by two physician friends who had one to spare, and named it for the Apple Blossom Festival. In 2026 Blossom joined Refined Aesthetics as Refined at Blossom, and she stayed on as its medical director.',
    ],
    traits: [
      { label: 'Named for the town', line: '“I wanted the namesake to be a nod to the people and the place which are at the heart of what we do.”' },
      { label: 'Community over competition', line: '“She is one of the first people that I heard say community over competition.”' },
      { label: 'Better, not different', line: '“We are only getting better. We are not changing.”' },
    ],
    quotes: [{ text: 'I’m not leaving.', source: 'Dr. Lynn Nieman, interview 00:18:33' }],
  },
}

export async function ensureTuckInFounders(p: Payload) {
  const tk = (await p.find({ collection: 'tuck-ins', where: { slug: { equals: LYNN.tuckIn } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as { id: number; founders?: (number | { id: number })[] } | undefined
  if (!tk) return
  let f = (await p.find({ collection: 'founders', where: { slug: { equals: LYNN.slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as { id: number } | undefined
  if (!f) {
    const loc = (await p.find({ collection: 'locations', where: { slug: { equals: LYNN.location } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as { lead?: { photo?: number | null } } | undefined
    const d = LYNN.data
    f = (await p.create({ collection: 'founders', overrideAccess: true, data: {
      name: d.name, slug: LYNN.slug, credentials: d.credentials, kind: d.kind, status: d.status, live: true,
      headshot: loc?.lead?.photo ?? undefined, bio: rich(d.bio), traits: d.traits, quotes: d.quotes,
    } as never })) as { id: number }
    p.logger.info('founders: Dr. Lynn Nieman created')
  }
  const ids = (tk.founders || []).map((x) => (typeof x === 'object' ? x.id : x))
  if (!ids.includes(f.id)) await p.update({ collection: 'tuck-ins', id: tk.id, overrideAccess: true, data: { founders: [...ids, f.id] } as never })
  await lynnFromCv(p, f.id)
}

/**
 * Dr. Lynn Nieman's CV and dates (Kevin, Dec 11): her path and record fill while empty; the bio gains a third paragraph
 * only while it is still the two we drafted. No contact details from the CV.
 */
const LYNN_CV = {
  bio3: 'Before aesthetics she spent more than a decade in anesthesiology, after an MD from The Ohio State University and residency at the University of Texas Health Science Center, San Antonio: Cumberland Anesthesia Associates, the Cleveland Clinic and, since 2013, Winchester Anesthesiologists. She completed the A4M aesthetic medicine fellowship and has trained with injectors from Arthur Swift and Sebastian Cotofana to Kate Goldie. She teaches too, from neurotoxin and filler training for her own team to nerve blocks as an AmSpa featured presenter, mentors Alpha partner injectors and serves as medical director for five other practices.',
  milestones: [
    [2001, 'MD, The Ohio State University.'],
    [2005, 'Residency, University of Texas Health Science Center, San Antonio.'],
    [2007, 'Cumberland Anesthesia Associates, 2007 to 2011.'],
    [2012, 'Cleveland Clinic, Department of Anesthesiology.'],
    [2013, 'Joins Winchester Anesthesiologists.'],
    [2018, 'Comes to aesthetics while a riding fall keeps her out of the OR.'],
    [2019, 'First injectables training with Sarah Safa.'],
    [2020, 'Opens Blossom Medical in Winchester.'],
    [2026, 'Blossom joins Refined Aesthetics as Refined at Blossom.'],
  ] as [number, string][],
  record: ([
    ['Since 2020', 'Founder', 'Founder', 'Blossom Medical, now Refined at Blossom'],
    ['Since 2013', 'Practice', 'Physician anesthesiologist', 'Winchester Anesthesiologists, Inc.'],
    ['2012 to 2013', 'Practice', 'Department of Anesthesiology', 'Cleveland Clinic'],
    ['2007 to 2011', 'Practice', 'Anesthesiologist', 'Cumberland Anesthesia Associates'],
    ['2006 to 2007', 'Faculty', 'Department of Anesthesiology', 'University of North Carolina'],
    ['2005 to 2006', 'Faculty', 'Department of Anesthesiology', 'University of Texas Health Science Center, San Antonio'],
    ['', 'Credentials', 'Board certified anesthesiologist', ''],
    ['', 'Credentials', 'Aesthetic medicine fellowship', 'A4M'],
    ['', 'Credentials', 'Licensed in Virginia, Texas and North Carolina', ''],
    ['', 'Practice', 'Medical director for five additional practices', ''],
    ['', 'Expert', 'ZO Skin Health expert', 'ZO Skin Health'],
    ['', 'Stage', 'Featured presenter: Safe and Effective Use of Local Anesthetics and Nerve Blocks for the Aesthetic Provider', 'AmSpa'],
    ['', 'Trainer', 'Alpha Injectors Mentor: shadow and hands-on experiences for Alpha partner injectors', 'Alpha'],
    ['', 'Trainer', 'Neurotoxin and HA filler didactic books and hands-on private training', ''],
    ['', 'Brand', 'Sculpt and Lift campaign', 'Galderma'],
    ['2026', 'Training', 'Traceless Injectable Treatment Masterclass', 'Dr. Kate Goldie'],
    ['2025', 'Training', 'Cadaver lab', 'AMI'],
    ['2023', 'Training', 'Cadaver lab, Academy for Injection Anatomy', 'Dr. Chris Surek'],
    ['2020, 2023', 'Training', 'Injectable training', 'Dr. Thuy Doan'],
    ['', 'Training', 'Master Injector Class', 'Arthur Swift and Sebastian Cotofana'],
    ['', 'Training', 'Advanced laser training', 'Sciton, Dr. Christopher Robb'],
    ['', 'Training', 'Sculptra training', 'Erika Barry'],
    ['', 'Training', 'Sculptra training', 'George Baxter Holder'],
    ['', 'Training', 'Fern Technique hands-on training', 'Dr. Tom Van Eijk'],
    ['', 'Training', 'Ultrasound training, Face-It Live', 'Dr. Gretchen Frieling'],
    ['', 'Training', 'Needle Art', 'Dr. Christian Subbio'],
    ['', 'Training', 'Confidence Lab', 'Rana Kennelly'],
    ['', 'Training', 'Patient consultation and injection confidence', 'Rana Kennelly, Waseem Garbia and Erika Barry'],
    ['', 'Training', 'Neurotoxin and HA filler roundtable', 'Lori Robertson'],
    ['', 'Training', 'Injection roundtable', 'Dr. Stephen Yoelin'],
    ['', 'Training', 'Hormone Therapy for Early Adopters', 'Dr. Rachel Rubin'],
    ['', 'Training', 'Full face assessment and balancing with HA filler', 'Zack Ally'],
    ['', 'Training', 'HA filler and neurotoxin training', 'Sarah Safa'],
  ] as [string, string, string, string][]).map(([year, kind, title, org]) => ({ year, kind, title, org })),
}

async function lynnFromCv(p: Payload, id: number) {
  const f = (await p.findByID({ collection: 'founders', id, depth: 0, overrideAccess: true })) as { bio?: unknown; milestones?: unknown[]; record?: unknown[] }
  const data: Record<string, unknown> = {}
  if (!(f.milestones || []).length) data.milestones = LYNN_CV.milestones.map(([year, line]) => ({ year, line }))
  if (!(f.record || []).length) data.record = LYNN_CV.record
  const bio = JSON.stringify(f.bio || '')
  if (LYNN.data.bio.every((b) => bio.includes(b.slice(0, 80))) && !bio.includes(LYNN_CV.bio3.slice(0, 60))) data.bio = rich([...LYNN.data.bio, LYNN_CV.bio3])
  if (Object.keys(data).length) { await p.update({ collection: 'founders', id, overrideAccess: true, data: data as never }); p.logger.info('founders: Lynn Nieman filled from her CV') }
}
