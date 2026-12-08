/**
 * New-episode fill: once Libsyn brings in an episode, find its transcript in the show's Drive folder and draft
 * everything around it: guests (with headshots from the show's Guests folder), topics, audience, brands, chapters,
 * pull quotes, the write-up, the search description and the transcript itself.
 *
 * Runs from /api/cron/enrich, one episode per call. Only empty fields are filled, so hand edits always win.
 * Quotes are checked word for word against the transcript (and re-timed to the block they sit in); anything that
 * fails a check is dropped and listed in the episode's "Notes from the fill".
 * Env: GOOGLE_SERVICE_ACCOUNT, ANTHROPIC_API_KEY (ANTHROPIC_MODEL optional). Without them it does nothing.
 */
import type { Payload } from 'payload'
import { download, driveReady, listFolder, type DriveFile } from '@/lib/drive'
import { slack } from '@/lib/slack'

type Turn = { at: string; sec: number; who: string; text: string }
type Show = { id: number; name: string; short?: string | null; hosts?: unknown[] | null; drive?: { transcripts?: string | null; guests?: string | null } | null }
type Ep = {
  id: number; title: string; number?: number | null; published?: string | null; duration?: number | null; summary?: string | null; show: number | Show
  speakers?: unknown[] | null; tags?: unknown[] | null; audience?: string[] | null; brands?: unknown[] | null; chapters?: unknown[] | null
  pullQuotes?: unknown[] | null; transcriptRaw?: string | null; transcript?: unknown; article?: unknown; seo?: { title?: string | null; description?: string | null; image?: unknown } | null
}
type Draft = {
  speakers: { label: string; name: string; role?: string; bio?: string; host: boolean }[]
  tags: string[]; audience: string[]; brands: string[]
  chapters: { at: string; title: string }[]
  pullQuotes: { text: string; at: string }[]
  article: { heading: string; paragraphs: string[] }[]
  description: string
}

