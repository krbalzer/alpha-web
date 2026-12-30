import { cleanTitle } from './episode-title'
import { recordLogo, recordCover, isBook, monogram } from '@/lib/record-logos'
import 'server-only'
import { cache } from 'react'
import { db, html, getCtaImages } from './data'
import { QUALIFIER } from './qualifier'
import { abs, describe, isoDuration } from './site'
import { getTraining } from './training'

/** Server-side shapes for the ported board templates. Each mirrors the board's data() so the board logic runs unchanged. */

export const getLegal = cache(async () => {
  const p = await db()
  const r = await p.find({ collection: 'legal', where: { live: { equals: true } }, sort: 'order', limit: 10, depth: 0 })
  return r.docs.map((d) => ({
    slug: d.slug, title: d.title,
    updated: new Date(d.updated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }),
    sections: (d.sections || []).map((s) => ({ t: s.heading, html: html(s.body) })),
  }))
})

/* ---------------- Team ---------------- */
import type { Department, Team as TeamDoc, Media } from '@/payload-types'
import { DEPT_EXTRA } from './content/departments'
import { url } from './data'
import { opt } from './img'
import { nameEm } from './name-fit'
/** A portrait cropped at the waist (Dec 15): wider than ~1:1.6, where a full-length runs 1:2 or taller. Sized to the hero's height, not its width. */
const isWaist = (m: unknown) => { const x = m as { width?: number | null; height?: number | null } | null; return !!(x && typeof x === 'object' && x.width && x.height && x.height / x.width < 1.6) }
/** Waist-up on desktop (Dec 30 2026): how far down each full photo the hero cuts, 0 to 1. Set by eye, just under the hands or the waist. New photos get the default; phones still show the whole photo. */
const CUT: Record<string, number> = { 'alexandra-fitzpatrick': 0.57, 'eric-herrera': 0.52, 'henry-neely': 0.75, 'janelle-cordtz': 0.53, 'john-wheeler': 0.53, 'julia-stiger': 0.545, 'juliet-rosales': 0.585, 'karlee-fleury': 0.56, 'kevin-balzer': 0.51, 'lauren-larocca': 0.575, 'mitchell-outka': 0.52, 'rebekah-brannon': 0.54, 'robyn-palazzolo': 0.55, 'sebastian-cotofana': 0.51 }
/** People who stand off-centre in their photo: how far to slide it, in % of its width (50 is centred, higher moves left). */
const SLIDE: Record<string, number> = { 'henry-neely': 60, 'rebekah-brannon': 45 }
const cutOf = (slug: string, m: unknown) => (m ? CUT[slug] || (isWaist(m) ? 0 : 0.54) : 0)
import { metricOf } from './metrics'
import { NOTES } from './content/notes'

const LIVE = { live: { equals: true } }
const initialsOf = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
const MARKS = [{ t: 'Start', x: 0 }, { t: 'Signed LOI', x: 33.3 }, { t: 'Closed', x: 43.75 }, { t: 'Integrated', x: 76.1 }, { t: 'Ongoing', x: 89 }]

export const getTeamAll = cache(async () => {
  const p = await db()
  const [d, t] = await Promise.all([
    p.find({ collection: 'departments', where: LIVE, sort: 'order', limit: 50, depth: 0 }),
    p.find({ collection: 'team', where: LIVE, sort: 'order', limit: 500, depth: 1 }),
  ])
  const depts = d.docs as Department[]
  const deptOf = (m: TeamDoc) => depts.find((x) => x.id === (typeof m.department === 'object' ? m.department?.id : m.department))
  const people = (t.docs as TeamDoc[]).map((m) => {
    const dept = deptOf(m)
    return {
      id: m.id, slug: m.slug, name: m.name, title: m.title, dept: dept?.slug || '', leader: !!m.leader, executive: !!(m as { executive?: boolean | null }).executive,
      href: dept ? `/team/${dept.slug}/${m.slug}` : '/team', img: url(m.headshot as Media, 'card') || '', init: initialsOf(m.name),
      ask: (m as { askAbout?: string | null }).askAbout || '', raw: m,
    }
  })
  // CMS order across the company; a department's own list puts its lead first (inDept)
  return { depts, people }
})

/** One department's people: its lead first, then CMS order. Being a department lead does not move someone up in company-wide lists. */
const inDept = <T extends { dept: string; leader: boolean }>(people: T[], slug: string): T[] => people.filter((m) => m.dept === slug).sort((a, b) => Number(b.leader) - Number(a.leader))

/** Faces on a timeline bar: the department's live team from the CMS, leads first, four shown, then +N. */
type Person = { dept: string; img: string; init: string; title: string; executive: boolean; leader: boolean }
const EXEC_ORDER = ['CEO', 'CHIEF MEDICAL OFFICER', 'COO', 'CFO', 'CHIEF PEOPLE OFFICER', 'CHRO']
const facesOf = (people: Person[], slug: string) => {
  const rank = (m: Person) => { const i = EXEC_ORDER.indexOf(m.title.trim().toUpperCase()); return i < 0 ? 99 : i }
  const ex = people.some((m) => m.executive) ? people.filter((m) => m.executive) : people.filter((m) => EXEC_ORDER.includes(m.title.trim().toUpperCase()))
  const mine = slug === 'leadership' ? ex.sort((a, b) => rank(a) - rank(b)) : inDept(people, slug)
  const f = mine.slice(0, 4).map((m) => ({ img: m.img, t: m.img ? '' : m.init, cls: '' }))
  return mine.length > 4 ? f.concat([{ img: '', t: '+' + (mine.length - 4), cls: 'more' }]) : f
}

/** One-liner: the CMS once someone has written it, otherwise lib/content/departments.ts */
const lineOf = (x: { slug: string; line?: string | null }) => {
  const e = DEPT_EXTRA[x.slug], cms = (x.line || '').trim()
  return e?.line && (!cms || (e.was && cms.startsWith(e.was)) || (e.drafts || []).includes(cms)) ? e.line : cms
}

/** Stage lines and span: the CMS when it has them, otherwise lib/content/departments.ts */
const phasesOf = (x: Department) => {
  const cms = (x.timeline?.phases || []).map((p) => p.line || '').filter(Boolean)
  const ph = cms.length ? (x.timeline?.phases || []).map((p) => p.line || 'Not involved yet.') : DEPT_EXTRA[x.slug]?.phases || []
  return ph.concat(['', '', '', '']).slice(0, 4)
}
const span = (x: Department) => {
  const fb = DEPT_EXTRA[x.slug]?.span, cms = (x.timeline?.phases || []).some((p) => p.line)
  return fb && !cms ? { l: fb[0], r: fb[1] } : { l: x.timeline?.start ?? 0, r: x.timeline?.end ?? 101 }
}

/** Timeline bars: Leadership first (the executive team, from Signed LOI), then every department. */
const bars = (depts: Department[], people: Person[]) => depts.filter((x) => x.slug === 'leadership').concat(depts.filter((x) => x.slug !== 'leadership')).map((x) => ({
  slug: x.slug, name: x.name, ...span(x), line: lineOf(x), faces: facesOf(people, x.slug),
  ph: phasesOf(x),
}))

export const getTeamIndex = cache(async () => {
  const { depts, people } = await getTeamAll()
  const lead = depts.find((d) => d.slug === 'leadership')
  const D = depts.map((d) => ({ k: d.slug, t: d.name, line: lineOf(d), link: d.slug !== 'leadership', href: `/team/${d.slug}` }))
  const row = (k: string, m: (typeof people)[number]) => [k, m.name, m.title, m.ask, m.href, m.img]
  const T = [
    // the executive team, as on /team/leadership and About; a department lead is not an executive
    ...execs(people).map((m) => row(lead?.slug || 'leadership', m)),
    ...depts.filter((d) => d.slug !== 'leadership').flatMap((d) => inDept(people, d.slug).map((m) => row(d.slug, m))),
  ]
  return { D, T }
})

/** Departments whose page opens on their signature scene instead of the text hero (all of them, Dec 2026). */
const HERO_SIG = ['operations', 'integrations', 'it', 'marketing', 'finance', 'hr', 'new-partnerships']

/** Leadership is the executive team (the Executive team box in the CMS), wherever their department sits: CEO, COO, CFO, Chief People Officer, then the rest. */
const execs = (people: Awaited<ReturnType<typeof getTeamAll>>['people']) => {
  const rank = (m: { title: string }) => { const i = EXEC_ORDER.indexOf(m.title.trim().toUpperCase()); return i < 0 ? 99 : i }
  return people.filter((m) => m.executive).sort((a, b) => rank(a) - rank(b))
}
const membersOf = (people: Awaited<ReturnType<typeof getTeamAll>>['people'], slug: string) => (slug === 'leadership' ? execs(people) : inDept(people, slug))

