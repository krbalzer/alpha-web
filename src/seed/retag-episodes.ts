/**
 * Topic, audience and path audit from the transcripts (Dec 2026). The old tags came over from Webflow and were
 * applied in bulk (Front desk on a third of the catalog, partner stories never tagged for partnering), so every
 * episode with a transcript is read once and tagged again: up to 3 topics, its main audiences, and the
 * "Start with a path" chips it belongs on. What it replaced is kept on the episode (Tags before the audit), and a
 * Slack summary goes out when the catalog is done. New episodes go through it once their transcript arrives.
 * Called by /api/cron/retag until done.
 */
import type { Payload } from 'payload'
import { slack } from '@/lib/slack'

export const PATHS = {
  ownership: 'New to ownership: practical lessons for someone who recently opened or bought a practice, or is about to: running the business, money, hiring, systems, the mistakes to skip.',
  'front-desk': 'Train your front desk: an episode a manager would hand to front desk staff and patient coordinators: phones, booking, consults and conversion at the desk, the patient experience from first call to checkout.',
  partnering: 'Thinking about partnering: for an owner weighing a partnership, private equity or selling: how deals work, what changes and what does not, and partner founders on why they joined Alpha and what happened after.',
  marketing: 'Marketing that books: marketing that turns into booked appointments: social, paid ads, content, SEO, email and text, launches, reviews, and turning attention into consults.',
} as const
export type PathKey = keyof typeof PATHS
/** Shows that never appear under a starter path: Dear Tiffany is human stories, not practice playbooks. */
export const NO_PATH_SHOWS = ['dear-tiffany']

const TOPICS: Record<string, string> = {
  Leadership: 'running and growing a team: hiring, managing, accountability, decisions',
  Clinical: 'treatments, techniques, products, safety and outcomes',
  'Cosmetic surgery': 'surgical procedures and surgical practice',
  Culture: 'team culture, values, retention, how people feel at work',
  Financials: 'money: pricing, margins, P&L, cash, valuation, buying or selling a practice',
  Growth: 'expanding: new locations, new services, scaling the business',
  KPIs: 'specific metrics and how to track them',
  Marketing: 'getting patients: social, ads, content, brand, SEO, email and text',
  'Private equity': 'private equity, M&A, partnering or selling a practice',
  'Public speaking': 'speaking, stages, presenting',
  Sales: 'consults, conversion, selling treatments and packages',
  Technology: 'software, EMR, AI, tools',
  Entertainment: 'personal stories and fun, little practical business content',
}
const AUDIENCE: Record<string, string> = {
  owners: 'practice owners and founders',
  directors: 'directors and managers who run operations',
  providers: 'injectors, nurses, NPs, PAs and physicians',
  'front-desk': 'front desk staff and patient coordinators',
  marketers: 'people who market a practice',
  patients: 'patients and consumers deciding on treatment',
}

const TOOL = {
  name: 'tags',
  description: 'How this episode is tagged on the podcasts page.',
  input_schema: {
    type: 'object',
    required: ['topics', 'audience', 'paths', 'why'],
    properties: {
      topics: { type: 'array', minItems: 1, maxItems: 3, items: { type: 'string', enum: Object.keys(TOPICS) }, description: 'What the episode is substantially about, most important first. Not passing mentions.' },
      audience: { type: 'array', minItems: 1, maxItems: 3, items: { type: 'string', enum: Object.keys(AUDIENCE) }, description: 'Who gets the most practical value from it, most important first. Usually one or two.' },
      paths: { type: 'array', maxItems: 2, items: { type: 'string', enum: Object.keys(PATHS) }, description: 'Only paths a listener chasing that path would be glad they played this for. Most episodes get none or one.' },
      why: { type: 'string', description: 'One short line: what the episode is mostly about.' },
    },
  },
}
const MODELS = process.env.ANTHROPIC_MODEL ? [process.env.ANTHROPIC_MODEL] : ['claude-sonnet-5-5', 'claude-sonnet-4-5']

/** Transcript without timestamps, trimmed to about 30k tokens: the start and the end, where a show frames its topic. */
const compact = (raw: string) => {
  const t = raw.replace(/\r/g, '').replace(/^\s*\\?\[\d{1,2}:\d{2}(?::\d{2})?\\?\]\s*/gm, '').replace(/\n{2,}/g, '\n').trim()
  return t.length > 120_000 ? t.slice(0, 90_000) + '\n[…]\n' + t.slice(-30_000) : t
}

