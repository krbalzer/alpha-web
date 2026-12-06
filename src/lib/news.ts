import 'server-only'
import { cache } from 'react'
import type { Article, Brand, Founder, Issue, Location, Media, Team } from '@/payload-types'
import { db, html, url, getNetwork } from './data'
import { getTeamAll } from './pages'
import { RELEASE_TAGS } from './content/newswire'
import { abs } from './site'

/**
 * News: the network's public record. A story in our voice leads; the official release (as distributed on
 * PR Newswire) is attached underneath. The Standard is the monthly issue built from the same stories.
 */

const LIVE = { live: { equals: true } }
/** Brand marks in /public/marks/brands (light artwork, shown on an ink circle). */
const MARKS = new Set(['anne-therese', 'cami', 'dontage', 'esthetics-center', 'flawless', 'holden', 'laser-center-marin', 'lexrx', 'mint-and-needle', 'preva', 'prive', 'refined-aesthetics', 'rn-esthetics', 'williams-center'])
export const FILTERS = ['New partners', 'Openings', 'Rebrands', 'Events & Labs', 'People', 'Network'] as const
const FILTER_OF: Record<string, string> = { 'New partner': 'New partners', Partnership: 'New partners', Opening: 'Openings', Expansion: 'Openings', Rebrand: 'Rebrands', Event: 'Events & Labs', University: 'Events & Labs', People: 'People', Team: 'People' }

const iso = (d?: string | null) => (d ? new Date(d).toISOString().slice(0, 10) : '')
const fmt = (d: string | null | undefined, o: Intl.DateTimeFormatOptions) => (d ? new Date(d).toLocaleDateString('en-US', { ...o, timeZone: 'UTC' }) : '')
const long = (d?: string | null) => fmt(d, { month: 'short', day: 'numeric', year: 'numeric' })
const monthYear = (d?: string | null) => fmt(d, { month: 'short', year: 'numeric' })
/** One-line summary from the release dek: drop the dateline, cut at a sentence. */
const summary = (dek?: string | null) => {
  // drop the dateline ("SACRAMENTO, Calif., May 19, 2026 -- ")
  const t = (dek || '').replace(/^.{0,90}?\d{4}\s*(--|—|–)\s*/, '').trim()
  const m = t.match(/^(.{40,220}?[.!?])(\s|$)/)
  return m ? m[1] : t.length > 200 ? t.slice(0, 199).replace(/\s+\S*$/, '') + '…' : t
}
const brandOf = (a: Article) => ((a.brands || []) as (Brand | number)[]).find((b): b is Brand => typeof b === 'object') || null
/** CMS brand slugs that differ from the mark file names */
const MARK_ALIAS: Record<string, string> = { 'mint-needle': 'mint-and-needle', 'flawless-medspa-wellness': 'flawless', 'anne-therese-aesthetic-medicine': 'anne-therese', 'the-laser-center-of-marin': 'laser-center-marin', 'holden-timeless-beauty': 'holden' }
const markOf = (b: Brand | null) => { const f = b ? MARK_ALIAS[b.slug] || b.slug : ''; return f && MARKS.has(f) ? `/marks/brands/${f}.svg` : '' }
const ptrOf = (b: Brand | null, fallback = '') => (b ? String(b.ptr).padStart(3, '0') : fallback)

