/**
 * Podcast guest headshots from Drive: Shared drive > Finalized > Headshots > one folder per show (DT, GF, HTB, MSM, OMS, WCE),
 * files named SHOW_E###_First_Last.png. Runs in prebuild.
 *
 * Each file names an episode and a person. The person is matched to that episode's speakers (then to any speaker by name),
 * created if missing, and added to the episode. One headshot per person: the newest file of theirs, resized to 1200px
 * and saved as WebP (the PNG exports are ~1MB). Never touches Alpha team members (they show their team headshot) or a
 * headshot already loaded by hand: it fills empty ones and updates only ones it set itself. A file is uploaded once
 * (media named ep-headshot-<drive id>), so later deploys only pick up new or replaced files. Time-boxed per build;
 * anything left over carries to the next deploy. Unmatched files are listed in #alpha-site alerts.
 */
import sharp from 'sharp'
import type { Payload } from 'payload'
import { download, driveReady, listFolder, type DriveFile } from '@/lib/drive'
import { slack } from '@/lib/slack'

const ROOT = '1TFrGgpUxSzH4foWhg3PRTepRmQ4Zelo-'
const SHOW: Record<string, string> = {
  DT: 'dear-tiffany', GF: 'the-great-friends-podcast', HTB: 'holding-time-back',
  MSM: 'med-spa-marketing-group-chat', OMS: 'operation-med-spa', WCE: 'white-coat-entrepreneur',
}
const BUDGET_MS = Number(process.env.HEADSHOT_BUDGET_MS || 6 * 60_000)

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/^(dr|doctor)\.?\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim()
const slugify = (s: string) => norm(s).replace(/ /g, '-').slice(0, 70)
const lev = (a: string, b: string) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
/** Same person, allowing a typo in the last name (Balbi/Balby, Daniells/Daniels). */
const same = (a: string, b: string) => {
  const x = norm(a), y = norm(b)
  if (x === y) return true
  const [xf, ...xr] = x.split(' '), [yf, ...yr] = y.split(' ')
  return xf === yf && xr.length > 0 && yr.length > 0 && lev(xr.join(' '), yr.join(' ')) <= 1
}

type Sp = { id: number; name: string; headshot?: number | { id: number } | null; teamMember?: unknown; founder?: unknown }
type Ep = { id: number; title: string; number?: number | null; slug?: string | null; speakers?: (number | { id: number })[] | null }
type Hit = { file: DriveFile; show: string; n: number; name: string }