async function classify(show: string, title: string, transcript: string) {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error('ANTHROPIC_API_KEY is not set')
  const system = `You tag episodes of Alpha Aesthetics Partners' podcast network for its podcasts page, where people filter by topic, by who it is for, and by four starter paths. Read the transcript, then call the tags tool exactly once, with no text.
Be strict: tag what the episode is substantially about and who would get real value, not everything it touches.

Topics:
${Object.entries(TOPICS).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

Audience:
${Object.entries(AUDIENCE).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

Paths:
${Object.entries(PATHS).map(([k, v]) => `- ${k}: ${v}`).join('\n')}`
  let r: Response | undefined
  for (const model of MODELS) {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: 600, system, tools: [TOOL], tool_choice: { type: 'auto' },
        messages: [{ role: 'user', content: `Show: ${show}\nEpisode: ${title}\n\nTranscript:\n${transcript}` }] }),
      signal: AbortSignal.timeout(90_000),
    })
    if (r.status !== 404) break
  }
  if (!r) throw new Error('no model')
  if (!r.ok) throw new Error(`Anthropic ${r.status}: ${(await r.text()).slice(0, 200)}`)
  const j = (await r.json()) as { content: { type: string; input?: { topics: string[]; audience: string[]; paths: string[]; why: string } }[] }
  const out = j.content.find((c) => c.type === 'tool_use')?.input
  if (!out) throw new Error('No tags returned')
  return out
}

type Ep = { id: number; title: string; show?: { name?: string; slug?: string } | number | null; transcriptRaw?: string | null; tags?: ({ name?: string } | number)[] | null; audience?: string[] | null; paths?: string[] | null }

/** A few episodes per call (about four minutes of work), newest first. */
export async function retagNext(p: Payload): Promise<{ done: boolean; tagged: number; left: number; failed?: string[] }> {
  if (!process.env.ANTHROPIC_API_KEY) return { done: true, tagged: 0, left: 0 }
  const todo = { and: [{ retaggedAt: { exists: false } }, { transcriptRaw: { exists: true } }, { transcriptRaw: { not_equals: '' } }] }
  const tags = (await p.find({ collection: 'tags', limit: 500, depth: 0, pagination: false })).docs as { id: number; name: string }[]
  const tagId = (n: string) => tags.find((t) => t.name.toLowerCase() === n.toLowerCase())?.id
  const start = Date.now(), failed: string[] = [], skip: number[] = []
  let tagged = 0
  while (Date.now() - start < 200_000) {
    const ep = (await p.find({ collection: 'episodes', limit: 1, depth: 1, sort: '-published', overrideAccess: true,
      where: (skip.length ? { and: [...todo.and, { id: { not_in: skip } }] } : todo) as never })).docs[0] as unknown as Ep | undefined
    if (!ep) break
    try {
      const t = await classify(typeof ep.show === 'object' && ep.show ? ep.show.name || '' : '', ep.title, compact(ep.transcriptRaw || ''))
      const before = { topics: (ep.tags || []).map((x) => (typeof x === 'object' ? x.name : x)), audience: ep.audience || [], paths: ep.paths || [] }
      await p.update({ collection: 'episodes', id: ep.id, overrideAccess: true, data: {
        tags: t.topics.map(tagId).filter(Boolean), audience: t.audience.filter((a) => a in AUDIENCE),
        paths: typeof ep.show === 'object' && ep.show?.slug && NO_PATH_SHOWS.includes(ep.show.slug) ? [] : t.paths.filter((x) => x in PATHS),
        tagsBefore: before, retaggedAt: new Date().toISOString(),
      } as never })
      tagged++
    } catch (e) { failed.push(`${ep.title}: ${(e as Error).message}`); skip.push(ep.id) }
  }
  const left = (await p.count({ collection: 'episodes', where: todo as never })).totalDocs
  if (!left && tagged) await summary(p)
  if (failed.length) await slack('alerts', [`:warning: *Episode tag audit: ${failed.length} failed* (they're retried next run)`, ...failed.map((f) => `• ${f}`)].join('\n'))
  return { done: left === 0 || (tagged === 0 && failed.length > 0), tagged, left, ...(failed.length ? { failed } : {}) }
}

async function summary(p: Payload) {
  const eps = (await p.find({ collection: 'episodes', limit: 10000, depth: 0, pagination: false, overrideAccess: true, where: { retaggedAt: { exists: true } } as never, select: { paths: true, audience: true } as never })).docs as unknown as { paths?: string[] | null; audience?: string[] | null }[]
  const n = (k: string) => eps.filter((e) => (e.paths || []).includes(k)).length
  const fd = eps.filter((e) => (e.audience || []).includes('front-desk')).length
  await slack('alerts', [`:label: *Episode tag audit done: ${eps.length} episodes re-tagged from their transcripts*`,
    ...Object.entries(PATHS).map(([k, v]) => `• ${v.split(':')[0]}: ${n(k)}`),
    `• Front desk audience: ${fd} (was 112)`, 'Each episode keeps its old tags under "Tags before the audit". Clear "Re-tagged" on an episode to run it again.'].join('\n'))
}