const getAll = cache(async () => {
  const p = await db()
  const r = await p.find({ collection: 'articles', where: LIVE, sort: '-published', limit: 500, depth: 1 })
  return (r.docs as Article[]).map((a) => {
    const date = iso(a.published)
    // a story with chapters lives at the date of its latest chapter
    const lastCh = (a.chapters || []).map((c) => iso(c.date)).filter(Boolean).sort().pop() || ''
    const last = lastCh > date ? lastCh : date
    const [oldTag, oldPtr] = RELEASE_TAGS[date] || ['', '']
    const raw = a.category && !['Partnership', 'Network', 'Team'].includes(a.category) ? a.category : oldTag || a.category || 'Network'
    const tag = raw === 'Expansion' ? 'Opening' : raw === 'Partnership' ? 'New partner' : raw === 'Team' ? 'People' : raw
    const brand = brandOf(a)
    return {
      slug: a.slug, href: `/news/${a.slug}`, date, last, upd: last > date, d: long(last), year: last.slice(0, 4), my: monthYear(a.published),
      t: a.headline || a.title, sum: a.standfirst || summary(a.dek), tag, filter: FILTER_OF[tag] || 'Network',
      ptr: ptrOf(brand, oldPtr), brand, isRelease: a.isRelease !== false,
      img: url(a.cover as Media, 'wide') || '', raw: a,
    }
  }).sort((x, y) => (x.last < y.last ? 1 : x.last > y.last ? -1 : 0))
})
type Item = Awaited<ReturnType<typeof getAll>>[number]
const card = ({ raw: _r, brand, ...x }: Item) => ({ ...x, brandName: brand?.name || '' })

/** The latest live issue of The Standard, or one by number. */
const getIssueDoc = cache(async (n?: number) => {
  const p = await db()
  const r = await p.find({ collection: 'issues', where: n ? { and: [LIVE, { number: { equals: n } }] } : LIVE, sort: '-number', limit: 1, depth: 2 })
  return (r.docs[0] as Issue | undefined) || null
})
const issueShape = (i: Issue, all: Item[]) => {
  const items = ((i.items || []) as (Article | number)[]).filter((x): x is Article => typeof x === 'object' && x.live !== false)
    .map((a) => all.find((x) => x.slug === a.slug)).filter((x): x is Item => !!x).map(card)
  return { n: i.number, no: String(i.number).padStart(2, '0'), month: fmt(i.month, { month: 'long', year: 'numeric' }), title: i.title, note: i.note || '', items, href: `/news/the-standard/${i.number}` }
}

export const getNewsIndex = cache(async () => {
  const [all, issue, net] = await Promise.all([getAll(), getIssueDoc(), getNetwork()])
  const items = all.map(card)
  const counts: Record<string, number> = { All: items.length, 'Official releases': items.filter((x) => x.isRelease).length }
  for (const f of FILTERS) counts[f] = items.filter((x) => x.filter === f).length
  const lead = all[0]
  const leadQuote = lead ? (await quotesOf(lead.raw))[0] || null : null
  return {
    lead: lead ? { ...card(lead), quote: leadQuote } : null,
    items, counts,
    issue: issue ? issueShape(issue, all) : null,
    facts: { brands: net.brands, locations: net.locations, states: net.states },
  }
})

/** Verbatim quotes with the person behind them: an Alpha team member or a founder, so their photo and link show. */
const quotesOf = async (a: Article) => {
  const { people } = await getTeamAll()
  return (a.quotes || []).map((q) => {
    const m = typeof q.member === 'object' && q.member ? (q.member as Team) : null
    const f = typeof q.founder === 'object' && q.founder ? (q.founder as Founder) : null
    const tm = m ? people.find((x) => x.raw.id === m.id) : null
    return {
      text: q.text.replace(/^[“"]|[”"]$/g, ''),
      name: q.name || m?.name || f?.name || '',
      role: q.role || (m ? `${m.title || ''}, Alpha`.replace(/^, /, '') : '') || (f ? 'Founder' : ''),
      img: tm?.img || url(f?.headshot as Media, 'card') || '',
      href: tm?.href || (f ? `/founders/${f.slug}` : ''),
    }
  })
}