const AUDIENCE = ['owners', 'directors', 'providers', 'front-desk', 'marketers', 'patients']
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[‘’]/g, "'").replace(/[^a-z0-9']+/g, ' ').replace(/\s+/g, ' ').trim()
const idOf = (x: unknown) => (x && typeof x === 'object' ? (x as { id: number }).id : (x as number))
const empty = (x: unknown) => x == null || (Array.isArray(x) && !x.length) || (typeof x === 'string' && !x.trim()) || (typeof x === 'object' && !Array.isArray(x) && !(x as { root?: { children?: unknown[] } }).root?.children?.length)
const toSec = (t: string) => t.split(':').map(Number).reduce((a, n) => a * 60 + (n || 0), 0)
const mmss = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60); return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}` }
const noDash = (s: string) => s.replace(/\s*[—–]\s*/g, ', ').replace(/,\s*,/g, ',')
const slugify = (t: string) => norm(t).replace(/'/g, '').replace(/ /g, '-').slice(0, 70)

/* ---------- transcript ---------- */

/** "[00:01:09] Speaker 2" lines (Drive's text export may escape the brackets), followed by that turn's text. */
export function parseTranscript(raw: string): Turn[] {
  const out: Turn[] = []
  let cur: Turn | null = null
  let who = ''
  for (const line of raw.replace(/\r/g, '').split('\n')) {
    const m = /^\s*\\?\[(\d{1,2}:\d{2}(?::\d{2})?)\\?\]\s*(.*?)\s*$/.exec(line)
    if (m) {
      if (cur && cur.text) out.push(cur)
      who = m[2] || who
      cur = { at: mmss(toSec(m[1])), sec: toSec(m[1]), who, text: '' }
    } else if (cur && line.trim()) cur.text = (cur.text ? cur.text + ' ' : '') + line.trim()
  }
  if (cur && cur.text) out.push(cur)
  return out
}

/** Where a quote sits, word for word (case, punctuation and spacing aside). */
function locate(turns: Turn[], quote: string): Turn | null {
  const q = norm(quote)
  if (q.split(' ').length < 4) return null
  for (let i = 0; i < turns.length; i++) {
    // a quote may run across two blocks
    if (norm(turns[i].text).includes(q) || norm(turns[i].text + ' ' + (turns[i + 1]?.text || '')).includes(q)) return turns[i]
  }
  return null
}

/* ---------- Drive ---------- */

const folderCache = new Map<string, DriveFile[]>()
const files = async (id: string) => { if (!folderCache.has(id)) folderCache.set(id, await listFolder(id)); return folderCache.get(id)! }

function findTranscript(list: DriveFile[], show: Show, ep: Ep) {
  const txt = list.filter((f) => /\.txt$/i.test(f.name) || f.mimeType === 'text/plain')
  const n = ep.number ?? (/^(\d{1,3})\s*[:|.-]/.exec(ep.title) ? Number(/^(\d{1,3})/.exec(ep.title)![1]) : null)
  const title = norm(ep.title.replace(/^\d{1,3}\s*[:|.-]\s*/, '').split(' | ')[0])
  const name = (f: DriveFile) => norm(f.name.replace(/\.transcript\.txt$|\.txt$/i, '').replace(/^[A-Z]+_E\d+_/i, ''))
  const byTitle = title.length > 10 ? txt.find((f) => name(f) === title) || txt.find((f) => name(f).startsWith(title) || title.startsWith(name(f))) : undefined
  if (byTitle) return byTitle
  if (n == null) return undefined
  const re = new RegExp(`^(?:[A-Z]+_)?E0*${n}_`, 'i') // each show has its own folder, so the show code isn't needed
  return txt.find((f) => re.test(f.name))
}

async function headshotFor(p: Payload, folder: string, name: string): Promise<number | undefined> {
  const tokens = norm(name.replace(/^(dr|doctor)\.?\s+/i, '').replace(/,.*$/, '')).split(' ').filter((t) => t.length > 1)
  if (tokens.length < 2) return undefined
  const img = (await files(folder)).filter((f) => f.mimeType.startsWith('image/'))
  const first = tokens[0], last = tokens[tokens.length - 1]
  const base = (f: DriveFile) => norm(f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]/g, ' ')).replace(/ /g, '')
  // jane_smith.jpg, JaneSmith.jpg, DrSmith.jpg, JSmith.jpg
  const hit = img.find((f) => tokens.every((t) => base(f).includes(t)))
    || img.find((f) => { const b = base(f); return b.endsWith(last) && ['dr', first, first[0]].includes(b.slice(0, -last.length).replace(/headshot$/, '')) })
  if (!hit) return undefined
  const data = await download(hit.id)
  const ext = (hit.name.split('.').pop() || 'jpg').toLowerCase()
  const media = await p.create({ collection: 'media', data: { alt: name } as never, file: { data, mimetype: hit.mimeType, name: `${slugify(name)}-headshot.${ext}`, size: data.length } })
  return media.id as number
}

/* ---------- the draft ---------- */

const VOICE = `House voice (Alpha Aesthetics Partners):
- Write as "we" when Alpha speaks. Plain, specific, confident. A sharp editor, not a marketer.
- No em dashes or en dashes. Use commas or periods.
- Banned: two-beat fragments ("Same practice. Quieter voice."), "Not X. Y." constructions, comma reveals ("The secret, consistency."), "every" used for scale, stock aspiration ("unlock", "elevate", "journey", "game-changer", "in today's world"), med spa cliches ("enhance your natural beauty", "look and feel your best", "rejuvenate").
- Headings are plain labels or real questions, never slogans.
- Quotes are verbatim from the transcript, in double quotes, or not quoted at all. Never invent or tidy a quote.`

const TOOL = {
  name: 'episode',
  description: 'Everything for the episode page, drafted from the transcript.',
  input_schema: {
    type: 'object',
    required: ['speakers', 'tags', 'audience', 'brands', 'chapters', 'pullQuotes', 'article', 'description'],
    properties: {
      speakers: { type: 'array', description: 'Who each transcript label is. Use the names said on tape and the hosts list.', items: { type: 'object', required: ['label', 'name', 'host'], properties: { label: { type: 'string' }, name: { type: 'string' }, role: { type: 'string', description: 'Short, e.g. "Founder, Refined Aesthetics". Omit if not said.' }, bio: { type: 'string', description: 'Guests only: two or three sentences for their guest profile, in third person, built only from what is said on tape (who they are, where they work, what they do, what they spoke about). No facts that are not in the transcript. Omit for hosts or if too little is said.' }, host: { type: 'boolean' } } } },
      tags: { type: 'array', maxItems: 4, items: { type: 'string' }, description: 'From the existing topics list only.' },
      audience: { type: 'array', items: { type: 'string', enum: AUDIENCE } },
      brands: { type: 'array', items: { type: 'string' }, description: 'Partner brands discussed, from the list only.' },
      chapters: { type: 'array', minItems: 3, maxItems: 12, items: { type: 'object', required: ['at', 'title'], properties: { at: { type: 'string', description: 'm:ss or h:mm:ss, a timestamp from the transcript' }, title: { type: 'string', description: 'Plain label, under 60 characters' } } } },
      pullQuotes: { type: 'array', minItems: 1, maxItems: 3, description: 'Best first. Copied exactly from one speaker turn, 12 to 40 words, a line that stands on its own.', items: { type: 'object', required: ['text', 'at'], properties: { text: { type: 'string' }, at: { type: 'string' } } } },
      article: { type: 'array', minItems: 3, maxItems: 6, description: 'A 500 to 900 word write-up a reader would get value from without listening. Sections with plain headings; weave in short verbatim quotes.', items: { type: 'object', required: ['heading', 'paragraphs'], properties: { heading: { type: 'string' }, paragraphs: { type: 'array', items: { type: 'string' } } } } },
      description: { type: 'string', description: 'Search description, under 155 characters, says what the listener learns.' },
    },
  },
}

/** Current Sonnet first; the older id only if the account can't see the new one. ANTHROPIC_MODEL overrides both. */
const MODELS = process.env.ANTHROPIC_MODEL ? [process.env.ANTHROPIC_MODEL] : ['claude-sonnet-5-5', 'claude-sonnet-4-5']

async function draft(ctx: { team: string[]; show: string; hosts: string[]; title: string; summary: string; tags: string[]; brands: string[]; transcript: string }): Promise<Draft> {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error('ANTHROPIC_API_KEY is not set')
  const prompt = `Show: ${ctx.show}
