import { after } from 'next/server'
import { db } from '@/lib/data'
import { noteAlert } from '@/lib/review-alerts'

/**
 * Site review (src/components/site/ReviewMode.tsx). The token in the reviewer's link is the only key:
 * a reviewer reads and writes their own notes, never anyone else's.
 */
export const dynamic = 'force-dynamic'

type Reviewer = { id: number; name: string; pages?: string | null; everything?: boolean | null; active?: boolean | null; department?: { id: number; slug: string; name: string } | number | null }
const s = (v: unknown, n = 2000) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
const KINDS = ['wording', 'fact', 'missing', 'remove', 'design', 'general', 'approve']
const clean = (p: string) => (p.split(/[?#]/)[0].replace(/\/+$/, '') || '/')

async function reviewer(token: string) {
  if (!token || token.length < 12) return null
  const p = await db()
  const r = (await p.find({ collection: 'reviewers', where: { token: { equals: token } }, limit: 1, depth: 1, overrideAccess: true })).docs[0] as unknown as Reviewer | undefined
  return r && r.active !== false ? { p, r } : null // unticking "Link works" closes their review
}

/** Their pages: the department page, every profile in it, then any extra paths. */
async function pagesOf(p: Awaited<ReturnType<typeof db>>, r: Reviewer) {
  const out: { path: string; label: string }[] = []
  const d = r.department && typeof r.department === 'object' ? r.department : null
  if (d) {
    const base = d.slug === 'leadership' ? '/team' : `/team/${d.slug}`
    out.push({ path: base, label: d.slug === 'leadership' ? 'Team' : d.name })
    const team = (await p.find({ collection: 'team', where: { department: { equals: d.id } }, limit: 100, depth: 0, overrideAccess: true, sort: 'order' })).docs as unknown as { name: string; slug?: string | null }[]
    for (const m of team) if (m.slug) out.push({ path: `/team/${d.slug}/${m.slug}`, label: m.name })
  }
  const add = (path: string, label: string) => { if (!out.some((o) => o.path === path)) out.push({ path, label }) }
  for (const raw of (r.pages || '').split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const dept = /^\/team\/([a-z0-9-]+)\/\*$/.exec(line) // "/team/it/*" = that department page and every profile in it
    if (dept) {
      const dd = (await p.find({ collection: 'departments', where: { slug: { equals: dept[1] } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; name: string } | undefined
      if (!dd) continue
      add(`/team/${dept[1]}`, dd.name)
      const team = (await p.find({ collection: 'team', where: { department: { equals: dd.id } }, limit: 100, depth: 0, overrideAccess: true, sort: 'order' })).docs as unknown as { name: string; slug?: string | null }[]
      for (const m of team) if (m.slug) add(`/team/${dept[1]}/${m.slug}`, m.name)
      continue
    }
    const x = clean(line)
    add(x, x === '/' ? 'Home' : x)
  }
  return out
}

export async function GET(req: Request) {
  const u = new URL(req.url), found = await reviewer(s(u.searchParams.get('t'), 64))
  if (!found) return Response.json({ ok: false }, { status: 404 })
  const { p, r } = found, path = clean(s(u.searchParams.get('path'), 300) || '/')
  const notes = (await p.find({ collection: 'review-notes', where: { reviewer: { equals: r.id } }, limit: 1000, depth: 0, overrideAccess: true, sort: 'createdAt' })).docs as unknown as { id: number; path: string; kind: string; quote?: string; note?: string; suggestion?: string; createdAt: string; status?: string; response?: string }[]
  const pages = (await pagesOf(p, r)).map((x) => ({ ...x, notes: notes.filter((n) => n.path === x.path && n.kind !== 'approve').length, approved: notes.some((n) => n.path === x.path && n.kind === 'approve') }))
  return Response.json({
    ok: true, name: r.name.split(' ')[0], everything: !!r.everything, pages,
    here: notes.filter((n) => n.path === path).map((n) => ({ id: n.id, kind: n.kind, quote: n.quote || '', note: n.note || '', suggestion: n.suggestion || '', status: n.status || 'new', response: n.response || '' })),
    addressed: notes.filter((n) => n.kind !== 'approve' && (n.status === 'done' || n.status === 'declined')).length,
    total: notes.filter((n) => n.kind !== 'approve').length,
  })
}

export async function POST(req: Request) {
  let b: Record<string, unknown>
  try { b = await req.json() } catch { return Response.json({ ok: false }, { status: 400 }) }
  const found = await reviewer(s(b.t, 64))
  if (!found) return Response.json({ ok: false }, { status: 404 })
  const { p, r } = found, path = clean(s(b.path, 300) || '/'), kind = KINDS.includes(s(b.kind, 20)) ? s(b.kind, 20) : 'general'
  if (kind === 'approve') { // a toggle: one sign-off per page
    const had = (await p.find({ collection: 'review-notes', where: { and: [{ reviewer: { equals: r.id } }, { path: { equals: path } }, { kind: { equals: 'approve' } }] }, limit: 5, depth: 0, overrideAccess: true })).docs
    if (had.length) { for (const h of had) await p.delete({ collection: 'review-notes', id: h.id, overrideAccess: true }); return Response.json({ ok: true, approved: false }) }
    const ok = await p.create({ collection: 'review-notes', overrideAccess: true, data: { reviewer: r.id, path, kind, device: b.device === 'phone' ? 'phone' : 'desktop' } as never })
    after(() => noteAlert(p, ok.id as number).catch(() => {}))
    return Response.json({ ok: true, approved: true })
  }
  const note = s(b.note), suggestion = s(b.suggestion)
  if (!note && !suggestion) return Response.json({ ok: false, error: 'empty' }, { status: 400 })
  const made = await p.create({ collection: 'review-notes', overrideAccess: true, data: {
    reviewer: r.id, path, kind, note, suggestion, quote: s(b.quote, 400), selector: s(b.selector, 400), device: b.device === 'phone' ? 'phone' : 'desktop',
  } as never })
  // the record is the CMS; #alpha-site-alerts gets the note (and any same-spot conflict) right after the response
  after(() => noteAlert(p, made.id as number).catch(() => {}))
  return Response.json({ ok: true })
}

export async function DELETE(req: Request) {
  let b: Record<string, unknown>
  try { b = await req.json() } catch { return Response.json({ ok: false }, { status: 400 }) }
  const found = await reviewer(s(b.t, 64)), id = Number(b.id)
  if (!found || !id) return Response.json({ ok: false }, { status: 404 })
  const n = (await found.p.find({ collection: 'review-notes', where: { and: [{ id: { equals: id } }, { reviewer: { equals: found.r.id } }] }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!n) return Response.json({ ok: false }, { status: 404 })
  await found.p.delete({ collection: 'review-notes', id, overrideAccess: true })
  return Response.json({ ok: true })
}
