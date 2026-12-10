import type { Payload } from 'payload'
import { slack } from './slack'

/**
 * Site review in #alpha-site-alerts (Dec 2026). Every reviewer note is recorded in the CMS (review-notes) and also
 * posted here, so Claude can read the full set from Slack, make the changes, and bring them to Kevin.
 *
 *   :memo:               a reviewer note, with its kind, page, the text they clicked, what they said, and its note #
 *   :white_check_mark:   a page signed off ("Looks good")
 *   :crossed_swords:     two reviewers on the same spot asking for different things (both notes set to Conflict)
 *   :clipboard:          the daily digest: open notes by page, proposed changes, conflicts to settle
 *
 * Kept apart from anything server-only so the build-time seeds can use it too.
 */
const site = () => process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const KIND: Record<string, string> = { wording: 'Wording', fact: 'Wrong fact', missing: 'Missing', remove: 'Remove', design: 'Design', general: 'General', approve: 'Looks good' }
const OPEN = ['new', 'accepted', 'conflict']

type Note = { id: number; path: string; kind: string; quote?: string | null; note?: string | null; suggestion?: string | null; selector?: string | null; device?: string | null; status?: string | null; createdAt?: string; reviewer?: number | { id: number; name: string } | null }
const who = (n: Note) => (n.reviewer && typeof n.reviewer === 'object' ? n.reviewer.name : 'A reviewer')
const rid = (n: Note) => (n.reviewer && typeof n.reviewer === 'object' ? n.reviewer.id : (n.reviewer as number))
const link = (n: Note) => `<${site()}/admin/collections/review-notes/${n.id}|#${n.id}>`
const page = (path: string) => `<${site()}${path}|${path}>`
const quoteOf = (s?: string | null) => (s ? `“${esc(s.slice(0, 220))}${s.length > 220 ? '…' : ''}”` : '')

/** One note in, one post out; then a same-spot check against everyone else's open notes on that page. */
export async function noteAlert(p: Payload, id: number) {
  const n = (await p.findByID({ collection: 'review-notes', id, depth: 1, overrideAccess: true }).catch(() => null)) as unknown as Note | null
  if (!n) return
  if (n.kind === 'approve') {
    await slack('alerts', `:white_check_mark: *${esc(who(n))}* signed off on ${page(n.path)}`)
    return
  }
  const lines = [
    `:memo: *${esc(who(n))}* · ${KIND[n.kind] || n.kind} · ${page(n.path)}${n.device === 'phone' ? ' · on a phone' : ''} · note ${link(n)}`,
    n.quote ? `> On: ${quoteOf(n.quote)}` : '',
    n.note ? `> ${esc(n.note).replace(/\n/g, '\n> ')}` : '',
    n.suggestion ? `> Suggested: ${quoteOf(n.suggestion)}` : '',
  ].filter(Boolean)
  await slack('alerts', lines.join('\n'))

  // same spot, another reviewer, still open: flag both as Conflict when they ask for different things
  if (!n.quote && !n.selector) return
  const others = ((await p.find({ collection: 'review-notes', where: { and: [{ path: { equals: n.path } }, { id: { not_equals: n.id } }, { status: { in: OPEN } }, { kind: { not_equals: 'approve' } }] }, limit: 100, depth: 1, overrideAccess: true })).docs as unknown as Note[])
    .filter((o) => rid(o) !== rid(n) && ((n.selector && o.selector === n.selector) || (n.quote && o.quote === n.quote)))
  const differ = others.filter((o) => (o.suggestion || o.note || '').trim().toLowerCase() !== (n.suggestion || n.note || '').trim().toLowerCase())
  if (!differ.length) return
  for (const x of [n, ...differ]) if (x.status !== 'conflict') await p.update({ collection: 'review-notes', id: x.id, overrideAccess: true, data: { status: 'conflict' } as never })
  await slack('alerts', [
    `:crossed_swords: *Conflict on ${page(n.path)}*${n.quote ? `, ${quoteOf(n.quote)}` : ''}`,
    ...[n, ...differ].map((x) => `• *${esc(who(x))}* (${link(x)}): ${esc((x.suggestion ? `use “${x.suggestion}”` : x.note || '').slice(0, 240))}`),
    'Both are set to Conflict in the CMS until one way is picked.',
  ].join('\n'))
}

