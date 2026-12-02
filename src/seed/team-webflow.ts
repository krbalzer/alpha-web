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
    if (!Object.keys(data).length) continue
    await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: data as never })
    n++
  }
  if (n) p.logger.info(`team: filled ${n} profiles from the current site`)
}
