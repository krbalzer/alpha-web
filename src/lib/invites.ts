import 'server-only'
import type { Payload } from 'payload'
import { db } from './data'
import { slack } from './slack'

/**
 * Team profile invites (src/collections/invites.ts): the personal link page, saving answers onto the hidden team
 * profile, the bio draft, and the Slack nudges. The token is the only key, so nothing here trusts anything else.
 */
type Invite = {
  id: number; name: string; title?: string | null; token: string; status?: string | null; openedAt?: string | null; createdAt: string; nudgedAt?: string | null
  department?: { id: number; name: string } | number | null; team?: { id: number; bio?: unknown; line?: string | null; headshot?: unknown; yearbook?: Record<string, unknown> | null } | number | null
  what?: string | null; before?: string | null; askFor?: string | null; classOf?: string | null; ybQuote?: string | null; hometown?: string | null; coffee?: string | null; animal?: string | null; hobbies?: string | null
  ybPhoto?: { url?: string | null } | number | null; photo?: { url?: string | null } | number | null
}
const site = () => process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')

export async function findInvite(token: string): Promise<Invite | null> {
  if (!/^[\w-]{16,40}$/.test(token)) return null
  const p = await db()
  return ((await p.find({ collection: 'profile-invites', where: { token: { equals: token } }, limit: 1, depth: 1, overrideAccess: true })).docs[0] as unknown as Invite) || null
}

/** What the page shows: their prefilled details and anything they already sent. */
export async function openInvite(token: string) {
  const inv = await findInvite(token)
  if (!inv) return null
  if (!inv.openedAt) {
    const p = await db()
    await p.update({ collection: 'profile-invites', id: inv.id, overrideAccess: true, data: { openedAt: new Date().toISOString(), ...(inv.status === 'sent' ? { status: 'opened' } : {}) } as never })
  }
  const img = (m: Invite['photo']) => (m && typeof m === 'object' ? m.url || '' : '')
  return {
    first: inv.name.split(' ')[0], name: inv.name, title: inv.title || '', dept: inv.department && typeof inv.department === 'object' ? inv.department.name : '',
    done: inv.status === 'submitted' || inv.status === 'live',
    v: { what: inv.what || '', before: inv.before || '', askFor: inv.askFor || '', classOf: inv.classOf || '', ybQuote: inv.ybQuote || '', hometown: inv.hometown || '', coffee: inv.coffee || '', animal: inv.animal || '', hobbies: inv.hobbies || '' },
    ybPhoto: img(inv.ybPhoto), photo: img(inv.photo),
  }
}

const TEXT = ['title', 'what', 'before', 'askFor', 'classOf', 'ybQuote', 'hometown', 'coffee', 'animal', 'hobbies'] as const
const clip = (s: FormDataEntryValue | null, n = 600) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '')

async function upload(p: Payload, f: FormDataEntryValue | null, alt: string, name: string) {
  if (!f || typeof f === 'string' || !f.size) return undefined
  if (f.size > 4_000_000 || !/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type)) throw new Error('Photos need to be a JPG or PNG under 4 MB.')
  const data = Buffer.from(await f.arrayBuffer())
  return (await p.create({ collection: 'media', overrideAccess: true, data: { alt } as never, file: { data, mimetype: f.type, name: `${name}-${Date.now()}.${f.type.split('/')[1].replace('jpeg', 'jpg')}`, size: data.length } })).id as number
}