export const getDept = cache(async (slug: string) => {
  const { depts, people } = await getTeamAll()
  const dep = depts.find((d) => d.slug === slug)
  if (!dep) return null
  const x = DEPT_EXTRA[slug] || {}
  const team = membersOf(people, slug).map((m) => ({ name: m.name, role: m.title, init: m.init, ask: m.ask, img: m.img, href: m.href }))
  return {
    marks: MARKS, depts: bars(depts, people),
    d: { slug, name: dep.name, h1a: dep.name, h1b: x.h1b || '', h1c: x.h1c || '', line: lineOf(dep), intro: html(dep.intro),
      stats: x.stats || [], plate: x.plate || [], scope: x.scope || [], ninety: x.ninety || [],
      plateH1: (x.plateH || ['What comes off', 'your plate'])[0], plateH2: (x.plateH || ['What comes off', 'your plate'])[1], plateP: x.plateP || '',
      plateA: (x.plateCols || ['You stop', 'You get'])[0], plateB: (x.plateCols || ['You stop', 'You get'])[1],
      scopeH: x.scopeH || 'Everything customer-facing. You keep the final say.',
      scopeP: x.scopeP || 'Every line below has an owner. We run it, you approve what goes out under your name.',
      scopeYou: x.scopeYou || 'You approve',
      dial: x.dial || null, quote: x.quote || null,
      tlLede: x.tlLede || 'From the week you close, for as long as you’re a partner.',
      owns: (dep.owns || []).map((o) => o.item || '').filter(Boolean),
      faqWhen: x.faqWhen || '', proof: x.proof || null, heroSig: HERO_SIG.includes(slug) },
    partners: x.partners || [], team, faq: x.faq || [],
    Q: QUALIFIER,
  }
})

export { QUALIFIER }

