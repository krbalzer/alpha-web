import type { Payload } from 'payload'
import people from './content/team-webflow.json'

/**
 * Every team member's profile content from the current Webflow site (Team Members, read Dec 2 2026; archived and
 * draft entries left out): bio (its "Role" and "Experience" text, verbatim), LinkedIn, and the yearbook card.
 * Fills only what is still empty, so anything written in the CMS wins. Matched by name.
 */
type Row = { name: string; slug: string; title: string; bio: string[]; linkedin: string; yb: Record<string, string>; ybPhoto: string }
type Node = Record<string, unknown>
const text = (t: string): Node => ({ type: 'text', text: t, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const para = (t: string): Node => ({ type: 'paragraph', children: [text(t)], direction: 'ltr', format: '', indent: 0, version: 1, textFormat: 0 })
const prose = (ps: string[]) => ({ root: { type: 'root', children: ps.map(para), direction: 'ltr', format: '', indent: 0, version: 1 } })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const plain = (rt: any): string => (rt?.root?.children || []).map((p: any) => (p.children || []).map((c: any) => c.text || '').join('')).join('\n')
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z ]+/g, '').replace(/\s+/g, ' ').trim()
/** Same person if the names match, or the CMS name holds both the first and last name (e.g. "Karin Bond Durham"). */
const same = (cms: string, wf: string) => {
  const a = norm(cms), b = norm(wf).split(' ')
  return a === b.join(' ') || (b.length > 1 && a.split(' ')[0] === b[0] && a.split(' ').includes(b[b.length - 1]))
}

/**
 * Hero drafts (Dec 2 2026), reviewed by Kevin before stakeholders see them. One-liners are trimmed from each
 * person's own bio (adapted, not verbatim); stats are only numbers their bios state, with the source sentence alongside.
 * Fill only while the field is empty.
 */
const HERO: Record<string, { line: string; was?: string; metrics?: { value: string; label: string }[] }> = {
  'Alexandra FitzPatrick': { line: 'Keeps your EMR, email and phones running.' },
  'Preston Chakara': { line: 'The financial side of your partnership, from valuation to deal structure.' },
  'Eric Redd': { line: 'Financial reporting you can trust to make decisions.', metrics: [{ value: '20', label: 'Years in finance' }] }, // "Over the course of his 20-year career"
  'Andrea Beck': { line: 'Helps your practice grow while keeping what makes it unique.' },
  'Jelicia Acevedo Alequin': { line: 'Clear, proactive guidance on your financial processes.', metrics: [{ value: '10', label: 'Years of experience' }] }, // "With 10 years of experience"
  'Katie Blaschak': { line: 'All things people, from hiring and retention to leadership support.', metrics: [{ value: '13+', label: 'Years in HR and people operations' }] }, // "more than 13 years of experience in HR and people operations"
  'Rachel Morin': { line: 'Keeps your practice’s technology running.' }, // IT Analyst since Dec 14 (was Compensation Analyst)
  'Michelle Ruffin': { line: 'Payroll across every partner, accurate and on time.', metrics: [{ value: '40', label: 'Years of experience' }] }, // "With 40 years of experience"
  'Bear Beltz': { line: 'Your point of contact for the P&L and balance sheet.', metrics: [{ value: '12', label: 'Years of experience' }] }, // "With 12 years of experience"
  'Matthew Feldman': { line: 'Turns your data into clear, actionable insights.', metrics: [{ value: '7', label: 'Years as an analyst' }, { value: '$20M+', label: 'In client renewals his analysis supported' }, { value: '2023', label: 'Top Analyst Performer' }] }, // "seven years of experience as a professional analyst ... data analysis tied to $20M+ in client renewals, and was recognized as a Top Analyst Performer in 2023"
  'Jessica York': { line: 'Removes roadblocks and brings structure to daily operations.' },
  'Jeff Peel': { line: 'The answers are found in the clinics themselves.' }, // "the most effective answers are found within the clinics themselves"
  'Riley Haydock': { line: 'Your connection to Alpha’s teams and marketing agencies.' },
  'Lydia Williams': { line: 'Data-driven insights that guide your biggest decisions.' },
  'Sarah Kiser': { line: 'Takes vendor relationships off your plate.' },
  'Karlee Fleury': { line: 'Gets your team set up on Paylocity, smoothly.' },
  'Henry Neely': { line: 'Explains your financials and shows how they add value.' },
  'Jill Myrick': { line: 'Procurement and inventory, negotiated and streamlined.' },
  'Robyn Palazzolo': { line: 'Coordinates the projects behind new clinics and growth.' },
  'Morgan Coffey': { line: 'Makes sure your day-to-day shows up accurately in the financials.' },
  'Tyler Stewart': { line: 'Answers your questions on the way to partnership.' },
  'Eric Dixit': { line: 'Budgets, reporting and deep-dive analysis for your practice.' },
  'Kristina Williams': { line: 'Your primary point of contact through integration.', metrics: [{ value: '30 Under 30', label: 'St. Louis Business Journal, 2018' }] }, // "In 2018, she received the 30 Under 30 Award from the St. Louis Business Journal"
  'Janelle Cordtz': { line: 'Every operational piece of your business, working toward your goals.', metrics: [{ value: '2024', label: 'Culture Keeper Award, SkinSpirit' }] }, // "winning the Culture Keeper Award at SkinSpirit in 2024"
  'Katie Gaffney': { line: 'Keeps every integration activity organized and on track.' },
  'Lauren Larocca': { line: 'Every partner’s go-to designer.', was: 'Partner-branded ads, print and social, designed in house.' },
  'Kevin Balzer': { line: 'Your brand, wherever and however it’s experienced.' },
  'Rebekah Brannon': { line: 'The right offers in front of the right people, on every channel.', was: 'Growth through new services, training and pricing.' }, // Andrea, Dec 3 2026 (adapted)
  'Mitchell Outka': { line: 'Paid performance, analytics and the tech that tracks it all.', was: 'Digital ads and automation, tuned for return.' }, // Andrea, Dec 3 2026 (adapted)
  'Andrew Goldfein': { line: 'Builds on what makes your practice special, rather than fitting it into a mold.', metrics: [{ value: '$2.7B', label: 'Private equity transaction at Affordable Care' }] }, // "a private equity liquidity event during his time at Affordable Care, which was a $2.7 billion transaction"
}