/** Saves their answers onto the invite, then onto the hidden profile (only where the profile is still empty). */
export async function submitInvite(token: string, form: FormData) {
  const inv = await findInvite(token)
  if (!inv) return { ok: false, error: 'This link has expired.' }
  if (form.get('company')) return { ok: true } // honeypot
  const p = await db()
  const slug = inv.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const v = Object.fromEntries(TEXT.map((k) => [k, clip(form.get(k))])) as Record<(typeof TEXT)[number], string>
  const ybPhoto = await upload(p, form.get('ybPhoto'), `${inv.name}, yearbook photo`, `${slug}-yearbook`)
  const photo = await upload(p, form.get('photo'), inv.name, `${slug}-photo`)
  const draft = await draftBio(inv.name, v).catch(() => null)
  await p.update({ collection: 'profile-invites', id: inv.id, overrideAccess: true, data: {
    ...v, title: v.title || inv.title, ...(ybPhoto ? { ybPhoto } : {}), ...(photo ? { photo } : {}),
    ...(draft ? { bioDraft: draft.bio.join('\n\n') } : {}), status: inv.status === 'live' ? 'live' : 'submitted', submittedAt: new Date().toISOString(),
  } as never })
  const team = inv.team && typeof inv.team === 'object' ? inv.team : null
  if (team) {
    const yb = team.yearbook || {}
    const fill = (k: string, val: string) => (val && !(yb[k] as string)?.trim() ? { [k]: val } : {})
    const bioEmpty = !JSON.stringify(team.bio || '').includes('"text":"')
    await p.update({ collection: 'team', id: team.id, overrideAccess: true, data: {
      ...(v.title ? { title: v.title } : {}),
      ...(photo && !team.headshot ? { headshot: photo } : {}),
      ...(draft && bioEmpty ? { bio: prose(draft.bio) } : {}),
      ...(draft?.line && !team.line ? { line: draft.line } : {}),
      ...(v.before ? { background: [{ org: v.before, role: '', years: '' }] } : {}),
      yearbook: { ...yb, ...fill('quote', v.ybQuote), ...fill('year', v.classOf), ...fill('hometown', v.hometown), ...fill('coffee', v.coffee), ...fill('animal', v.animal), ...fill('hobbies', v.hobbies), ...(ybPhoto && !yb.photo ? { photo: ybPhoto } : {}) },
    } as never })
  }
  await slack('site', `:wave: *${inv.name} filled in their profile.* It's hidden until you turn on "Live": <${site()}/admin/collections/team/${team?.id ?? ''}|their profile> · <${site()}/admin/collections/profile-invites/${inv.id}|their answers>`)
  return { ok: true }
}

const t = (s: string) => ({ type: 'text', text: s, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const prose = (ps: string[]) => ({ root: { type: 'root', direction: 'ltr', format: '', indent: 0, version: 1, children: ps.map((x) => ({ type: 'paragraph', direction: 'ltr', format: '', indent: 0, version: 1, textFormat: 0, children: [t(x)] })) } })

/** A two-paragraph bio and a one-line hero statement, built only from what they wrote. */
async function draftBio(name: string, v: Record<string, string>): Promise<{ bio: string[]; line: string } | null> {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key || !(v.what || v.before || v.askFor)) return null
  const tool = { name: 'profile', description: 'The profile copy.', input_schema: { type: 'object', required: ['bio', 'line'], properties: {
    bio: { type: 'array', minItems: 1, maxItems: 2, items: { type: 'string' }, description: 'Third person, 2 to 4 sentences each. Only facts they gave.' },
    line: { type: 'string', description: 'What they are to a partner, under 8 words, e.g. "Every partner\'s go-to designer."' } } } }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: 800, tools: [tool], tool_choice: { type: 'auto' },
      system: 'You write team profiles for Alpha Aesthetics Partners. Call the profile tool once, no text. Plain, specific, warm, confident; a sharp editor, not a marketer. No em or en dashes. No invented facts, no stock phrases ("passionate", "dedicated", "elevate", "journey"). Never quote them.',
      messages: [{ role: 'user', content: `Name: ${name}\nTitle: ${v.title}\nWhat they do for partners: ${v.what}\nBefore Alpha: ${v.before}\nWhat people come to them for: ${v.askFor}` }] }),
    signal: AbortSignal.timeout(40_000),
  })
  if (!r.ok) return null
  const j = (await r.json()) as { content: { type: string; input?: { bio: string[]; line: string } }[] }
  return j.content.find((c) => c.type === 'tool_use')?.input || null
}

/** Once a day at most per person: Slack is told who hasn't finished after three days. */
export async function nudgeInvites(p: Payload) {
  const ago = new Date(Date.now() - 3 * 86400_000).toISOString()
  const late = (await p.find({ collection: 'profile-invites', limit: 100, depth: 0, overrideAccess: true, where: { and: [{ status: { in: ['sent', 'opened'] } }, { createdAt: { less_than: ago } }, { or: [{ nudgedAt: { exists: false } }, { nudgedAt: { less_than: ago } }] }] } as never })).docs as unknown as Invite[]
  if (!late.length) return 0
  await slack('site', [`:hourglass_flowing_sand: *Still waiting on ${late.length} team profile${late.length === 1 ? '' : 's'}*`, ...late.map((x) => `• ${x.name}: ${x.status === 'opened' ? 'opened their link, not finished' : 'hasn\'t opened their link'} (<${site()}/admin/collections/profile-invites/${x.id}|link>)`), 'Their link is on the invite; a nudge in Slack usually does it.'].join('\n'))
  for (const x of late) await p.update({ collection: 'profile-invites', id: x.id, overrideAccess: true, data: { nudgedAt: new Date().toISOString() } as never })
  return late.length
}
