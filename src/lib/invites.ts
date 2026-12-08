import 'server-only'
import type { Payload } from 'payload'
import { db } from './data'
import { slack, slackApi } from './slack'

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
  await slack('site', `:wave: *${inv.name} filled in their profile.* It's hidden until you turn on "Live": <${site()}/admin/collections/team/${team?.id ?? ''}|their profile> · <${site()}/admin/collections/profile-invites/${inv.id}|their answers>${inv.department ? '' : '\nSet their department on the profile first.'}`)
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

/* ---------- Slack: joining, sending, nudging ---------- */

const SSO_DOMAIN = /@partnerwithalpha\.com$/i
const linkOf = (token: string) => `${site()}/team/hello/${token}`
const first = (name: string) => name.split(' ')[0]
const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The DM from the Alpha Site app with their personal link. */
export async function sendInvite(p: Payload, id: number): Promise<string> {
  const inv = (await p.findByID({ collection: 'profile-invites', id, depth: 0, overrideAccess: true }).catch(() => null)) as unknown as Invite & { slackUser?: string | null } | null
  if (!inv) return 'invite not found'
  if (!inv.slackUser) return `${inv.name} has no Slack user ID`
  const name = esc(first(inv.name)), link = linkOf(inv.token)
  const r = await slackApi('chat.postMessage', { channel: inv.slackUser, unfurl_links: false, text: `Hey ${first(inv.name)}! You're getting your own profile on the new Alpha site. About 5 minutes on your phone: ${link}`, blocks: [
    { type: 'section', text: { type: 'mrkdwn', text: `Hey ${name}! :wave:\n\nThe new Alpha site launches January 4, and every SSO team member gets their own profile page. Partners and the practices thinking about joining will see the people behind the support, so we want you on it.\n\nIt takes about 5 minutes on your phone:` } },
    { type: 'section', text: { type: 'mrkdwn', text: `*1. Your work.* Three quick questions about what you do. We turn your answers into your bio, so you don't have to write one.\n*2. A photo.* A temporary one from your camera roll is fine for now.\n*3. The yearbook.* Your high school photo, your senior quote, and a few fun facts. This is the best part of the page, so go dig through the archives :smile:` } },
    { type: 'actions', elements: [{ type: 'button', style: 'primary', text: { type: 'plain_text', text: 'Start my profile' }, url: link, action_id: 'invite_open' }] },
    { type: 'context', elements: [{ type: 'mrkdwn', text: `Nothing goes live until we've reviewed it. You can come back and change an answer anytime with the same link. Questions? Message Kevin.` }] },
  ] })
  if (!r) return 'SLACK_BOT_TOKEN is not set'
  if (!r.ok) return `Slack said ${r.error}`
  await p.update({ collection: 'profile-invites', id, overrideAccess: true, data: { sentAt: new Date().toISOString(), ...(inv.status === 'new' || !inv.status ? { status: 'sent' } : {}) } as never })
  return ''
}

type SlackUser = { id: string; deleted?: boolean; is_bot?: boolean; is_restricted?: boolean; is_ultra_restricted?: boolean; real_name?: string; profile?: { email?: string; title?: string; real_name?: string } }

/** Someone joined Slack: if they're on the SSO team (company email, full member) and not on the site yet, ask in #alpha-site. */
export async function handleJoin(u: SlackUser) {
  if (!u?.id || u.deleted || u.is_bot || u.is_restricted || u.is_ultra_restricted) return
  if (!SSO_DOMAIN.test(u.profile?.email || '')) return // partner staff and guests use their own domains
  const name = (u.profile?.real_name || u.real_name || '').trim(), title = (u.profile?.title || '').trim()
  if (!name) return
  const p = await db()
  if ((await p.count({ collection: 'profile-invites', where: { or: [{ slackUser: { equals: u.id } }, { name: { equals: name } }] } as never, overrideAccess: true })).totalDocs) return
  if ((await p.count({ collection: 'team', where: { and: [{ name: { equals: name } }, { live: { equals: true } }] }, overrideAccess: true })).totalDocs) return
  const value = JSON.stringify({ u: u.id, n: name, t: title }).slice(0, 1900)
  await slack('site', `${name} joined Slack. Send them their team page link?`, [
    { type: 'section', text: { type: 'mrkdwn', text: `:wave: *${esc(name)}* joined Slack${title ? `, ${esc(title)}` : ''}.\nSend them their team page profile link? (Contractors and partner staff: skip.)` } },
    { type: 'actions', block_id: 'invite', elements: [
      { type: 'button', style: 'primary', text: { type: 'plain_text', text: 'Send profile link' }, action_id: 'invite_send', value },
      { type: 'button', text: { type: 'plain_text', text: 'Not on the team page' }, action_id: 'invite_skip', value },
    ] },
  ])
}