async function photo(p: Payload, src: string, alt: string) {
  const r = await fetch(src, { signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`${r.status}`)
  const buf = Buffer.from(await r.arrayBuffer())
  const name = 'yearbook-' + decodeURIComponent(src.split('/').pop() || 'photo').replace(/^[0-9a-f]{24}_/, '').replace(/[^\w.-]+/g, '-')
  return (await p.create({ collection: 'media', data: { alt }, file: { data: buf, mimetype: r.headers.get('content-type') || 'image/jpeg', name, size: buf.length } })).id as number
}

export async function fillTeamFromWebflow(p: Payload, { photos }: { photos: boolean }) {
  const team = (await p.find({ collection: 'team', limit: 500, depth: 0, pagination: false, overrideAccess: true })).docs as unknown as Record<string, any>[] // eslint-disable-line @typescript-eslint/no-explicit-any
  let n = 0
  for (const w of people as Row[]) {
    const m = team.find((t) => same(String(t.name || ''), w.name))
    if (!m) continue
    const data: Record<string, unknown> = {}
    if (!plain(m.bio).trim() && w.bio.length) data.bio = prose(w.bio)
    if (!(m.linkedin || '').trim() && w.linkedin) data.linkedin = w.linkedin
    const yb = m.yearbook || {}
    if (!(yb.quote || '').trim() && w.yb.quote) {
      const next: Record<string, unknown> = { ...yb }
      for (const k of ['quote', 'hometown', 'coffee', 'animal', 'hobbies']) if (!(yb[k] || '').trim() && w.yb[k]) next[k] = w.yb[k]
      data.yearbook = next
    }
    // the photo fills on its own, so a card whose words were already written still gets its picture
    if (!yb.photo && w.ybPhoto && photos) {
      const id = await photo(p, w.ybPhoto, `${m.name}, yearbook photo`).catch((e) => { p.logger.warn(`team: yearbook photo for ${m.name} skipped (${(e as Error).message})`); return undefined })
      if (id) data.yearbook = { ...yb, ...((data.yearbook as object) || {}), photo: id }
    }
    const h = HERO[w.name]
    if (h && (!(m.line || '').trim() || (h.was && m.line === h.was))) data.line = h.line // `was`: replace an earlier draft only while it's untouched
    if (h?.metrics && !(m.metrics || []).length) data.metrics = h.metrics
    if (!Object.keys(data).length) continue
    await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: data as never })
    n++
  }
  if (n) p.logger.info(`team: filled ${n} profiles from the current site`)
  // live hero metrics (counted from the site, src/lib/metrics.ts), from each person's start month (Kevin, Dec 7 2026)
  for (const [name, list] of Object.entries(LIVE_METRICS)) {
    const m = team.find((t) => t.name === name)
    if (!m || (m.metrics || []).length) continue
    await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { metrics: list } as never })
    p.logger.info(`team: live metrics for ${name}`)
  }
}

const LAUREN = '2023-03-01T00:00:00.000Z', JULIA = '2025-09-01T00:00:00.000Z', KEVIN = '2023-10-01T00:00:00.000Z'
const LIVE_METRICS: Record<string, { label: string; count: string; since: string }[]> = {
  'Lauren Larocca': [
    { label: 'Press releases distributed', count: 'releases', since: LAUREN },
    { label: 'Partner rebrands', count: 'rebrands', since: LAUREN },
    { label: 'New partners announced', count: 'partners', since: LAUREN },
  ],
  'Julia Stiger': [
    { label: 'Partner rebrands', count: 'rebrands', since: JULIA },
    { label: 'New partners announced', count: 'partners', since: JULIA },
    { label: 'MSM episodes', count: 'msm', since: JULIA },
  ],
  'Kevin Balzer': [
    { label: 'Partner rebrands', count: 'rebrands', since: KEVIN },
    { label: 'MSM episodes', count: 'msm', since: KEVIN },
  ],
}