/**
 * The daily digest: every open note, grouped by page, read together so changes that pull against each other (even on
 * different spots) are called out, with a proposed change for each note. Drafted by Claude from the notes alone;
 * nothing on the site changes until Kevin approves.
 */
export async function reviewDigest(p: Payload, opts: { force?: boolean } = {}) {
  const h = new Date().getUTCHours()
  if (!opts.force && (h < 14 || h >= 20)) return 'not digest hours' // once a day, morning Pacific, on the 6-hourly sync
  const notes = (await p.find({ collection: 'review-notes', where: { and: [{ status: { in: OPEN } }, { kind: { not_equals: 'approve' } }] }, limit: 1000, depth: 1, overrideAccess: true, sort: 'path' })).docs as unknown as Note[]
  if (!notes.length) return 'no open notes'
  const since = Date.now() - 26 * 3600_000
  const fresh = notes.filter((n) => n.createdAt && Date.parse(n.createdAt) > since).length
  const byPage = new Map<string, Note[]>()
  for (const n of notes) byPage.set(n.path, [...(byPage.get(n.path) || []), n])
  const plan = await draftPlan(notes).catch(() => null)
  const head = `:clipboard: *Site review digest* · ${notes.length} open note${notes.length === 1 ? '' : 's'} on ${byPage.size} page${byPage.size === 1 ? '' : 's'}${fresh ? ` · ${fresh} new since yesterday` : ''}`
  const body = plan
    ? [
        plan.conflicts.length ? `*:crossed_swords: To settle*\n${plan.conflicts.map((c) => `• ${esc(c)}`).join('\n')}` : '',
        `*Proposed changes*\n${plan.changes.map((c) => `• ${c.notes.map((i) => `#${i}`).join(' ')} ${page(c.path)}: ${esc(c.change)}`).join('\n')}`,
        plan.questions.length ? `*Needs a call*\n${plan.questions.map((q) => `• ${esc(q)}`).join('\n')}` : '',
      ]
    : [...byPage].map(([path, ns]) => `*${page(path)}*\n${ns.map((n) => `• ${link(n)} ${esc(who(n))}: ${esc((n.suggestion ? `use “${n.suggestion}”` : n.note || '').slice(0, 200))}${n.status === 'conflict' ? ' :crossed_swords:' : ''}`).join('\n')}`)
  await slack('alerts', [head, ...body.filter(Boolean), '_Nothing changes on the site until Kevin approves._'].join('\n\n').slice(0, 39000))
  return `digest: ${notes.length} notes`
}

type Plan = { changes: { notes: number[]; path: string; change: string }[]; conflicts: string[]; questions: string[] }
async function draftPlan(notes: Note[]): Promise<Plan | null> {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return null
  const list = notes.map((n) => ({ id: n.id, page: n.path, reviewer: who(n), kind: n.kind, on: n.quote || '', note: n.note || '', suggestion: n.suggestion || '', status: n.status }))
  const tool = { name: 'plan', description: 'The review plan.', input_schema: { type: 'object', required: ['changes', 'conflicts', 'questions'], properties: {
    changes: { type: 'array', items: { type: 'object', required: ['notes', 'path', 'change'], properties: { notes: { type: 'array', items: { type: 'number' } }, path: { type: 'string' }, change: { type: 'string', description: 'The edit to make, concrete and short. Group notes that ask for the same thing.' } } } },
    conflicts: { type: 'array', items: { type: 'string' }, description: 'Notes that pull against each other, on the same spot or not (one wants it shorter, another wants more added; two different facts). Name the note numbers and reviewers.' },
    questions: { type: 'array', items: { type: 'string' }, description: 'Notes that need a decision or a fact only Kevin or the reviewer can give.' },
  } } }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: 3000, tools: [tool], tool_choice: { type: 'tool', name: 'plan' },
      system: 'You triage website review notes for Alpha Aesthetics Partners. Every note belongs to exactly one change or question. Never invent facts; a wrong-fact note with no correct fact given is a question. No em dashes.',
      messages: [{ role: 'user', content: JSON.stringify(list) }] }),
    signal: AbortSignal.timeout(50_000),
  })
  if (!r.ok) return null
  const j = (await r.json()) as { content: { type: string; input?: Plan }[] }
  return j.content.find((c) => c.type === 'tool_use')?.input || null
}