Hosts: ${ctx.hosts.join(', ') || 'unknown'}
Alpha team (if a speaker is one of these people, use the full name exactly as written here): ${ctx.team.join(' | ')}
Episode title: ${ctx.title}
Libsyn summary: ${ctx.summary || '(none)'}
Existing topics: ${ctx.tags.join(' | ')}
Partner brands: ${ctx.brands.join(' | ')}

Transcript (timestamp, speaker label, words):
${ctx.transcript}`
  let r: Response | undefined
  for (const model of MODELS) {
  r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model,
      max_tokens: 8000,
      system: `You prepare podcast episode pages for Alpha Aesthetics Partners' podcast network. Read the whole transcript, then call the episode tool exactly once. Reply with the tool call only, no text.\n\n${VOICE}`,
      tools: [TOOL],
      tool_choice: { type: 'auto' }, // Sonnet 5.5 refuses a forced tool; the system prompt asks for exactly one call
      messages: [{ role: 'user', content: prompt }],
    }),
    signal: AbortSignal.timeout(240_000),
  })
  if (r.status !== 404) break
  }
  if (!r) throw new Error('no model')
  if (!r.ok) throw new Error(`Anthropic ${r.status}: ${(await r.text()).slice(0, 200)}`)
  const j = (await r.json()) as { content: { type: string; input?: Draft }[] }
  const out = j.content.find((c) => c.type === 'tool_use')?.input
  if (!out) throw new Error('No draft returned')
  return out
}

/* ---------- rich text ---------- */

const t = (text: string, format = 0) => ({ type: 'text', text, format, detail: 0, mode: 'normal', style: '', version: 1 })
const block = (type: string, children: unknown[], extra: Record<string, unknown> = {}) => ({ type, children, direction: 'ltr', format: '', indent: 0, version: 1, ...extra })
const root = (children: unknown[]) => ({ root: block('root', children) }) as never

/* ---------- one episode ---------- */