const reply = (url: string, body: unknown) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null)
const done = (url: string, text: string) => reply(url, { replace_original: true, text, blocks: [{ type: 'section', text: { type: 'mrkdwn', text } }] })

/** Buttons from the join card and the one-time "send all" card. */
export async function inviteAction(action: string, value: string, url: string, by: string) {
  const p = await db()
  if (action === 'invite_open') return
  if (action === 'invite_skip') { const v = JSON.parse(value || '{}'); return void done(url, `${esc(v.n || 'They')} won't get a team page profile (<@${by}>).`) }
  if (action === 'invite_send') {
    const v = JSON.parse(value || '{}') as { u: string; n: string; t: string }
    const have = (await p.find({ collection: 'profile-invites', where: { slackUser: { equals: v.u } } as never, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number } | undefined
    const id = have?.id ?? ((await p.create({ collection: 'profile-invites', overrideAccess: true, data: { name: v.n, title: v.t, slackUser: v.u } as never })) as unknown as { id: number }).id
    const err = await sendInvite(p, id)
    return void done(url, err ? `:warning: Couldn't DM ${esc(v.n)}: ${err}. Their link is on the <${site()}/admin/collections/profile-invites/${id}|invite>.` : `:white_check_mark: ${esc(v.n)} got their profile link (<@${by}>). Set their department on the <${site()}/admin/collections/profile-invites/${id}|invite>.`)
  }
  if (action === 'invite_send_all') {
    const ids = value.split(',').map(Number).filter(Boolean), out: string[] = []
    for (const id of ids) { const err = await sendInvite(p, id); if (err) out.push(err) }
    return void done(url, `:white_check_mark: ${ids.length - out.length} profile links sent (<@${by}>).${out.length ? `\n:warning: ${out.join('; ')}` : ''}`)
  }
}

/** One card to send the links for invites made by hand or by the seed (each has a Slack user ID, none sent yet). */
export async function offerSendAll(p: Payload, names?: string[]) {
  const ready = (await p.find({ collection: 'profile-invites', limit: 100, depth: 0, overrideAccess: true, where: { and: [{ status: { equals: 'new' } }, { slackUser: { exists: true } }, ...(names ? [{ name: { in: names } }] : [])] } as never })).docs as unknown as Invite[]
  if (!ready.length) return
  const ok = await slack('site', `${ready.length} team members are ready for their profile links`, [
    { type: 'section', text: { type: 'mrkdwn', text: `:wave: *${ready.length} team members aren't on the team page yet:* ${ready.map((x) => esc(x.name)).join(', ')}.\nSend each of them their profile link as a DM from the Alpha Site app?` } },
    { type: 'actions', block_id: 'invite_all', elements: [{ type: 'button', style: 'primary', text: { type: 'plain_text', text: `Send all ${ready.length} links` }, action_id: 'invite_send_all', value: ready.map((x) => x.id).join(',') }] },
  ])
  console.log(ok ? `invites: send card posted for ${ready.length}` : 'invites: send card could not post (check SLACK_WEBHOOK_SITE / SLACK_BOT_TOKEN)')
}

/** A friendly reminder DM after three days, twice at most; then #alpha-site hears who is still out. */
export async function nudgeInvites(p: Payload) {
  const ago = new Date(Date.now() - 3 * 86400_000).toISOString()
  const late = (await p.find({ collection: 'profile-invites', limit: 100, depth: 0, overrideAccess: true, where: { and: [{ status: { in: ['sent', 'opened'] } }, { sentAt: { less_than: ago } }, { or: [{ nudgedAt: { exists: false } }, { nudgedAt: { less_than: ago } }] }] } as never })).docs as unknown as (Invite & { slackUser?: string | null; nudges?: number | null })[]
  const stuck: string[] = []
  for (const x of late) {
    if ((x.nudges || 0) >= 2 || !x.slackUser) { stuck.push(x.name); continue }
    await slackApi('chat.postMessage', { channel: x.slackUser, unfurl_links: false, text: `Quick reminder, ${first(x.name)}: your profile on the new Alpha site is still waiting for you. Five minutes on your phone, and the yearbook part is fun, promise: ${linkOf(x.token)}` })
    await p.update({ collection: 'profile-invites', id: x.id, overrideAccess: true, data: { nudgedAt: new Date().toISOString(), nudges: (x.nudges || 0) + 1 } as never })
  }
  if (stuck.length) {
    await slack('site', `:hourglass_flowing_sand: *Still no profile from:* ${stuck.join(', ')}. They've had two reminders; a nudge from you usually does it.`)
    for (const x of late.filter((y) => stuck.includes(y.name))) await p.update({ collection: 'profile-invites', id: x.id, overrideAccess: true, data: { nudgedAt: new Date().toISOString() } as never })
  }
  return late.length
}