export const getProfile = cache(async (deptSlug: string, person: string) => {
  const { depts, people } = await getTeamAll()
  const dep = depts.find((d) => d.slug === deptSlug)
  if (!dep) return null
  const members = membersOf(people, deptSlug)
  const i = members.findIndex((m) => m.slug === person)
  if (i < 0) return null
  const stats = await Promise.all(members.map((m) => Promise.all((m.raw.metrics || []).map(metricOf)).then((xs) => xs.filter((x): x is { n: string; l: string } => !!x))))
  // "What people say": lines from others, with the author's face from their team profile or founder page
  const founders = members.some((m) => (m.raw.praise || []).some((x) => x.founder)) ? (await getNetworkAll()).founders : []
  const praiseOf = (r: TeamDoc) => (r.praise || []).filter((x) => x.text).map((x) => {
    const mid = typeof x.member === 'object' ? x.member?.id : x.member, fid = typeof x.founder === 'object' ? x.founder?.id : x.founder
    const tm = mid ? people.find((y) => y.id === mid) : undefined, fd = fid ? founders.find((y) => y.id === fid) : undefined
    const hidden = typeof x.member === 'object' && x.member ? x.member : null // an author whose own profile isn't live yet
    const who = tm?.name || hidden?.name || fd?.name || x.name || '', img = tm?.img || (fd ? url(fd.headshot as Media, 'card') || '' : '')
    return { q: x.text, who, role: x.role || tm?.title || hidden?.title || '', img, init: img ? '' : initialsOf(who) }
  })
  const team = members.map((m, mi) => {
    const r = m.raw
    const [first, ...rest] = m.name.split(' ')
    const owns = (r.ownsForYou || []).map((o) => o.item || '').filter(Boolean)
    // a company with no role reads as the name itself
    const before = (r.background || []).map((b) => ({ y: b.years || '', role: b.role || b.org || '', org: b.role ? b.org || '' : '' }))
    const quotes = praiseOf(r)
    return {
      linkedin: /^https?:\/\//.test((r.linkedin || '').trim()) ? r.linkedin!.trim() : (r.linkedin || '').trim() ? 'https://' + r.linkedin!.trim().replace(/^\/+/, '') : '',
      fitLine: r.fitLine || '',
      own: r.quote?.text || '', noteHref: NOTES[m.slug] ? `${m.href}/${NOTES[m.slug].slug}` : '', noteT: NOTES[m.slug]?.label || '', slug: m.slug, href: m.href, dept: deptSlug, first, last: rest.join(' '), nw: nameEm(m.name), init: m.init, title: m.title, tone: '#BDB6AA', head: m.img,
      img: url((r.portrait || r.headshot) as Media, r.portrait ? 'full' : 'wide') || '', full: !!r.portrait, waist: isWaist(r.portrait), cut: cutOf(m.slug, r.portrait), slide: SLIDE[m.slug] || 50, line: r.line || '', owns: owns.join(' · '), bioHtml: html(r.bio),
      stats: stats[mi],
      before, work: [], partnerCount: '', attrs: [], quotes, pods: [],
      yb: r.yearbook?.quote ? { year: r.yearbook.year || '', quote: r.yearbook.quote.trim().replace(/^["“”'‘’]+|["“”'‘’]+$/g, '').trim(), home: r.yearbook.hometown || '', coffee: r.yearbook.coffee || '', animal: r.yearbook.animal || '', hobbies: r.yearbook.hobbies || '', photo: url(r.yearbook.photo as Media, 'card') || '' } : null,
    }
  })
  const everyone = people.map((m) => ({ first: m.name.split(' ')[0], last: m.name.split(' ').slice(1).join(' '), init: m.init, title: m.title, dept: m.dept || 'lead', img: m.img, href: m.href, slug: m.slug }))
  const partners = (await getNetworkAll()).brands.length // one building per live practice on the roof (Where they fit)
  return { marks: MARKS, depts: bars(depts, people), team, everyone, start: i, deptHref: `/team/${deptSlug}`, partners }
})

export const getTeamParams = async () => {
  const { depts, people } = await getTeamAll()
  return { depts: depts.map((d) => d.slug), people: [...people.map((m) => ({ dept: m.dept, person: m.slug })), ...execs(people).filter((m) => m.dept !== 'leadership').map((m) => ({ dept: 'leadership', person: m.slug }))] }
}

/** About page leadership row: department leads plus Leadership, in CMS order. */
export const getExecs = cache(async () => {
  const { people } = await getTeamAll()
  // the executive team (the CMS's Executive team box), same as the Leadership row on /team; a department lead is not an executive
  return execs(people).map((m) => ({ n: m.name, t: m.title, i: m.init, iOnly: m.img ? '' : m.init, img: m.img, href: m.href }))
})

/* ---------------- Newswire ---------------- */
import { RELEASE_TAGS } from './content/newswire'
import type { Article, Brand } from '@/payload-types'

const iso = (d?: string | null) => (d ? new Date(d).toISOString().slice(0, 10) : '')
const fmtLong = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '')
/** One-line summary: the dek without its dateline, cut at a sentence. */
const summary = (dek?: string | null) => {
  const t = (dek || '').replace(/^[^—]{0,90}—\s*/, '').trim()
  const m = t.match(/^(.{40,220}?[.!?])(\s|$)/)
  return m ? m[1] : t.slice(0, 200)
}

const getArticles = cache(async () => {
  const p = await db()
  const r = await p.find({ collection: 'articles', where: LIVE, sort: '-published', limit: 500, depth: 1 })
  return (r.docs as Article[]).map((a) => {
    const date = iso(a.published)
    const [tag, ptrN] = RELEASE_TAGS[date] || [a.category || 'Network', '']
    const brand = ((a.brands || []) as (Brand | number)[]).find((b): b is Brand => typeof b === 'object')
    const n = brand ? String(brand.ptr).padStart(3, '0') : ptrN
    return { slug: a.slug, href: `/news/${a.slug}`, date, t: a.title, tag, ptr: n, sum: summary(a.dek), img: url(a.cover as Media, 'wide') || '', raw: a }
  })
})

export const getNewswire = cache(async () => (await getArticles()).map(({ raw: _r, ...x }) => x))

/* ---------------- Network: locations, founders ---------------- */
import type { Founder, Location } from '@/payload-types'
import { NO_MEDIA, RATINGS } from './content/ratings'
import { placeFromDoc, pickReviews } from './reviews'

/** The last-name line of a big name, with any middle initial ("F.") split off so it stays up on the first line */
const surname = (words: string[]) => { const at = words.findIndex((w) => !/^[A-Z]\.$/.test(w)); return { mid: words.slice(0, Math.max(at, 0)).join('\u00a0'), last: words.slice(Math.max(at, 0)).join(' ') } }
const pad3 = (n?: number | null) => String(n ?? 0).padStart(3, '0')
const monthYear = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : '')
const ORIGIN: Record<string, string> = { 'de-novo': 'De novo', 'tuck-in': 'Joined' }

/** About's wide shot: how many partner practices to raise, and the back office floors (the six departments the About copy names, in that order). */
const BACK_OFFICE = ['operations', 'finance', 'hr', 'it', 'marketing', 'integrations']
export const getAboutNet = cache(async () => {
  const [{ brands, locations }, { depts, people }] = await Promise.all([getNetworkAll(), getTeamAll()])
  const D = BACK_OFFICE.map((k) => depts.find((d) => d.slug === k)).filter((d): d is NonNullable<typeof d> => !!d)
  const states = new Set(locations.map((l) => (l.state || '').trim()).filter(Boolean)).size
  return {
    // every team but Leadership (it sits right above on About), as the department pages' cards
    teams: bars(depts, people).filter((x) => x.slug !== 'leadership').map((x, i) => ({ k: String(i + 1).padStart(2, '0'), name: x.name, line: x.line, href: `/team/${x.slug}`, faces: x.faces })),
    count: brands.length, states, depts: D.map((d) => ({ slug: d.slug, name: d.name, line: lineOf(d), href: `/team/${d.slug}` })),
    // the corner the department pages give their team: here, the executive team and the size of the network
    foot: { faces: execs(people).map((m) => ({ img: m.img, t: m.img ? '' : m.init, name: m.name })), label: 'Meet the leadership', href: '/team/leadership',
      proof: { n: String(brands.length), l: states ? `Partner practices, in ${states} states` : 'Partner practices' } },
  }
})

export const getNetworkAll = cache(async () => {
  const p = await db()
  const [b, l, f] = await Promise.all([
    p.find({ collection: 'brands', where: LIVE, sort: 'ptr', limit: 200, depth: 1 }),
    p.find({ collection: 'locations', where: LIVE, limit: 1000, depth: 1 }),
    p.find({ collection: 'founders', where: LIVE, limit: 500, depth: 1 }),
  ])
  return { brands: b.docs as Brand[], locations: l.docs as Location[], founders: f.docs as Founder[] }
})

const brandFounders = (b: Brand) => ((b.founders || []) as (Founder | number)[]).filter((x): x is Founder => typeof x === 'object')
const founderLine = (b: Brand) => brandFounders(b).filter((f) => f.status !== 'former').map((f) => [f.name, f.credentials].filter(Boolean).join(', ')).join(' and ')

export const getLocationsDir = cache(async () => {
  const { brands, locations, founders } = await getNetworkAll()
  const B: Record<string, { name: string; founder: string; est: string; since: string; tone: string; href: string; img: string; srcSet: string }> = {}
  const cta = await getCtaImages()
  for (const b of brands) { const c = cta.find((x) => x.brand === b.slug); B[pad3(b.ptr)] = { name: b.name, founder: founderLine(b), est: b.established ? String(b.established) : '', since: monthYear(b.since), tone: b.tone || '#4D463C', href: `/brands/${b.slug}`, img: c?.src || '', srcSet: c?.srcSet || '' } }
  const rows = locations
    .map((l) => ({ l, b: typeof l.brand === 'object' ? (l.brand as Brand) : brands.find((x) => x.id === l.brand) }))
    .filter((x): x is { l: Location; b: Brand } => !!x.b && !!B[pad3(x.b.ptr)])
    .sort((a, z) => (a.b.ptr ?? 0) - (z.b.ptr ?? 0) || byOrder(a.l, z.l))
  const live = rows.map(({ l }) => placeFromDoc(l.google))
  const L = rows.map(({ l, b }, i) => {
    const n = pad3(b.ptr), key = `${b.ptr}|${l.city}`, g = live[i], [rating, reviews] = g && g.count ? [Math.round(g.rating * 10) / 10, g.count] : RATINGS[key] || [0, 0]
    const a1 = l.address1 || '', a2 = l.address2 || `${l.city}, ${l.state} ${l.zip || ''}`.trim()
    return {
      i, n, brand: l.name || B[n].name, founder: B[n].founder, tone: B[n].tone, city: l.city, st: l.state, lat: l.lat, lng: l.lng, est: B[n].est, since: B[n].since,
      a1, a2, rating, reviews, noMedia: NO_MEDIA.has(key), origin: ORIGIN[l.origin || ''] || '',
      ang: (i * 0.37) % 1 - 0.5, hmax: 14 + (i * 7) % 20, seed: 7 + i * 13, streets: [a1.replace(/^[0-9-]+\s+/, '').replace(/,.*$/, '')].filter(Boolean),
      href: `/locations/${l.slug}`, brandHref: B[n].href, img: NO_MEDIA.has(key) ? '' : url(l.photo as Media, 'card') || '',
    }
  })
  // Founder cards carry their own city: a brand founder's original location (not a tuck-in's), a tuck-in founder's
  // own location (Dr. Lynn Nieman, Refined at Blossom in Winchester; Sarah Safa stays Leesburg)
  const tks = (await (await db()).find({ collection: 'tuck-ins', where: LIVE, limit: 100, depth: 0 })).docs as unknown as { founders?: (number | { id: number })[]; location?: number | { id: number } | null }[]
  const idOf = (x: unknown) => (x && typeof x === 'object' ? (x as { id: number }).id : (x as number))
  const brandOf = (l: Location) => (typeof l.brand === 'object' ? l.brand?.id : l.brand)
  const F = founders
    .filter((f) => f.status !== 'former')
    .map((f) => {
      const tk = tks.find((t) => (t.founders || []).some((x) => idOf(x) === f.id))
      const tkLoc = tk ? locations.find((l) => l.id === idOf(tk.location)) : undefined
      const b = brands.find((x) => brandFounders(x).some((y) => y.id === f.id)) || (tkLoc ? brands.find((x) => x.id === brandOf(tkLoc)) : undefined)
      if (!b) return null
      const home = tkLoc || locations.filter((l) => brandOf(l) === b.id && l.origin !== 'tuck-in').sort(byOrder)[0]
      return [f.name, f.credentials || (f.kind === 'business' ? 'Founder' : ''), pad3(b.ptr), url(f.headshot as Media, 'card') || '', `/founders/${f.slug}`, home?.city || '']
    })
    .filter((x): x is string[] => !!x && L.some((l) => l.n === x[2]))
    .sort((a, z) => z[2].localeCompare(a[2]))
  // treatment filter: each location's treatment slugs, and the options that match at least one location
  const tx = await getTreatments(), bid = (l: Location) => (typeof l.brand === 'object' ? l.brand?.id : l.brand) as number
  const T: { v: string; t: string }[] = []
  const LT = L.map((x, i) => {
    const l = rows[i].l, sibs = locations.filter((y) => bid(y) === bid(l))
    const names = new Set(treatmentsFor(tx, bid(l), sibs, l.id).flatMap((g) => g.items.map((t) => t.name)))
    return { ...x, tx: tx.filter((t) => names.has(t.name)).map((t) => t.slug) }
  })
  const ci = (c: string) => TREATMENT_CATEGORIES.indexOf(c)
  for (const t of [...tx].sort((a, z) => ci(a.category) - ci(z.category) || (a.order ?? 0) - (z.order ?? 0))) if (LT.some((l) => l.tx.includes(t.slug))) T.push({ v: t.slug, t: t.name })
  return { B, L: LT, F, T }
})

/** Locations within a brand: the CMS order (opening order), then city. */
const byOrder = (a: Location, z: Location) => (a.order ?? 99) - (z.order ?? 99) || a.city.localeCompare(z.city)
const firstLoc = (b: Brand, locations: Location[]) => locations.filter((l) => (typeof l.brand === 'object' ? l.brand?.id : l.brand) === b.id)

/** Studio portraits on the hero tone (Dec 12): shown whole, standing on the hero's floor, never cropped at the head. */
const STUDIO_HEROES = new Set(['amanda-holden-md', 'sarah-safa', 'waseem-garbia', 'edwin-f-williams', 'lynn-nieman', 'reginald-rice-md-facs', 'brandice-harrison', 'alexa-nicholls-costa', 'anne-therese-stubbs', 'michelle-paty'])

/** The studio layout only suits an upright portrait; a wide photo keeps the full-bleed hero. */
const tall = (x: unknown) => { const m = x as Media | null; return !!m && typeof m === 'object' && (m.height || 0) > (m.width || 0) }

/** Founder hero: the portrait, unless it's a small Webflow-era crop and the headshot is the real photo (larger wins). */
const heroOf = (fd: Founder) => {
  const ws = [fd.portrait, fd.headshot].filter((m): m is Media => !!m && typeof m === 'object')
  const best = ws.find((m) => (m.width || 0) >= 1000) || ws.sort((a, z) => (z.width || 0) - (a.width || 0))[0]
  return best ? posterUrl(best) || url(best, 'full') || '' : ''
}

export const getFounder = cache(async (slug: string) => {
  const { brands, locations, founders } = await getNetworkAll()
  const fd = founders.find((f) => f.slug === slug)
  if (!fd) return null
  let b = brands.find((x) => brandFounders(x).some((y) => y.id === fd.id))
  // a tuck-in founder (Dr. Lynn Nieman, Blossom Medical): her page hangs on the brand her practice joined, scoped to her location
  const tk = b ? undefined : (await (await db()).find({ collection: 'tuck-ins', where: { and: [LIVE, { founders: { in: [fd.id] } }] }, limit: 1, depth: 0 })).docs[0]
  if (!b && tk) b = brands.find((x) => x.id === (typeof tk.brand === 'object' ? tk.brand?.id : tk.brand))
  if (!b) return null
  const n = pad3(b.ptr)
  const tkLoc = tk && tk.kind === 'location' ? (typeof tk.location === 'object' ? tk.location?.id : tk.location) : null
  const locs = firstLoc(b, locations).filter((l) => !tkLoc || l.id === tkLoc).sort(byOrder)
  const cta = (await getCtaImages()).find((x) => x.brand === b.slug)
  const [first, ...rest] = fd.name.split(' ')
  const cities = [...new Set(locs.map((l) => l.city))]
  const sinceYear = b.since ? new Date(b.since).getUTCFullYear() : null
  // a founder's own Alpha milestone ("Partners with Alpha", "Co-founds Alpha…") takes the gold Alpha dot
  const path = (fd.milestones || []).filter((m) => m.line).sort((a, z) => (a.year || 0) - (z.year || 0)).map((m) => ({ y: m.year ? String(m.year) : '', t: m.line || '', d: '', ...(/\balpha\b/i.test(m.line || '') && /\b(partners with|joins|co-founds|partner \d)/i.test(m.line || '') ? { alpha: true } : {}) }))
  const tkName = tk ? locs[0]?.name || b.name : ''
  const tkYear = tk?.closed ? new Date(tk.closed).getUTCFullYear() : null
  if (tk) { if (tkYear && !path.some((m) => /alpha|refined/i.test(m.t))) path.push({ y: String(tkYear), t: tkName, d: `${tk.formerName} joins ${b.name} and Alpha.`, alpha: true } as never) }
  else if (sinceYear && !path.some((m) => /alpha/i.test(m.t))) path.push({ y: String(sinceYear), t: `Partner ${n}`, d: 'Joins Alpha Aesthetics Partners.', alpha: true } as never)
  // More founders: brand founders at their original location; tuck-in founders (Dr. Lynn Nieman) at their own
  const tks = (await (await db()).find({ collection: 'tuck-ins', where: LIVE, limit: 100, depth: 0 })).docs as unknown as { founders?: (number | { id: number })[]; location?: number | { id: number } | null; brand?: number | { id: number } | null }[]
  const idOf = (x: unknown) => (x && typeof x === 'object' ? (x as { id: number }).id : (x as number))
  const others = founders.filter((x) => x.id !== fd.id && x.status !== 'former').map((x) => {
    const xt = tks.find((t) => (t.founders || []).some((y) => idOf(y) === x.id))
    const xtl = xt ? locations.find((l) => l.id === idOf(xt.location)) : undefined
    const xb = brands.find((y) => brandFounders(y).some((z) => z.id === x.id)) || (xt ? brands.find((y) => y.id === idOf(xt.brand)) : undefined)
    const xl = xtl || (xb ? firstLoc(xb, locations).filter((l) => l.origin !== 'tuck-in').sort(byOrder)[0] || firstLoc(xb, locations)[0] : null)
    return xb ? { name: x.name, cred: x.credentials || '', brand: xtl?.name || xb.name, city: xl?.city || '', img: url(x.headshot as Media, 'card') || '', href: `/founders/${x.slug}` } : null
  }).filter(Boolean)
  // hero arrows: every live founder in partner order (a tuck-in founder right after their brand's), wrapping around
  const seq = founders.filter((x) => x.status !== 'former').map((x) => {
    const xt = tks.find((t) => (t.founders || []).some((y) => idOf(y) === x.id))
    const xb = brands.find((y) => brandFounders(y).some((z) => z.id === x.id)) || (xt ? brands.find((y) => y.id === idOf(xt.brand)) : undefined)
    return xb ? { name: x.name, href: `/founders/${x.slug}`, k: (xb.ptr ?? 0) * 10 + (xt ? 1 : 0), head: opt(url(x.headshot as Media, 'card'), 96), init: x.name.replace(/^Dr\.\s+/, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('') } : null
  }).filter((x): x is { name: string; href: string; k: number; head: string; init: string } => !!x).sort((a, z) => a.k - z.k || a.name.localeCompare(z.name))
  const at = seq.findIndex((x) => x.href === `/founders/${fd.slug}`)
  const nav = at >= 0 && seq.length > 1 ? { prev: seq[(at - 1 + seq.length) % seq.length], next: seq[(at + 1) % seq.length] } : null
  // SSO-style roster bar: every live founder, current one ringed
  const roster = seq.map((x, i) => ({ name: x.name, href: x.href, head: x.head, init: x.init, i, on: i === at }))
  return {
    nav, roster, at,
    b: { n, ptr: `PTR ${n}`, name: tk ? tkName : b.name, short: b.short || b.name, since: monthYear(tk?.closed || b.since), est: b.established ? String(b.established) : '', book: fd.status === 'former' ? '' : b.website || locs.find((l) => l.bookingUrl)?.bookingUrl || '',
      states: [...new Set(locs.map((l) => l.state))], href: `/brands/${b.slug}`, cta: cta?.src || '', ctaSet: cta?.srcSet || '',
      locations: locs.map((l) => { const img = NO_MEDIA.has(`${b.ptr}|${l.city}`) ? '' : url(l.photo as Media, 'card') || ''; return { city: l.city, st: l.state, label: l.name || `${l.city}, ${l.state}`, img, noImg: !img, a1: l.address1 || '', tone: 'linear-gradient(160deg,#8C7F6B,#4D463C)', href: `/locations/${l.slug}` } }) },
    f: { name: fd.name, first: first.replace(/^Dr\.$/, rest[0] || first), ...surname(first === 'Dr.' ? rest.slice(1) : rest), cred: fd.credentials || '',
      role: tk ? [`Founder of ${tk.formerName}`, (locs[0] as unknown as { lead?: { title?: string } } | undefined)?.lead?.title].filter(Boolean).join('. ') : fd.kind === 'business' && brandFounders(b).length > 1 ? 'Co-founder' : 'Founder',
      portrait: heroOf(fd), studio: STUDIO_HEROES.has(fd.slug || '') && tall(fd.portrait), markets: cities.length > 2 ? `${cities.length} locations` : cities.join(' & '),
      board: CAB_ROLE[fd.slug || ''] ? (CAB_ROLE[fd.slug || ''] === 'Board chair' ? 'Chair, Clinical Advisory Board' : 'Clinical Advisory Board') : '',
      headline: fd.headline || '', bioHtml: html(fd.bio) },
    path, rules: (fd.traits || []).filter((t) => t.label).map((t) => ({ t: t.label || '', d: t.line || '' })),
    // In action: the founder at work, one height, width from each photo (the brand page's Experience strip)
    action: (fd.action || []).map((x) => { const me = typeof x.image === 'object' ? x.image : null; return { src: url(me, 'wide') || '', w: Number(me?.width) || 4, h: Number(me?.height) || 3, caption: x.caption || '' } }).filter((x) => x.src),
    // On the record: the founder's own credentials, stages and press. Joining Alpha is never a row here, the path carries it
    record: (fd.record || []).map((r) => ({ y: r.year || '', k: r.kind || '', t: r.title, o: r.org || '', lg: recordLogo(r.org || '', r.title), cv: recordCover(r.org || '', r.title, r.kind || ''), bk: isBook(r.title), mn: monogram(r.org || '', r.title), u: /^https?:\/\//.test(r.url || '') ? r.url : '' })),
    quotes: (fd.quotes || []).map((q) => ({ text: q.text, source: q.source })), peers: others,
  }
})
export const getFounderSlugs = async () => (await getNetworkAll()).founders.map((f) => f.slug)

import { posterUrl, video, getTreatments, treatmentsFor } from './data'
import { TREATMENT_CATEGORIES } from '@/collections/treatments'

export const getLocation = cache(async (slug: string) => {
  const { brands, locations, founders } = await getNetworkAll()
  const cur = locations.find((l) => l.slug === slug)
  if (!cur) return null
  const b = typeof cur.brand === 'object' ? (cur.brand as Brand) : brands.find((x) => x.id === cur.brand)
  if (!b || !brands.some((x) => x.id === b.id)) return null
  const full = brands.find((x) => x.id === b.id) as Brand
  const locs = firstLoc(full, locations).sort((a, z) => (a.id === cur.id ? -1 : z.id === cur.id ? 1 : byOrder(a, z)))
  const f = brandFounders(full).filter((x) => x.status !== 'former').map((x) => founders.find((y) => y.id === x.id) || x)
  const tones = ['linear-gradient(160deg,#8C7F6B,#4D463C)', 'linear-gradient(160deg,#6F7276,#393B3E)', 'linear-gradient(160deg,#7A6E62,#3E3832)']
  const est = full.established ? String(full.established) : ''
  const rv = pickReviews(placeFromDoc(cur.google))
  const tk = cur.origin === 'tuck-in' ? (await (await db()).find({ collection: 'tuck-ins', where: { and: [LIVE, { location: { equals: cur.id } }] }, limit: 1, depth: 1 })).docs[0] : undefined
  const ch = tk?.chapter?.headline ? tk.chapter : null
  // the network query is depth 1, so hero videos arrive without their variants (AV1, phone renditions); load just those
  const vidId = (x: unknown) => (x && typeof x === 'object' ? (x as Media).id : (x as number | null | undefined))
  const vidIds = locs.map((l) => vidId(l.heroVideo)).filter((x): x is number => typeof x === 'number')
  const vids = vidIds.length ? (await (await db()).find({ collection: 'media', where: { id: { in: vidIds } }, depth: 1, limit: vidIds.length, pagination: false })).docs : []
  const heroOf = (l: { heroVideo?: unknown }) => vids.find((m) => m.id === vidId(l.heroVideo)) || l.heroVideo
  const ini = (n: string) => n.replace(/^Dr\.\s+/, '').replace(/,.*$/, '').split(/\s+/).map((w) => w[0]).join('').slice(0, 2)
  const joined = ch ? {
    eyebrow: `Joined ${full.name}` + (tk?.closed ? ` / ${new Date(tk.closed).getUTCFullYear()}` : ''), yr: tk?.closed ? String(new Date(tk.closed).getUTCFullYear()) : '',
    h: ch.headline || '', intro: ch.intro || '',
    pair: (ch.pair || []).map((x) => ({ name: x.name, line: x.line || '', img: url(x.photo as Media, 'card') || '', init: ini(x.name), q: x.quote || '', s: x.source || '' })),
    kept: (ch.kept || []).map((x) => ({ k: x.label, t: x.title, line: x.line || '', q: x.quote || '', s: x.source || '' })),
    films: (ch.films || []).map((x) => ({ t: x.title, line: x.line || '', q: x.quote || '', src: video(x.video).src, small: video(x.video).small, poster: x.poster ? posterUrl(x.poster) : '' })).filter((x) => x.src),
  } : null
  return {
    li: 0, treatments: treatmentsFor(await getTreatments(), full.id, locs, cur.id), joined, former: cur.origin === 'tuck-in' ? cur.formerName || '' : '',
    b: {
      n: pad3(full.ptr), ptr: `PTR ${pad3(full.ptr)}`, book: full.website || cur.bookingUrl || '', name: full.name, short: full.short || full.name, since: monthYear(full.since), est,
      founder: f.map((x) => x.name).join(' and '), cred: f.length === 1 ? f[0].credentials || '' : '', founderImg: f[0] ? url(f[0].headshot as Media, 'card') || '' : '',
      founderHref: f[0] ? `/founders/${f[0].slug}` : '', services: (full.services || []) as string[], href: `/brands/${full.slug}`,
      founders: f.map((x) => ({ name: x.name, role: f.length > 1 ? 'Co-founder' : 'Founder', cred: x.credentials || '', img: url(x.headshot as Media, 'card') || '', href: `/founders/${x.slug}` })),
      states: [...new Set(locs.map((l) => l.state))],
      locations: locs.map((l, i) => {
        const key = `${full.ptr}|${l.city}`, noMedia = NO_MEDIA.has(key), v = noMedia ? { src: '', av1: '', av1Small: '', hevc: '', hevcSmall: '', small: '' } : video(heroOf(l))
        const a1 = l.address1 || '', a2 = l.address2 || `${l.city}, ${l.state} ${l.zip || ''}`.trim()
        const lead = l.lead?.name ? { name: l.lead.name, role: l.lead.title || `Lead provider, ${l.city}`, cred: l.lead.credentials || '', img: url(l.lead.photo as Media, 'card') || '',
          href: typeof l.lead.profile === 'object' && l.lead.profile ? `/founders/${l.lead.profile.slug}` : '#' } : null
        return {
          city: l.city, st: l.state, href: `/locations/${l.slug}`, name: l.name || '', label: l.name || `${full.short || full.name} ${l.city}`,
          img: noMedia ? '' : url(l.photo as Media, 'wide') || '', heroVideo: v.src, heroAv1: v.av1, heroAv1Small: v.av1Small, heroHevc: v.hevc, heroHevcSmall: v.hevcSmall, heroSmall: v.small, heroPoster: v.src ? posterUrl(l.heroPoster) : '',
          est, facts: '', providers: 0, mix: (l.roleMix || []).map((r) => [r.role, r.count]), lead, storyHtml: html(l.story),
          hours: (l.hours || []).map((h) => [h.days, h.time]), phone: l.phone || '', arrive: l.arrivalNote || '',
          gal: noMedia ? [] : (l.gallery || []).map((g) => ({ src: url(g.image as Media, 'wide') || '', kind: g.kind, caption: g.caption || '', alt: (g.image as Media | null)?.alt || '' })).filter((g) => g.src),
          rv: l.id === cur.id ? rv : null,
          ms: (l.milestones || []).map((m) => [m.when, m.line]), quote: l.quote?.text ? { t: l.quote.text, s: l.quote.source || '' } : { t: '', s: '' },
          a1, a2, lng: l.lng, lat: l.lat, ang: ((l.mapBearing || 0) * Math.PI) / 180, hmax: 16 + ((i * 7) % 20), seed: 11 + i * 18, tone: tones[i % 3],
          streets: [a1.replace(/^[0-9-]+\s+/, '').replace(/,.*$/, '')].filter(Boolean),
        }
      }),
    },
  }
})
export const getLocationSlugs = async () => (await getNetworkAll()).locations.map((l) => l.slug)

/* ---------------- Home ---------------- */
import type { Episode, Show } from '@/payload-types'
import { getNetwork, toEp } from './data'

/** Market names and roster stills from the Home board, by partner number. */
const AREA: Record<string, string> = { '001': 'Sacramento', '002': 'North County San Diego', '003': 'Northern Virginia', '005': 'Marin County', '006': 'Capital Region', '007': 'Ohio and Southwest Florida', '008': 'North Shore', '009': 'Fairfax', '010': 'Charlotte area', '011': 'Southern New Hampshire', '012': 'Albuquerque', '013': 'Delaware', '014': 'Lexington', '015': 'Boston and Nantucket', '016': 'Denver and Encinitas' }
const STILL: Record<string, string> = { '011': '/img/p-inbloom.webp', '012': '/img/p-flawless.webp', '013': '/img/p-mint.webp', '014': '/img/p-prive.webp', '015': '/img/p-lexrx.webp', '016': '/img/p-preva.webp' }

export const getShows = cache(async () => {
  const p = await db()
  const r = await p.find({ collection: 'shows', where: LIVE, sort: 'order', limit: 50, depth: 1 })
  return (r.docs as Show[]).map((s) => ({ name: s.name, slug: s.slug, href: `/podcasts/${s.slug}`, bg: s.bg || '#1D1B1A', fg: s.fg || '#fff', art: url(s.artwork as Media, 'card') || '', raw: s }))
})

/** Home reel: Alpha 2025 film, desktop 16:9 (from the 4K master) and mobile 9:16 cut. AV1 first, H.264 fallback. Files in Blob under home/. */
const HOME_REEL = {
  // Dec 28 2026: the Cotofana launch film. Desktop is the 16:9 cut, phones get the captioned 9:16 cut. Both crop from the bottom, never their heads.
  // The 2025 film, to restore: https://l61f00rkpzjhtyjz.public.blob.vercel-storage.com/home/alpha-2025-(d|m)-av1.mp4, -h264.mp4, -poster.jpg
  d: { av1: '/home/cotofana-launch-d-av1.mp4', h264: '/home/cotofana-launch-d-h264.mp4', poster: '/home/cotofana-launch-d-poster.jpg', label: 'John Wheeler introduces Dr. Sebastian Cotofana, Chief Medical Officer', pos: '50% 0%' },
  m: { av1: '/home/cotofana-launch-m2-av1.mp4', h264: '/home/cotofana-launch-m2-h264.mp4', poster: '/home/cotofana-launch-m2-poster.jpg', label: 'John Wheeler introduces Dr. Sebastian Cotofana, Chief Medical Officer', pos: '50% 0%' }, // v2, Dec 29: ends on the Alpha lockup
}

/** "Thinking about partnership? Start here": hand-picked, in this order (episode slugs). A missing or unpublished one is skipped. */
const HOME_EPISODES = [
  '052-john-wheeler-unlocking-generational-wealth-the-art-of-selling-your-11bd66', // GF 052, John Wheeler: selling your med spa
  '011-mike-pisani-this-moment-in-aesthetics-a-level-of-euphoria-unlike-a-67e638', // GF 011, Mike Pisani
  'everything-you-need-to-know-about-private-equity-winning-big-and-why-m-a9294a', // WCE 58, Ed Williams on private equity
  '044-brian-colao-choosing-the-right-partner-entering-the-next-era-of-ae-717f18', // GF 044, Brian Colao: choosing the right partner
]

/** Photos that land on the homepage map: real ones only, from the training Labs and the practices. at/from = node index in _home/engine.ts NODES. A missing file is skipped. */
const NET_PHOTOS: { f: string; at: number; from?: number[]; big?: boolean; type?: string; line?: string; label?: string; pos?: string }[] = [
  { f: 'placed-rne-lab-salem-lexrx-lips', at: 13, from: [15], big: true, type: 'Lab in Salem', line: 'LexRx teaching lip filler at RN Esthetics.' },
  { f: 'placed-lcm-lab-corte-madera-ec-team', at: 1, from: [0], big: true, type: 'Lab in Corte Madera', line: 'Esthetics Center with Laser Center of Marin.', pos: '50% 48%' },
  { f: 'placed-rne-lab-salem-atam-skincare-selfie', at: 13, from: [7], big: true, type: 'Lab in Salem', line: 'Kim of Anne Therese, at RN Esthetics.', pos: '50% 45%' },
  { f: 'placed-mn-lab-middletown-refined-demo', at: 11, from: [9], big: true, type: 'Lab in Middletown', line: 'Sarah Safa demonstrating at Mint + Needle.', pos: '50% 52%' },
  { f: 'placed-dontage-lab-fairfax-ami-team', at: 10, big: true, type: 'Lab in Fairfax', line: 'The Lab team at Dontage.', pos: '50% 42%' },
  { f: 'placed-preva-lab-encinitas-ma-group', at: 3, big: true, type: 'Lab in Encinitas', line: 'The whole group at Preva.', pos: '50% 62%' },
  { f: 'placed-rne-lab-salem-lexrx-visia', at: 13, label: 'Skin analysis · Salem' },
  { f: 'placed-lcm-lab-corte-madera-ec-selfie', at: 1, label: 'Lab selfie · Corte Madera', pos: '50% 45%' },
  { f: 'placed-rne-lab-salem-atam-skincare-pair', at: 13, label: 'Skincare Lab · Salem', pos: '50% 20%' },
  { f: 'placed-mn-lab-middletown-refined-team', at: 11, label: 'Lab day · Middletown', pos: '50% 62%' },
  { f: 'placed-preva-lab-encinitas-ma-talk', at: 3, label: 'Between sessions · Encinitas', pos: '50% 35%' },
  { f: 'placed-preva-practice-team', at: 3, label: 'The team · Encinitas' },
  { f: 'placed-lexrx-practice-team', at: 15, label: 'Front bar · Boston' },
  { f: 'placed-cami-why-launch-hug', at: 8, label: 'Launch party · CAMI', pos: '50% 62%' },
  { f: 'placed-mn-inside-training', at: 11, label: 'Team training · Middletown', pos: '60% 50%' },
  { f: 'placed-atam-practice-front-desk', at: 7, label: 'Front desk · Lewis Center' },
  { f: 'placed-ra-why-partnercon', at: 9, label: 'Refined at PartnerCon', pos: '50% 22%' },
]

/** Clinical Advisory Board seats, by founder slug: the homepage list and the subline in each founder's hero read from here. */
const CAB_ROLE: Record<string, string> = { 'edwin-f-williams': 'Board chair', 'amanda-holden-md': 'Board member', 'sarah-safa': 'Board member' }

export const getHome = cache(async () => {
  const [{ brands, locations, founders }, net, depAll, shows, training] = await Promise.all([getNetworkAll(), getNetwork(), getTeamAll(), getShows(), getTraining().catch(() => null)])
  const P = brands.map((b) => {
    const n = pad3(b.ptr), ls = firstLoc(b, locations)
    const flag = ls.slice().sort((a, z) => a.id - z.id)[0]
    const f = brandFounders(b).filter((x) => x.status !== 'former').map((x) => founders.find((y) => y.id === x.id) || x)
    return {
      n, name: b.short && b.short.length > 14 ? b.name : b.name, city: flag ? `${flag.city}, ${flag.state}` : '', locs: ls.length, area: AREA[n] || '',
      founder: f[0] ? [f[0].name, f[0].credentials].filter(Boolean).join(', ') : '', role: f[0]?.kind === 'business' && f.length > 1 ? 'Co-founder' : 'Founder',
      tone: b.tone || '#4D463C', img: STILL[n] || posterUrl(b.heroPoster) || url(b.practice?.image as Media, 'wide') || '', head: f[0] ? url(f[0].headshot as Media, 'card') || '' : '',
      href: `/brands/${b.slug}`, founderHref: f[0] ? `/founders/${f[0].slug}` : '', yr: b.since ? String(new Date(b.since).getUTCFullYear()) : '', since: monthYear(b.since).replace(/^(\w{3})\w*/, '$1'),
      poster: posterUrl(b.heroPoster) || '',
      film: video(b.film?.video), filmPoster: posterUrl(b.film?.poster) || posterUrl(b.heroPoster) || '',
      cover: posterUrl(b.film?.poster) || '', story: (b.short || b.name).replace(/^the\s+/i, ''),
    }
  })
  // "The team behind our partners": the C-suite, in this order. Photos and titles come from the CMS (by name: Karin's slug is karen-durham)
  const lead = [/^John Wheeler/, /^Jeff Peel/, /^Henry Neely/, /^Karin .*Durham/, /^Andrew Goldfein/].map((n) => depAll.people.find((x) => n.test(x.name))).filter((x) => !!x)
    .map((x) => ({ name: x.name, title: x.title, href: x.href, init: x.init, img: url(x.raw.headshot as Media, 'wide') || x.img }))
  // founders quoted or shown on the page, by slug
  const face = (slug: string, size: 'card' | 'wide' = 'card') => { const f = founders.find((x) => x.slug === slug); return (f && (url(f.headshot as Media, size) || url(f.portrait as Media, size))) || '' }
  const cab = [
    { name: 'Dr. Edwin Williams', line: 'Facial plastic surgeon. Has run a surgical fellowship for more than 25 years.', slug: 'edwin-f-williams' },
    { name: 'Dr. Amanda Holden', line: 'Co-founded the HTB Aesthetics Academy to train injectors.', slug: 'amanda-holden-md' },
    { name: 'Sarah Safa, PA-C', line: 'Has trained more than 10,000 aesthetic providers.', slug: 'sarah-safa' },
  ].map((x) => ({ ...x, role: CAB_ROLE[x.slug], href: `/founders/${x.slug}`, img: face(x.slug, 'wide') }))
  const slugOf = (name: RegExp) => founders.find((x) => name.test(x.name))?.slug || ''
  // the page's two set pieces, from the live library: Sebastian's profile hero, and the Middletown Lab photo from the training log
  const cmo = depAll.people.find((x) => x.slug === 'sebastian-cotofana' || x.name === 'Sebastian Cotofana')
  const said = { paty: face(slugOf(/^Michelle Pat/)), stubbs: face(slugOf(/Stubbs/)), williams: face('edwin-f-williams', 'wide') }
  const p = await db()
  const lab = (await p.find({ collection: 'media', where: { filename: { contains: 'lab-middletown-refined-demo' } }, limit: 1, depth: 0 })).docs[0]
  const pics = { cmo: (cmo && (url(cmo.raw.portrait as Media, 'wide') || cmo.img)) || '', lab: url(lab as Media, 'wide') || '' }
  const nm = (await p.find({ collection: 'media', where: { or: NET_PHOTOS.map((x) => ({ filename: { contains: x.f } })) }, limit: 60, depth: 0 })).docs as Media[]
  const netPics = NET_PHOTOS.map(({ f, ...x }) => ({ ...x, img: opt(url(nm.find((m) => (m.filename || '').startsWith(f)), 'card') || '', 384) })).filter((x) => x.img)
  const [er, SPK, SHW] = await Promise.all([p.find({ collection: 'episodes', where: { and: [LIVE, { slug: { in: HOME_EPISODES } }] }, limit: HOME_EPISODES.length, depth: 1 }), getSpeakers(), getShows()])
  const picked = HOME_EPISODES.map((sl) => (er.docs as Episode[]).find((e) => e.slug === sl)).filter(Boolean) as Episode[]
  const eps = picked.map((e) => {
    const sh = typeof e.show === 'object' ? (e.show as Show) : null
    if (!sh) return null
    const r = epRow(e, sh, SPK), art = r.art || SHW.find((x) => x.slug === sh.slug)?.art || ''
    return { ...r, art, ep: { ...r.ep, art } }
  }).filter(Boolean)
  return {
    reel: HOME_REEL,
    net: { brands: String(net.brands), locations: String(net.locations), states: String(net.states) },
    P, lead, cab, said, pics, netPics, eps, shows: shows.map((s) => showCard(s, 0)),
    // live from the training log, same figures as /training
    train: training ? { labs: String(training.labsN), aim: String(training.aimN), loop: training.members.injector ? String(training.members.injector) : '' } : null,
    // podcast stats beside Shows (Jeff's review note #1): live episodes and hours of conversation, from the episode durations
    pods: await getEpisodes().then((all) => ({ shows: new Set(all.map((e) => (e.show as Show).slug)).size /* only shows with episodes out */, eps: all.length.toLocaleString('en-US'), hours: Math.round(all.reduce((t, e) => t + (e.duration || 0), 0) / 3600).toLocaleString('en-US') })).catch(() => null),
  }
})

/* ---------------- Podcasts ---------------- */
const firstSentence = (t?: string | null) => {
  const x = (t || '').replace(/\s+/g, ' ').trim()
  for (const m of x.matchAll(/[.!?](?=\s+[A-Z"“]|$)/g)) {
    const i = m.index ?? 0
    if (i < 30 || /\b(Dr|Mr|Mrs|Ms|St|Jr|vs)$/.test(x.slice(0, i))) continue
    return x.slice(0, i + 1)
  }
  return x.length > 220 ? x.slice(0, 200).replace(/\s\S*$/, '') + '…' : x
}
const cleanSched = (x?: string | null) => (x ? x.replace(/^new every/i, 'New every').replace(/\b(monday|tuesday|wednesday|thursday|friday|week)\b/gi, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()) : '')
const lenOf = (d?: number | null) => (d ? `${Math.round(d / 60)} min` : '')

/* ---------------- Podcast people ---------------- */
import type { Speaker } from '@/payload-types'
type PersonCard = { id: number; name: string; init: string; role: string; bio: string; img: string; href: string }
const bioShort = (t?: string | null) => { // first sentence or two, never cut mid-thought without an ellipsis
  const x = (t || '').replace(/\s+/g, ' ').trim(); if (x.length <= 260) return x
  const y = x.replace(/\b(Mrs|Mr|Ms|Dr|St|Jr|Sr|Inc|Co|U\.S)\./g, '$1\u2024') // keep titles like Mrs. from ending a sentence
  let out = ''; for (const sen of y.match(/[^.!?]+[.!?]+(\s|$)/g) || []) { if (out && (out + sen).length > 260) break; out += sen }
  out = out.replace(/\u2024/g, '.').trim(); if (out && out.length <= 320) return out
  return x.slice(0, 240).replace(/\s+\S*$/, '') + '…' }
export const getSpeakers = cache(async () => {
  const p = await db()
  const r = await p.find({ collection: 'speakers', limit: 5000, depth: 2, pagination: false })
  const m = new Map<number, PersonCard>()
  for (const sp of r.docs as Speaker[]) {
    const t = sp.teamMember && typeof sp.teamMember === 'object' ? sp.teamMember : null
    const dept = t && typeof t.department === 'object' ? t.department : null
    const f = sp.founder && typeof sp.founder === 'object' ? sp.founder : null
    m.set(sp.id, { id: sp.id, name: sp.name, init: initialsOf(sp.name), role: sp.role || t?.title || '', bio: bioShort(sp.bio),
      // a speaker on the Alpha team wears their team headshot (a partner founder, their founder headshot), so a new studio photo updates both at once
      img: url(t?.headshot as Media, 'card') || url(f?.headshot as Media, 'card') || url(sp.headshot as Media, 'card') || '',
      href: t && t.live && dept ? `/team/${dept.slug}/${t.slug}` : f?.slug ? `/founders/${f.slug}` : '' })
  }
  return m
})
const ids = (xs?: unknown[] | null) => (xs || []).map((x) => (x && typeof x === 'object' ? (x as { id: number }).id : (x as number)))
const peopleOf = (S: Map<number, PersonCard>, xs?: unknown[] | null) => ids(xs).map((i) => S.get(i)).filter((x): x is PersonCard => !!x)
const withLabel = (list: PersonCard[], hostIds: number[]) => list.map((x) => ({ ...x, label: hostIds.includes(x.id) ? 'Host' : 'Guest', iOnly: x.img ? '' : x.init, hasHref: !!x.href }))
  .sort((a, b) => Number(b.label === 'Host') - Number(a.label === 'Host'))
const hostLine = (S: Map<number, PersonCard>, sh: Show) => { const h = peopleOf(S, sh.hosts).map((x) => x.name.replace(/,.*$/, '')); return h.length ? 'With ' + (h.length > 2 ? h.slice(0, -1).join(', ') + ' + ' + h[h.length - 1] : h.join(' + ')) : '' }

export const getEpisodes = cache(async () => {
  const p = await db()
  const r = await p.find({ collection: 'episodes', where: { and: [LIVE, { number: { not_equals: 0 } }] }, sort: '-published', limit: 5000, depth: 1 })
  return (r.docs as Episode[]).filter((e) => typeof e.show === 'object' && e.show)
})

/** Show logos (white SVG, used as a mask so they take each surface's color) and hero photography.
 *  Files live in /public/podcasts. Static until Shows gets logo + hero upload fields in the CMS. */
/* light: a pale studio photo. Cards drop the dark scrim and take the logo in the show color; name the file *-light.jpg (tune.css keys off it). */
const SHOW_MEDIA: Record<string, { logo?: string; ar?: number; hero?: string; heroSide?: 'right'; light?: boolean; ink?: string }> = {
  'the-great-friends-podcast': { logo: '/podcasts/the-great-friends-podcast-logo.svg', ar: 1460.06 / 1470.4, hero: '/podcasts/the-great-friends-podcast-hero.jpg', ink: '#F5EDDE' },
  'dear-tiffany': { logo: '/podcasts/dear-tiffany-logo.svg', ar: 252.38 / 196.71, hero: '/podcasts/dear-tiffany-hero.jpg' },
  'holding-time-back': { logo: '/podcasts/holding-time-back-logo.svg', ar: 728.02 / 211.03, hero: '/podcasts/holding-time-back-hero.jpg' },
  'the-beauty-filter': { logo: '/podcasts/the-beauty-filter-logo.svg', ar: 480.75 / 91.36, hero: '/podcasts/the-beauty-filter-hero.jpg', heroSide: 'right' },
  'operation-med-spa': { logo: '/podcasts/operation-med-spa-logo.svg', ar: 1051.91 / 437.82, hero: '/podcasts/operation-med-spa-hero.jpg', heroSide: 'right', ink: '#F3EEDD' },
  'med-spa-marketing-group-chat': { logo: '/podcasts/med-spa-marketing-group-chat-logo.svg', ar: 702.75 / 469.9 },
  'white-coat-entrepreneur': { logo: '/podcasts/white-coat-entrepreneur-logo.svg', ar: 957.56 / 562.74, hero: '/podcasts/white-coat-entrepreneur-hero-light.jpg', heroSide: 'right', light: true },
}

const AUD: Record<string, string> = { owners: 'Practice owners', directors: 'Directors', providers: 'Providers', 'front-desk': 'Front desk', marketers: 'Marketers', patients: 'Patients' }
const TOPIC_ORDER = ['Leadership', 'Clinical', 'Cosmetic surgery', 'Culture', 'Financials', 'Growth', 'KPIs', 'Marketing', 'Private equity', 'Public speaking', 'Sales', 'Technology', 'Entertainment']
import { NO_PATH_SHOWS } from '@/seed/retag-episodes'
/** Starter paths: each episode's own path tags, set from its transcript (src/seed/retag-episodes.ts). Until an episode is
 *  audited it falls back to the old rule (`was`): audience and topic combinations from the Webflow tags. */
const PATHS: { t: string; key: string; was: { topics?: string[]; aud?: string[] } }[] = [
  { t: 'New to ownership', key: 'ownership', was: { aud: ['Practice owners'], topics: ['Leadership', 'Financials'] } },
  { t: 'Train your front desk', key: 'front-desk', was: { aud: ['Front desk'] } },
  { t: 'Thinking about partnering', key: 'partnering', was: { topics: ['Private equity'] } },
  { t: 'Marketing that books', key: 'marketing', was: { topics: ['Marketing', 'Sales'] } },
]
const pathsOf = (e: { paths?: string[] | null; retaggedAt?: string | null }, show: string, topics: string[], aud: string[]) => NO_PATH_SHOWS.includes(show) ? []
  : e.retaggedAt ? (e.paths || [])
  : PATHS.filter((p) => (!p.was.aud || p.was.aud.some((a) => aud.includes(a))) && (!p.was.topics || p.was.topics.some((t) => topics.includes(t)))).map((p) => p.key)

export const getPodcasts = cache(async () => {
  const [shows, eps, SP] = await Promise.all([getShows(), getEpisodes(), getSpeakers()])
  const S: Record<string, { name: string; short: string; sched: string; hosts: string; bg: string; fg: string; tag: string; art: string; href: string; logo: string; noLogo: boolean; ar: string; hero: string; heroSide: string }> = {}
  for (const s of shows) {
    const m = SHOW_MEDIA[s.slug] || {}
    S[s.slug] = { name: s.name, short: s.name.replace(/^The /, ''), sched: cleanSched(s.raw.schedule), hosts: hostLine(SP, s.raw), bg: s.bg, fg: s.fg, tag: firstSentence(s.raw.tagline), art: url(s.raw.artwork as Media, 'wide') || s.art, href: s.href,
      logo: m.logo || '', noLogo: !m.logo, ar: String(m.ar || 2.2), hero: m.hero || '', heroSide: m.heroSide || '' }
  }
  const E = eps.map((e, i) => {
    const sh = e.show as Show
    const ct = cleanTitle(e.title, e.number)
    const topics = (e.tags || []).map((t) => (typeof t === 'object' ? t.name : '')).filter(Boolean), aud = (e.audience || []).map((a) => AUD[a]).filter(Boolean)
    return { id: i, show: sh.slug, n: ct.n, title: ct.title, topics, aud, paths: pathsOf(e, sh.slug, topics, aud),
      spk: ids(e.speakers).filter((x) => SP.has(x)).map(String),
      date: iso(e.published), len: lenOf(e.duration), sec: e.duration || 0, href: `/podcasts/${sh.slug}/${e.slug}`, ep: toEp(e, SP, shows.find((x) => x.slug === sh.slug)?.art) }
  }).map((x) => Object.assign(x, { label: (x.n ? `EP ${x.n} / ` : '') + x.title }))
  const withEps = shows.filter((s) => E.some((e) => e.show === s.slug))
  // every show with episodes is a hero slide, in the CMS order, so each shelf card drives the hero
  const feat = withEps.map((s) => s.slug)
  // filter groups from the board: topic and audience in a fixed order, speakers by how often they're on the mic
  const used = (k: 'topics' | 'aud' | 'spk') => { const c = new Map<string, number>(); E.forEach((e) => e[k].forEach((v) => c.set(v, (c.get(v) || 0) + 1))); return c }
  const tc = used('topics'), ac = used('aud'), sc = used('spk')
  const topics = [...TOPIC_ORDER.filter((t) => tc.has(t)), ...[...tc.keys()].filter((t) => !TOPIC_ORDER.includes(t)).sort()]
  const spk = [...sc.keys()].sort((a, b) => sc.get(b)! - sc.get(a)! || SP.get(+a)!.name.localeCompare(SP.get(+b)!.name))
  const P: Record<string, string> = {}, PI: Record<string, string> = {}
  spk.forEach((k) => { const x = SP.get(+k)!; P[k] = x.name; PI[k] = x.img })
  const G = [
    { key: 'show', t: 'Show', opts: shows.filter((s) => E.some((e) => e.show === s.slug)).map((s) => ({ v: s.slug, t: s.name })) },
    { key: 'topics', t: 'Topic', opts: topics.map((v) => ({ v, t: v })) },
    { key: 'aud', t: 'Who it’s for', opts: Object.values(AUD).filter((v) => ac.has(v)).map((v) => ({ v, t: v })) },
    { key: 'spk', t: 'Speakers', face: true, opts: spk.map((v) => ({ v, t: P[v] })) },
  ].filter((g) => g.opts.length)
  // starter paths, each a filter on the episodes' own path tags; a path with no episodes is left out
  const paths = PATHS.filter((x) => E.some((e) => e.paths.includes(x.key))).map((x) => ({ t: x.t, f: { paths: [x.key] } }))
  return { S, P, PI, E, G, paths, feat }
})

const platsOf = (s: Show) => [['Spotify', s.links?.spotify], ['Apple Podcasts', s.links?.apple], ['YouTube', s.links?.youtube]].filter((x) => x[1]).map((x) => ({ t: x[0] as string, href: x[1] as string }))
/** The other shows (up to six) in random order. Pages revalidate every 5 minutes, so the order rotates. */
const shuffle6 = <T,>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).slice(0, 6).map((p) => p[1])
const showCard = (s: Awaited<ReturnType<typeof getShows>>[number], n: number) => {
  const m = SHOW_MEDIA[s.slug] || {}
  // hero photo + white logo bottom-left; no hero falls back to the show color + logo, no logo falls back to the cover art
  return { name: s.name, href: s.href, bg: s.bg, fg: m.hero ? (m.light ? s.bg : m.ink || '#fff') : s.fg, art: m.logo ? '' : s.art, noArt: !s.art, hero: m.hero || '', heroPos: m.heroSide === 'right' ? '70% 50%' : '50% 50%', logo: m.logo ? `url(${m.logo})` : '', ar: m.ar || 2, count: `${n} episodes` }
}
/** One episode as every list shows it (EpisodeRow): cleaned title, "Show · EP 052 · Nov 26, 2026", "79 min". */
const epRow = (e: Episode, sh: Show, SP?: Map<number, PersonCard>) => {
  const { title, n } = cleanTitle(e.title, e.number)
  const ep = toEp(e, SP, url(sh.artwork, 'card'))
  return {
    title, n, date: fmtLong(e.published), len: lenOf(e.duration), href: `/podcasts/${sh.slug}/${e.slug}`, ep,
    label: n ? `EP ${n}` : 'Episode', sum: firstSentence(e.summary),
    meta: [sh.name, n ? `EP ${n}` : '', fmtLong(e.published)].filter(Boolean).join(' · '),
    short: [n ? `EP ${n}` : '', fmtLong(e.published)].filter(Boolean).join(' · '),
    art: ep.art, bg: sh.bg || '#1D1B1A', fg: sh.fg || '#FFFFFF',
    tags: (e.tags || []).flatMap((t) => (typeof t === 'object' && t?.name ? [{ t: t.name }] : [])).slice(0, 2),
  }
}

export const getShow = cache(async (slug: string) => {
  const [shows, eps, SP] = await Promise.all([getShows(), getEpisodes(), getSpeakers()])
  const s = shows.find((x) => x.slug === slug)
  if (!s) return null
  const mine = eps.filter((e) => (e.show as Show).slug === slug)
  const count = (k: string) => eps.filter((e) => (e.show as Show).slug === k).length
  const first = mine[mine.length - 1]
  return {
    show: { name: s.name, bg: s.bg, fg: s.fg, art: url(s.raw.artwork as Media, 'wide') || s.art, noArt: !s.art, sched: cleanSched(s.raw.schedule), tag: firstSentence(s.raw.tagline) },
    seo: { path: `/podcasts/${slug}`, rss: s.raw.rss || '', description: describe(s.raw.tagline || ''), hosts: peopleOf(SP, s.raw.hosts).map((x) => ({ name: x.name.replace(/,.*$/, ''), href: x.href ? abs(x.href) : '' })), latest: mine.slice(0, 10).map((e) => ({ name: cleanTitle(e.title, e.number).title, path: `/podcasts/${slug}/${e.slug}`, published: e.published || '' })) },
    plats: platsOf(s.raw), since: first?.published ? String(new Date(first.published).getUTCFullYear()) : '',
    hosts: withLabel(peopleOf(SP, s.raw.hosts), ids(s.raw.hosts)),
    guests: String(new Set(mine.flatMap((e) => ids(e.speakers)).filter((i) => !ids(s.raw.hosts).includes(i))).size),
    eps: mine.map((e) => epRow(e, s.raw, SP)),
    shows: shuffle6(shows.filter((x) => x.slug !== slug)).map((x) => showCard(x, count(x.slug))),
  }
})

/** YouTube id from any watch/share/embed/shorts/live URL. */
const ytId = (u?: string | null) => { const m = (u || '').match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/); return m ? m[1] : '' }
/** Poster frame for the click-to-load embed: the HD thumbnail when YouTube has one, else the always-present HQ one. */
const ytPoster = async (id: string) => {
  if (!id) return ''
  const hd = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`
  try { const r = await fetch(hd, { method: 'HEAD', next: { revalidate: 86400 } }); if (r.ok) return hd } catch {}
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

export const getEpisodePage = cache(async (showSlug: string, slug: string) => {
  const [shows, eps, SP] = await Promise.all([getShows(), getEpisodes(), getSpeakers()])
  const s = shows.find((x) => x.slug === showSlug)
  const e = eps.find((x) => x.slug === slug && (x.show as Show).slug === showSlug)
  if (!s || !e) return null
  const mine = eps.filter((x) => (x.show as Show).slug === showSlug)
  const count = (k: string) => eps.filter((x) => (x.show as Show).slug === k).length
  const u = encodeURIComponent(abs(`/podcasts/${showSlug}/${slug}`))
  const row = epRow(e, s.raw, SP)
  const yt = ytId(e.video)
  return {
    show: { name: s.name, href: s.href, bg: s.bg, art: url(s.raw.artwork as Media, 'wide') || s.art, sched: cleanSched(s.raw.schedule), tag: firstSentence(s.raw.tagline), count: `${mine.length} episodes` },
    ep: { title: row.title, n: row.n, date: row.date, len: row.len, sum: e.summary || '', video: e.video || '', yt, poster: await ytPoster(yt), player: row.ep },
    plats: platsOf(s.raw),
    people: withLabel(peopleOf(SP, e.speakers), ids(s.raw.hosts)),
    pq: e.pullQuotes?.[0] ? { text: e.pullQuotes[0].text || '', at: e.pullQuotes[0].at || '' } : { text: '', at: '' },
    chapters: (e.chapters || []).map((c) => ({ at: c.at || '0:00', t: c.title || '' })),
    trHtml: html(e.transcript),
    artHtml: html(e.article),
    share: { li: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, x: `https://x.com/intent/post?url=${u}&text=${encodeURIComponent(e.title)}`, fb: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    more: mine.filter((x) => x.id !== e.id).slice(0, 4).map((x) => epRow(x, s.raw, SP)),
    shows: shuffle6(shows.filter((x) => x.slug !== showSlug)).map((x) => showCard(x, count(x.slug))),
    // search and AI: title, description, share image and the facts schema needs
    seo: (() => {
      const ppl = withLabel(peopleOf(SP, e.speakers), ids(s.raw.hosts))
      const guests = ppl.filter((x) => x.label === 'Guest').map((x) => x.name.replace(/,.*$/, ''))
      const t = row.title, withG = guests.length && !guests.some((g) => t.toLowerCase().includes(g.split(' ').pop()!.toLowerCase())) ? `${t}, with ${guests.slice(0, 2).join(' and ')}` : t
      const seo = (e.seo || {}) as { title?: string | null; description?: string | null; image?: unknown }
      return {
        path: `/podcasts/${showSlug}/${slug}`, showPath: `/podcasts/${showSlug}`,
        title: seo.title || (withG.length <= 70 ? withG : t), description: seo.description || describe(e.summary || firstSentence(e.summary)),
        image: url(seo.image as Media, 'wide') || '', published: e.published || '', modified: e.updatedAt, duration: isoDuration(e.duration), audio: e.audioUrl || '',
        n: e.number || undefined, people: ppl.map((x) => ({ name: x.name.replace(/,.*$/, ''), role: x.label, href: x.href ? abs(x.href) : '', img: x.img })),
        topics: (e.tags || []).flatMap((t) => (typeof t === 'object' && t?.name ? [t.name] : [])),
        chapters: (e.chapters || []).filter((c) => c.title).map((c) => ({ at: c.at || '0:00', t: c.title || '' })),
        hasTranscript: !!e.transcript,
      }
    })(),
  }
})

/* ---------------- Resources (the goods) ---------------- */
const RES_CATS = ['M&A', 'Marketing', 'Growth', 'Operations']
/** What the card says it opens: a PDF, a Google Doc or Sheet, a video, a course page, or nothing yet (then the card asks them to talk to us). */
const fmtOf = (file: string, link: string) => {
  if (file) return 'PDF'
  if (/docs\.google\.com\/spreadsheets/.test(link)) return 'Google Sheet'
  if (/docs\.google\.com\/document/.test(link)) return 'Google Doc'
  if (/vimeo\.com|youtube\.com|youtu\.be/.test(link)) return 'Video'
  return link ? 'Course' : 'On request'
}
export const getResources = cache(async () => {
  const p = await db()
  const r = await p.find({ collection: 'resources', where: LIVE, sort: 'order', limit: 200, depth: 1 })
  return (r.docs as import('@/payload-types').Resource[])
    .sort((a, b) => RES_CATS.indexOf(a.category || '') - RES_CATS.indexOf(b.category || '') || (a.order ?? 99) - (b.order ?? 99))
    .map((x) => {
      const file = url(x.file) || '', link = (x.link || '').trim()
      const access = x.access || 'email'
      // only open resources ship their link in the page; the rest come from /resources/links once unlocked
      return { slug: x.slug, access, cat: x.category || 'Growth', t: x.title, type: x.kind || x.format || '', fmt: fmtOf(file, link), d: x.summary || '', href: access === 'open' ? file || link : '', has: !!(file || link), feat: !!x.featured, img: url(x.cover, 'card') || '' }
    })
})

/* ---------- About: founder voices and the building (Dec 2026) ---------- */
import { VOICES } from './content/voices'
import { FIT } from './content/fit'

/** "In their words": each curated line with its founder's photo, credentials, practice and partner-since year. */
export const getVoices = cache(async () => {
  const { brands, founders } = await getNetworkAll()
  return VOICES.map((v) => {
    const f = founders.find((x) => x.slug === v.founder)
    if (!f) return null
    const b = brands.find((x) => ((x.founders || []) as (number | Founder)[]).some((y) => (typeof y === 'object' ? y.id : y) === f.id))
    const year = b?.since ? String(new Date(b.since).getUTCFullYear()) : ''
    return { slug: f.slug, name: f.name, cred: f.credentials || '', img: url(f.headshot as Media, 'card') || url(f.portrait as Media, 'card') || '', // the profile headshot, as on the founder pages
      brand: b?.name || '', since: year, href: `/founders/${f.slug}`, reason: v.reason, text: v.text }
  }).filter((x): x is NonNullable<typeof x> => !!x && !!x.img)
})

/** The building for About: every live SSO member on their floor (the C-suite on Leadership), one roof block per practice. */
export const getBuilding = cache(async () => {
  const [{ people }, { brands }] = await Promise.all([getTeamAll(), getNetworkAll()])
  const ppl = people.filter((m) => FIT.skip.indexOf(m.slug || '') < 0 && m.dept).map((m) => ({ slug: m.slug || '', name: m.name, title: m.title || '', img: m.img, init: m.init, href: m.href,
    dept: FIT.exec.indexOf(m.slug || '') >= 0 ? 'leadership' : m.dept }))
  return { people: ppl, floors: FIT.floors, partners: brands.length }
})