export async function enrichOne(p: Payload, ep: Ep): Promise<string> {
  const show = (typeof ep.show === 'object' ? ep.show : (await p.findByID({ collection: 'shows', id: ep.show, depth: 1 }))) as Show
  const folder = show.drive?.transcripts
  if (!folder) return 'no transcripts folder'
  const file = findTranscript(await files(folder), show, ep)
  if (!file) return 'transcript not in Drive yet'
  const raw = (await download(file.id)).toString('utf8')
  const turns = parseTranscript(raw)
  if (turns.length < 5) return `transcript unreadable (${file.name})`

  const hosts = (show.hosts || []).filter((h) => typeof h === 'object') as { id: number; name: string }[]
  const teamDocs = (await p.find({ collection: 'team', limit: 300, depth: 0, pagination: false, overrideAccess: true })).docs as unknown as { id: number; name: string; title?: string | null; headshot?: number | { id: number } | null }[]
  const [tagDocs, brandDocs] = await Promise.all([
    p.find({ collection: 'tags', limit: 500, depth: 0, pagination: false }),
    p.find({ collection: 'brands', limit: 100, depth: 0, pagination: false, select: { name: true, short: true } as never }),
  ])
  const tags = tagDocs.docs as { id: number; name: string }[]
  const brands = brandDocs.docs as { id: number; name: string; short?: string | null }[]

  const d = await draft({
    team: teamDocs.map((m) => `${m.name}${m.title ? ` (${m.title})` : ''}`),
    show: show.name, hosts: hosts.map((h) => h.name), title: ep.title, summary: ep.summary || '',
    tags: tags.map((x) => x.name), brands: brands.map((b) => b.name),
    transcript: turns.map((x) => `[${x.at}] ${x.who}: ${x.text}`).join('\n'),
  })

  const notes: string[] = [`Transcript: ${file.name}`]
  const data: Record<string, unknown> = {}
  const dur = ep.duration || turns[turns.length - 1].sec + 60

  // people
  const who = new Map(d.speakers.map((s) => [s.label, s.name]))
  if (empty(ep.speakers)) {
    const ids: number[] = []
    for (const s of d.speakers) {
      const host = hosts.find((h) => norm(h.name) === norm(s.name))
      if (host) { ids.push(host.id); continue }
      if (s.host || /^speaker \d+$/i.test(s.name)) continue
      let sp = (await p.find({ collection: 'speakers', where: { name: { equals: s.name } }, limit: 1, depth: 0 })).docs[0] as { id: number; headshot?: unknown } | undefined
      const tm = teamDocs.find((m) => norm(m.name) === norm(s.name))
      if (!sp) sp = (await p.create({ collection: 'speakers', data: { name: s.name, role: tm?.title || s.role || '', slug: slugify(s.name), ...(tm ? { teamMember: tm.id } : {}) } as never })) as { id: number }
      if (!sp.headshot && tm?.headshot) { await p.update({ collection: 'speakers', id: sp.id, data: { headshot: idOf(tm.headshot) } as never }); sp.headshot = idOf(tm.headshot) }
      const fill: Record<string, string> = {}
      const cur = sp as { role?: string | null; bio?: string | null }
      if (!cur.role && s.role) fill.role = noDash(s.role)
      if (!cur.bio && s.bio) fill.bio = noDash(s.bio)
      if (Object.keys(fill).length) { await p.update({ collection: 'speakers', id: sp.id, data: fill as never }); if (fill.bio) notes.push(`Drafted a bio for ${s.name}`) }
      if (!sp.headshot && show.drive?.guests) {
        const h = await headshotFor(p, show.drive.guests, s.name).catch(() => undefined)
        if (h) await p.update({ collection: 'speakers', id: sp.id, data: { headshot: h } as never })
        else notes.push(`No headshot found for ${s.name}`)
      }
      ids.push(sp.id)
    }
    if (ids.length) data.speakers = [...new Set(ids)]
  }

  // topics, audience, brands
  if (empty(ep.tags)) {
    const ids = d.tags.map((n) => tags.find((x) => norm(x.name) === norm(n))?.id).filter(Boolean) as number[]
    const unknown = d.tags.filter((n) => !tags.some((x) => norm(x.name) === norm(n)))
    if (ids.length) data.tags = ids
    if (unknown.length) notes.push(`Suggested topics not added: ${unknown.join(', ')}`)
  }
  if (empty(ep.audience)) { const a = d.audience.filter((x) => AUDIENCE.includes(x)); if (a.length) data.audience = a }
  if (empty(ep.brands)) {
    const ids = d.brands.map((n) => brands.find((b) => norm(b.name) === norm(n) || (b.short && norm(b.short) === norm(n)))?.id).filter(Boolean) as number[]
    if (ids.length) data.brands = [...new Set(ids)]
  }

  // chapters: real timestamps, in order, inside the episode
  if (empty(ep.chapters)) {
    let last = -1
    const ch = d.chapters
      .map((c) => ({ sec: toSec(c.at), title: noDash(c.title).slice(0, 80) }))
      .filter((c) => { const ok = c.sec > last && c.sec < dur; if (ok) last = c.sec; return ok })
    if (ch.length >= 3) { if (ch[0].sec > 0 && ch[0].sec < 90) ch[0].sec = 0; data.chapters = ch.map((c) => ({ at: mmss(c.sec), title: c.title })) }
    else notes.push('Chapters skipped (timestamps did not check out)')
  }

  // pull quotes: verbatim or dropped, timed to the block they sit in
  if (empty(ep.pullQuotes)) {
    const ok = d.pullQuotes.flatMap((q) => { const at = locate(turns, q.text); return at ? [{ text: q.text.trim(), at: at.at }] : [] })
    if (ok.length) data.pullQuotes = ok
    if (ok.length < d.pullQuotes.length) notes.push(`${d.pullQuotes.length - ok.length} pull quote(s) dropped (not word for word)`)
  }

  // write-up: any quoted line must be in the transcript, or its paragraph goes
  if (empty(ep.article)) {
    let dropped = 0
    const kids: unknown[] = []
    for (const s of d.article) {
      const paras = s.paragraphs.map(noDash).filter((para) => {
        const qs = [...para.matchAll(/[“"]([^”"]{12,})[”"]/g)].map((m) => m[1])
        const good = qs.every((q) => locate(turns, q))
        if (!good) dropped++
        return good
      })
      if (!paras.length) continue
      kids.push(block('heading', [t(noDash(s.heading))], { tag: 'h2' }))
      for (const para of paras) kids.push(block('paragraph', [t(para)], { textFormat: 0 }))
    }
    if (kids.length >= 3) data.article = root(kids)
    if (dropped) notes.push(`${dropped} write-up paragraph(s) dropped (a quote was not word for word)`)
  }

  if (!ep.seo?.description && d.description) data.seo = { ...(ep.seo || {}), description: noDash(d.description).slice(0, 160) }

  // the transcript itself, with names
  if (!ep.transcriptRaw) data.transcriptRaw = raw.slice(0, 400_000)
  if (empty(ep.transcript) || rawLabels(ep.transcript)) data.transcript = root(turns.map((x) => block('paragraph', [t(`${who.get(x.who) || x.who} (${x.at}) `, 1), t(x.text)], { textFormat: 0 })))

  await p.update({ collection: 'episodes', id: ep.id, overrideAccess: true, data: { ...data, enrichedAt: new Date().toISOString(), enrichNote: notes.join('\n') } as never })
  return `filled ${Object.keys(data).join(', ') || 'nothing (all fields already set)'}`
}

/** The newest episode still waiting for its fill. Episodes older than ENRICH_DAYS (default 45) are left alone. */
export async function enrichNext(p: Payload): Promise<{ done: boolean; episode?: string; result?: string }> {
  if (!driveReady() || !process.env.ANTHROPIC_API_KEY) return { done: true, result: 'not configured' }
  const since = new Date(Date.now() - Number(process.env.ENRICH_DAYS || 45) * 86400_000).toISOString()
  const shows = (await p.find({ collection: 'shows', limit: 100, depth: 0, where: { 'drive.transcripts': { exists: true } } as never })).docs.map((s) => s.id)
  if (!shows.length) return { done: true, result: 'no show has a transcripts folder' }
  const skip = new Set<number>()
  for (let tries = 0; tries < 10; tries++) {
    const ep = (await p.find({
      collection: 'episodes', limit: 1, depth: 2, sort: '-published',
      where: { and: [{ enrichedAt: { exists: false } }, { published: { greater_than: since } }, { show: { in: shows } }, ...(skip.size ? [{ id: { not_in: [...skip] } }] : [])] } as never,
    })).docs[0] as unknown as Ep | undefined
    if (!ep) return { done: true }
    if (/test episode/i.test(ep.title)) { skip.add(ep.id); continue }
    let result: string
    try { result = await enrichOne(p, ep) } catch (e) {
      // mark it so a broken file or a refused request isn't retried (and paid for) every run; clear "Filled from Drive" to retry
      result = `failed: ${(e as Error).message}`
      await p.update({ collection: 'episodes', id: ep.id, overrideAccess: true, data: { enrichedAt: new Date().toISOString(), enrichNote: `Fill failed: ${(e as Error).message}` } as never })
      p.logger.warn(`enrich: ${ep.title}: ${result}`)
      await slack('alerts', `:rotating_light: *Episode fill failed:* ${ep.title}\n${(e as Error).message}\nClear "Filled from Drive" on the episode to retry.`)
      return { done: false, episode: ep.title, result }
    }
    if (result.startsWith('filled')) {
      p.logger.info(`enrich: ${ep.title}: ${result}`)
      await review(p, ep, result)
      return { done: false, episode: ep.title, result }
    }
    skip.add(ep.id) // no transcript yet: try the next one, and this one again next run
  }
  return { done: true }
}

/** #alpha-site-alerts (kept out of #alpha-site so leads stay visible): what was drafted, what was dropped, and a link to check it. Drafts go live, so someone reads them within a day. */
async function review(p: Payload, ep: Ep, result: string) {
  const fresh = (await p.findByID({ collection: 'episodes', id: ep.id, depth: 0 })) as unknown as { enrichNote?: string | null }
  const site = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
  const show = typeof ep.show === 'object' ? ep.show.name : ''
  await slack('alerts', [
    `:studio_microphone: *New episode filled:* ${show ? show + ' / ' : ''}${ep.title}`,
    result.replace(/^filled /, 'Drafted: '),
    fresh.enrichNote ? fresh.enrichNote.split('\n').map((l) => `> ${l}`).join('\n') : '',
    `<${site}/admin/collections/episodes/${ep.id}|Review in the CMS →>  (quotes are checked word for word; chapters, write-up and guest bios need a read)`,
  ].filter(Boolean).join('\n'))
}

/* ---------- back catalog ---------- */

/** A transcript stored by the backfill still says "Speaker 2"; the write-up pass swaps in names. */
const rawLabels = (rt: unknown) => /"text":"Speaker \d+ \(/.test(JSON.stringify(rt || ''))
const turnsDoc = (turns: Turn[]) => root(turns.map((x) => block('paragraph', [t(`${x.who} (${x.at}) `, 1), t(x.text)], { textFormat: 0 })))

/**
 * Transcripts for every episode that has one in Drive, no API calls: read the file, store it on the page.
 * Episodes stay unfilled otherwise, so the write-up pass still picks them up. Up to `max` per call.
 */
export async function backfillTranscripts(p: Payload, max = 40): Promise<{ stored: number; missing: number; left: boolean }> {
  if (!driveReady()) return { stored: 0, missing: 0, left: false }
  const shows = (await p.find({ collection: 'shows', limit: 100, depth: 1, where: { 'drive.transcripts': { exists: true } } as never })).docs as unknown as Show[]
  let stored = 0, missing = 0
  for (const show of shows) {
    const eps = (await p.find({
      collection: 'episodes', limit: 2000, depth: 0, pagination: false, sort: '-published', overrideAccess: true,
      where: { and: [{ show: { equals: show.id } }, { or: [{ transcriptRaw: { exists: false } }, { transcriptRaw: { equals: '' } }] }] } as never,
      select: { title: true, number: true, transcript: true, show: true } as never,
    })).docs as unknown as Ep[]
    const list = await files(show.drive!.transcripts!)
    for (const ep of eps) {
      if (/test episode/i.test(ep.title)) continue
      if (stored >= max) return { stored, missing, left: true }
      const f = findTranscript(list, show, ep)
      if (!f) { missing++; continue }
      const raw = (await download(f.id)).toString('utf8')
      const turns = parseTranscript(raw)
      if (turns.length < 5) { missing++; continue }
      await p.update({ collection: 'episodes', id: ep.id, overrideAccess: true, data: { transcriptRaw: raw.slice(0, 400_000), ...(empty(ep.transcript) ? { transcript: turnsDoc(turns) } : {}) } as never })
      stored++
    }
  }
  return { stored, missing, left: false }
}

const BACKFILL_DAILY = Number(process.env.BACKFILL_DAILY || 10)

/**
 * Write-ups, guests, chapters and quotes for the back catalog (episodes older than the new-episode window), newest first,
 * at most BACKFILL_DAILY a day. No alert per episode: one Slack summary when the day's batch is done.
 */
export async function backfillNext(p: Payload): Promise<{ done: boolean; episode?: string; result?: string }> {
  if (!driveReady() || !process.env.ANTHROPIC_API_KEY) return { done: true, result: 'not configured' }
  const dayAgo = new Date(Date.now() - 86400_000).toISOString()
  const today = (await p.find({ collection: 'episodes', limit: 100, depth: 1, pagination: false, overrideAccess: true, where: { and: [{ enrichedAt: { greater_than: dayAgo } }, { enrichNote: { like: 'Backfill' } }] } as never, select: { title: true, slug: true, show: true, enrichNote: true } as never })).docs as unknown as { id: number; title: string; enrichNote?: string | null }[]
  if (today.length >= BACKFILL_DAILY) return { done: true, result: `daily batch done (${today.length})` }
  const since = new Date(Date.now() - Number(process.env.ENRICH_DAYS || 45) * 86400_000).toISOString()
  const shows = (await p.find({ collection: 'shows', limit: 100, depth: 0, where: { 'drive.transcripts': { exists: true } } as never })).docs.map((s) => s.id)
  const skip = new Set<number>()
  for (let tries = 0; tries < 10; tries++) {
    const ep = (await p.find({
      collection: 'episodes', limit: 1, depth: 2, sort: '-published', overrideAccess: true,
      where: { and: [{ enrichedAt: { exists: false } }, { published: { less_than_equal: since } }, { show: { in: shows } }, ...(skip.size ? [{ id: { not_in: [...skip] } }] : [])] } as never,
    })).docs[0] as unknown as Ep | undefined
    if (!ep) { await digest(p, today, true); return { done: true, result: 'back catalog done' } }
    if (/test episode/i.test(ep.title)) { skip.add(ep.id); continue }
    let result: string
    try { result = await enrichOne(p, ep) } catch (e) { result = `failed: ${(e as Error).message}` }
    if (result.startsWith('filled') || result.startsWith('failed')) {
      const fresh = (await p.findByID({ collection: 'episodes', id: ep.id, depth: 0, overrideAccess: true })) as unknown as { enrichNote?: string | null }
      await p.update({ collection: 'episodes', id: ep.id, overrideAccess: true, data: { enrichedAt: new Date().toISOString(), enrichNote: `Backfill: ${result.startsWith('failed') ? result : 'drafted'}\n${fresh.enrichNote || ''}`.trim() } as never })
      if (today.length + 1 >= BACKFILL_DAILY) {
        const batch = (await p.find({ collection: 'episodes', limit: 100, depth: 1, pagination: false, overrideAccess: true, where: { and: [{ enrichedAt: { greater_than: dayAgo } }, { enrichNote: { like: 'Backfill' } }] } as never, select: { title: true, show: true, enrichNote: true } as never })).docs as unknown as { id: number; title: string; enrichNote?: string | null; show?: unknown }[]
        await digest(p, batch, false)
      }
      return { done: false, episode: ep.title, result }
    }
    skip.add(ep.id) // no transcript in Drive: leave it for a later run
  }
  return { done: true }
}

async function digest(p: Payload, batch: { id: number; title: string; enrichNote?: string | null; show?: unknown }[], finished: boolean) {
  if (!batch.length) return
  const site = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
  const left = (await p.count({ collection: 'episodes', where: { enrichedAt: { exists: false } } as never })).totalDocs
  const lines = batch.map((e) => {
    const show = e.show && typeof e.show === 'object' ? (e.show as { name?: string }).name + ' / ' : ''
    const bad = /^Backfill: failed/.test(e.enrichNote || '') ? ' :warning: failed, clear "Filled from Drive" to retry' : ''
    return `• <${site}/admin/collections/episodes/${e.id}|${show}${e.title}>${bad}`
  })
  await slack('alerts', [`:books: *Back catalog: ${batch.length} episode${batch.length === 1 ? '' : 's'} written up today*${finished ? ' (the last of them)' : ''}`, ...lines, finished ? 'Every back-catalog episode with a transcript is done.' : `${left} still waiting. Write-ups and guest bios need a read; quotes were checked word for word.`].join('\n'))
}

/** Transcripts folders (Shared drive > Transcripts > one folder per show). Set once, only where empty, so the CMS can change them. */
const FOLDERS: Record<string, string> = {
  'med-spa-marketing-group-chat': '1h1R-BmBWCdappvn5mZwzVBJ56YCNyCL4',
  'operation-med-spa': '18bS3srAEAJR1lYVgWcYRXFcH4cMBh-Bl',
  'the-great-friends-podcast': '1zxS9RhSdcUgNMxdcLE8r9S3A9j4mAe7O',
  'dear-tiffany': '1jx7ndNJygkMniquUtn8-rCJshkGqgeIW',
  'white-coat-entrepreneur': '1vakZfeddOJG9KkhC6KXVNqs8qHxiqv0a',
  'holding-time-back': '1whfKwWfHr7XbdTLuWQkwEwlfz69qAzyh',
}
/**
 * Speakers who are on the Alpha team but were saved before the fill knew the roster (e.g. E091's "Andrea").
 * Full-name match links them; a first name alone links only when exactly one team member has it, and takes the full name.
 * Once linked, the site uses the team headshot, title and profile link.
 */
async function linkTeamSpeakers(p: Payload) {
  const team = (await p.find({ collection: 'team', limit: 300, depth: 0, pagination: false, overrideAccess: true })).docs as unknown as { id: number; name: string; title?: string | null }[]
  const loose = (await p.find({ collection: 'speakers', limit: 2000, depth: 0, pagination: false, overrideAccess: true, where: { teamMember: { exists: false } } as never })).docs as unknown as { id: number; name: string; role?: string | null }[]
  for (const sp of loose) {
    const n = norm(sp.name)
    let tm = team.find((m) => norm(m.name) === n)
    if (!tm && !n.includes(' ')) { const hits = team.filter((m) => norm(m.name).split(' ')[0] === n); if (hits.length === 1) tm = hits[0] }
    if (!tm) continue
    await p.update({ collection: 'speakers', id: sp.id, overrideAccess: true, data: { teamMember: tm.id, name: tm.name, ...(sp.role ? {} : { role: tm.title || '' }) } as never })
    p.logger.info(`speakers: linked ${sp.name} to team member ${tm.name}`)
  }
}

/**
 * Speakers who are partner founders (e.g. Dr. Ed Williams on White Coat Entrepreneur): link them so the site shows the
 * founder headshot and links to the founder page. Matches first + last name, ignoring "Dr.", middle initials, credentials
 * after a comma and short forms (Ed/Edwin). Live, current founders only.
 */
const NICK: Record<string, string> = { ed: 'edwin', eddie: 'edwin', mike: 'michael', chris: 'christopher', liz: 'elizabeth', beth: 'elizabeth', kate: 'katherine', katie: 'katherine', jen: 'jennifer', jenn: 'jennifer', jim: 'james', bob: 'robert', rob: 'robert', bill: 'william', will: 'william', tom: 'thomas', dan: 'daniel', dave: 'david', steve: 'steven', stephen: 'steven', sam: 'samuel', alex: 'alexandra' }
const personKey = (name: string) => {
  const w = norm(name.replace(/,.*$/, '')).replace(/^(dr|doctor) /, '').split(' ').filter((x) => x.length > 1 && !['md', 'facs', 'do', 'rn', 'np', 'pa'].includes(x))
  return w.length < 2 ? '' : `${NICK[w[0]] || w[0]} ${w[w.length - 1]}`
}
async function linkFounderSpeakers(p: Payload) {
  const founders = ((await p.find({ collection: 'founders', limit: 500, depth: 0, pagination: false, overrideAccess: true })).docs as unknown as { id: number; name: string; live?: boolean | null; status?: string | null }[])
    .filter((f) => f.live !== false && f.status !== 'former')
  const loose = (await p.find({ collection: 'speakers', limit: 5000, depth: 0, pagination: false, overrideAccess: true, where: { founder: { exists: false } } as never })).docs as unknown as { id: number; name: string }[]
  for (const sp of loose) {
    const k = personKey(sp.name)
    const f = k ? founders.filter((x) => personKey(x.name) === k) : []
    if (f.length !== 1) continue
    await p.update({ collection: 'speakers', id: sp.id, overrideAccess: true, data: { founder: f[0].id } as never })
    p.logger.info(`speakers: linked ${sp.name} to founder ${f[0].name}`)
  }
}

/**
 * Shows whose host should sit on every episode (the White Coat Entrepreneur is Dr. Ed Williams' show; most of its episodes
 * only list the guest). Sets the show's hosts if empty, then adds the host to each episode's people, after the guests.
 * Matched by name like the founder link, so his founder headshot shows. Adds only; never removes anyone.
 */
const HOST_ON_EVERY: Record<string, string[]> = { 'white-coat-entrepreneur': ['Edwin Williams'] }
async function hostsOnEpisodes(p: Payload) {
  const speakers = (await p.find({ collection: 'speakers', limit: 5000, depth: 0, pagination: false, overrideAccess: true })).docs as unknown as { id: number; name: string }[]
  for (const [slug, names] of Object.entries(HOST_ON_EVERY)) {
    const show = (await p.find({ collection: 'shows', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0] as unknown as { id: number; hosts?: unknown[] | null } | undefined
    if (!show) continue
    const idOf = (x: unknown) => (typeof x === 'object' && x ? (x as { id: number }).id : (x as number))
    let hosts = (show.hosts || []).map(idOf)
    if (!hosts.length) {
      const founders = (await p.find({ collection: 'founders', limit: 500, depth: 0, pagination: false, overrideAccess: true })).docs as unknown as { id: number; name: string }[]
      hosts = []
      for (const n of names) {
        let sp = speakers.find((x) => personKey(x.name) === personKey(n))
        const f = founders.find((x) => personKey(x.name) === personKey(n))
        if (!sp) sp = (await p.create({ collection: 'speakers', overrideAccess: true, data: { name: f?.name || n, slug: slugify(f?.name || n), ...(f ? { founder: f.id } : {}) } as never })) as unknown as { id: number; name: string }
        hosts.push(sp.id)
      }
      await p.update({ collection: 'shows', id: show.id, data: { hosts } as never })
    }
    const eps = (await p.find({ collection: 'episodes', where: { show: { equals: show.id } }, limit: 1000, depth: 0, pagination: false, overrideAccess: true })).docs as unknown as { id: number; speakers?: unknown[] | null }[]
    let n = 0
    for (const e of eps) {
      const cur = (e.speakers || []).map(idOf)
      const add = hosts.filter((h) => !cur.includes(h))
      if (!add.length) continue
      await p.update({ collection: 'episodes', id: e.id, overrideAccess: true, data: { speakers: [...cur, ...add] } as never }); n++
    }
    if (n) p.logger.info(`hosts: added the host to ${n} ${slug} episodes`)
  }
}

/** Shared drive > Episode Guests: one headshot folder for all shows (name files jane-smith.jpg). */
const GUESTS = '1x9_8TWfeh_Y-FtuYmXb9F1rPO5qBdI3J'
export async function seedDriveFolders(p: Payload) {
  await linkTeamSpeakers(p)
  await linkFounderSpeakers(p)
  await hostsOnEpisodes(p)
  // one-time: the first live run (Dec 4) failed every episode on a forced tool_choice; let those retry
  const stuck = await p.find({ collection: 'episodes', limit: 100, depth: 0, overrideAccess: true, where: { or: [{ enrichNote: { like: 'tool_choice' } }, { enrichNote: { like: 'Transcript (source)' } }] } as never })
  for (const e of stuck.docs) await p.update({ collection: 'episodes', id: e.id, overrideAccess: true, data: { enrichedAt: null, enrichNote: null } as never })

  for (const [slug, id] of Object.entries(FOLDERS)) {
    const s = (await p.find({ collection: 'shows', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0] as unknown as Show | undefined
    if (!s) continue
    const drive = { ...(s.drive || {}) }
    if (!drive.transcripts) drive.transcripts = id
    if (!drive.guests) drive.guests = GUESTS
    if (drive.transcripts !== s.drive?.transcripts || drive.guests !== s.drive?.guests) await p.update({ collection: 'shows', id: s.id, data: { drive } as never })
  }
}