export async function seedEpisodeHeadshots(p: Payload) {
  if (!driveReady()) return console.warn('headshots: skipped, GOOGLE_SERVICE_ACCOUNT not set')
  const start = Date.now()
  const folders = (await listFolder(ROOT)).filter((f) => f.mimeType === 'application/vnd.google-apps.folder')
  const hits: Hit[] = [], odd: string[] = []
  for (const f of folders) {
    const code = f.name.trim().toUpperCase()
    if (!SHOW[code]) { odd.push(`Folder ${f.name}: unknown show`); continue }
    for (const file of await listFolder(f.id)) {
      if (!file.mimeType.startsWith('image/')) continue
      const m = file.name.match(/^([A-Za-z]+)_E(\d+)_(.+)\.[a-z0-9]+$/i)
      if (!m) { odd.push(`${code}/${file.name}: name not SHOW_E###_First_Last`); continue }
      hits.push({ file, show: SHOW[code], n: Number(m[2]), name: m[3].replace(/_/g, ' ').replace(/\s+/g, ' ').replace(/\.+$/, '').trim() })
    }
  }
  const shows = new Map(((await p.find({ collection: 'shows', limit: 100, depth: 0 })).docs as { id: number; slug: string; hosts?: (number | { id: number })[] | null }[]).map((s) => [s.slug, s]))
  const speakers = (await p.find({ collection: 'speakers', limit: 5000, depth: 0, pagination: false })).docs as unknown as Sp[]
  const done = new Map(((await p.find({ collection: 'media', where: { filename: { like: 'ep-headshot-' } }, limit: 5000, depth: 0, pagination: false })).docs as { id: number; filename?: string | null }[])
    .map((m) => [String(m.filename || '').replace(/^ep-headshot-/, '').replace(/\.webp$/, '').replace(/-\d+$/, ''), m.id]))
  const ours = new Set(done.values())
  let restored = 0
  const idOf = (x: unknown) => (typeof x === 'object' && x ? (x as { id: number }).id : (x as number))

  // 0. undo the first run (Dec 8), which replaced headshots loaded before it: put back a team member's team headshot,
  // or the speaker's earlier photo (import "speaker-…" or fill "…-headshot" files with their name as alt). No-op once restored.
  for (const sp of speakers.filter((s) => s.headshot && ours.has(idOf(s.headshot)))) {
    let prev: number | undefined
    if (sp.teamMember) {
      const t = (await p.findByID({ collection: 'team', id: idOf(sp.teamMember), depth: 0 }).catch(() => null)) as { headshot?: unknown } | null
      prev = t?.headshot ? idOf(t.headshot) : undefined
    } else {
      const older = (await p.find({ collection: 'media', where: { alt: { equals: sp.name } }, sort: '-createdAt', limit: 20, depth: 0 })).docs as { id: number; filename?: string | null }[]
      prev = older.find((m) => /^speaker-|-headshot\.[a-z]+$/i.test(String(m.filename || '')) && !String(m.filename).startsWith('ep-headshot-'))?.id
    }
    if (prev && prev !== idOf(sp.headshot)) { await p.update({ collection: 'speakers', id: sp.id, data: { headshot: prev } as never }); sp.headshot = prev; restored++ }
  }

  // 1. people onto episodes
  const epCache = new Map<string, Ep | null>()
  const findEp = async (show: string, n: number) => {
    const k = show + n
    if (!epCache.has(k)) {
      const s = shows.get(show)
      const pre = String(n).padStart(3, '0') + '-'
      const r = s ? (await p.find({ collection: 'episodes', where: { and: [{ show: { equals: s.id } }, { or: [{ number: { equals: n } }, { slug: { like: pre } }] }] }, limit: 10, depth: 0 })).docs as unknown as Ep[] : []
      epCache.set(k, r.find((e) => e.number === n) || r.find((e) => String(e.slug || '').startsWith(pre)) || null)
    }
    return epCache.get(k)!
  }
  const owner = new Map<Hit, Sp>()
  let linked = 0, created = 0
  for (const h of hits) {
    const ep = await findEp(h.show, h.n)
    if (!ep) { odd.push(`${h.file.name}: no episode ${h.n} on ${h.show}`); continue }
    const onEp = (ep.speakers || []).map(idOf)
    let sp = speakers.find((s) => onEp.includes(s.id) && same(s.name, h.name)) || speakers.find((s) => norm(s.name) === norm(h.name)) || speakers.find((s) => same(s.name, h.name))
    if (!sp) {
      sp = (await p.create({ collection: 'speakers', data: { name: h.name, slug: slugify(h.name) } as never })) as unknown as Sp
      speakers.push(sp); created++
    }
    owner.set(h, sp)
    if (!onEp.includes(sp.id)) {
      const base = onEp.length ? onEp : (shows.get(h.show)?.hosts || []).map(idOf)
      ep.speakers = [...new Set([...base, sp.id])]
      await p.update({ collection: 'episodes', id: ep.id, data: { speakers: ep.speakers } as never })
      linked++
    }
  }

  // 2. one headshot per person: their newest file
  const best = new Map<number, Hit>()
  for (const [h, sp] of owner) {
    const cur = best.get(sp.id)
    if (!cur || String(h.file.modifiedTime || '') > String(cur.file.modifiedTime || '')) best.set(sp.id, h)
  }
  let set = 0, left = 0, saved = 0
  for (const [spId, h] of best) {
    const sp = speakers.find((s) => s.id === spId)!
    // the Alpha team wears its team headshot; a photo already loaded by hand is kept. Only empty ones, or ones this sync set, change.
    if (sp.teamMember || sp.founder) continue
    if (sp.headshot && !ours.has(idOf(sp.headshot))) continue
    const have = done.get(h.file.id)
    if (have && idOf(sp.headshot) === have) continue
    if (Date.now() - start > BUDGET_MS) { left++; continue }
    try {
      let media = have
      if (!media) {
        const raw = await download(h.file.id)
        const data = await sharp(raw).rotate().resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toBuffer()
        saved += raw.length - data.length
        media = (await p.create({ collection: 'media', data: { alt: sp.name, kind: ['headshot'] } as never, file: { data, mimetype: 'image/webp', name: `ep-headshot-${h.file.id}.webp`, size: data.length } })).id as number
        done.set(h.file.id, media); ours.add(media)
      }
      await p.update({ collection: 'speakers', id: sp.id, data: { headshot: media } as never })
      sp.headshot = media; set++
    } catch (e) { odd.push(`${h.file.name}: ${(e as Error).message}`) }
  }
  const msg = `headshots: ${hits.length} files, ${set} headshots set (${Math.round(saved / 1e6)}MB saved by WebP), ${linked} people added to episodes, ${created} new speakers, ${restored} earlier photos put back, ${left} left for the next deploy`
  p.logger.info(msg)
  if (set || linked || restored || odd.length) await slack('alerts', [`:frame_with_picture: *Podcast headshots from Drive*`, msg, ...odd.slice(0, 25).map((x) => `• ${x}`), odd.length > 25 ? `…and ${odd.length - 25} more` : ''].filter(Boolean).join('\n')).catch(() => {})
}