export const getStory = cache(async (slug: string) => {
  const all = await getAll()
  const it = all.find((x) => x.slug === slug)
  if (!it) return null
  const a = it.raw, p = await db()
  const quotes = await quotesOf(a)
  const brand = it.brand
  let rail = null, timeline: { when: string; line: string; href: string; now: boolean }[] = []
  if (brand) {
    const [b, locs] = await Promise.all([
      p.findByID({ collection: 'brands', id: brand.id, depth: 1 }) as Promise<Brand>,
      p.find({ collection: 'locations', where: { and: [{ brand: { equals: brand.id } }, LIVE] }, sort: ['order', 'createdAt'], limit: 20, depth: 0 }),
    ])
    const founders = ((b.founders || []) as (Founder | number)[]).filter((f): f is Founder => typeof f === 'object' && f.status !== 'former')
    const mine = all.filter((x) => x.brand?.id === brand.id)
    const joined = mine.filter((x) => x.tag === 'New partner').pop()
    rail = {
      name: b.name, ptr: ptrOf(b), mark: markOf(b), init: b.name.slice(0, 1), joined: joined ? joined.my : '',
      founders: founders.map((f) => ({ name: f.name, img: url(f.headshot as Media, 'card') || '', href: `/founders/${f.slug}` })),
      where: (locs.docs as Location[]).map((l) => `${l.city}, ${l.state}`).filter((v, i, s) => s.indexOf(v) === i).join(' · '),
      href: `/brands/${b.slug}`, map: `/locations#brands`,
    }
    const when = (s: string) => { const t = Date.parse(/\d{4}/.test(s) ? `1 ${s}` : s); return isNaN(t) ? 0 : t }
    const ev = mine.map((x) => ({ when: x.my, line: x.t, href: x.slug === slug ? '' : x.href, t: Date.parse(x.date), now: false }))
      .concat(mine.flatMap((x) => (x.raw.chapters || []).map((c) => ({ when: monthYear(c.date), line: c.heading, href: x.slug === slug ? '' : x.href, t: Date.parse(c.date), now: false }))))
      .concat((locs.docs as Location[]).flatMap((l) => (l.milestones || []).map((m) => ({ when: m.when, line: m.line, href: '', t: when(m.when), now: false }))))
      .sort((x, y) => x.t - y.t)
    timeline = ev.map(({ t: _t, ...e }) => e)
  }
  const story = html(a.story)
  const chapters = (a.chapters || []).slice().sort((x, y) => Date.parse(x.date) - Date.parse(y.date)).map((c) => ({
    d: long(c.date), heading: c.heading, body: c.body || '',
    photos: ((c.photos || []) as (Media | number)[]).map((m) => url(m, 'wide') || '').filter(Boolean),
  }))
  const relBody = html(a.body), dek = (a.dek || '').trim()
  // the old site's dek is the release's first paragraph: show it once
  const words = (t: string) => t.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const dekInBody = !!dek && words(relBody).startsWith(words(dek).split(' ').slice(0, 8).join(' '))
  const release = it.isRelease || !story ? { title: a.title, dek: dekInBody ? '' : dek, body: relBody, url: a.releaseUrl || '', d: it.d } : null
  const u = encodeURIComponent(abs(it.href))
  return {
    s: { slug, t: it.t, sum: it.sum, d: long(a.published), upd: it.upd ? long(it.last) : '', tag: it.tag, ptr: it.ptr, isRelease: it.isRelease, img: url(a.cover as Media, 'full') || '' },
    iso: { published: a.published, modified: it.last > iso(a.updatedAt) ? it.last : a.updatedAt },
    story, quotes, chapters, release, rail, timeline,
    share: { li: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, x: `https://x.com/intent/post?url=${u}&text=${encodeURIComponent(it.t)}` },
    more: all.filter((x) => x.slug !== slug).slice(0, 3).map(card),
  }
})

export const getNewsSlugs = async () => (await getAll()).map((x) => x.slug)

export const getIssue = cache(async (n: number) => {
  const [i, all] = await Promise.all([getIssueDoc(n), getAll()])
  return i ? issueShape(i, all) : null
})
export const getIssueNumbers = async () => {
  const p = await db()
  const r = await p.find({ collection: 'issues', where: LIVE, sort: '-number', limit: 200, depth: 0, select: { number: true } })
  return r.docs.map((d) => d.number)
}
