import type { Payload } from 'payload'
import { slack } from './slack'

/**
 * Profile drafts and the review card. Kept apart from lib/invites.ts (server-only) because the build-time seed also
 * drafts and posts for profiles submitted before a feature existed (`payload run` can't load server-only modules).
 *
 * When someone sends their profile, everything a profile needs is drafted from their own answers (bio, one-liner,
 * "where they fit", "ask me about", what they own for a partner) and filled where the profile is still empty. Then
 * #alpha-site gets a card showing all of it, with "Make it live" and "Edit in the CMS".
 */
const site = () => process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const t = (s: string) => ({ type: 'text', text: s, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
export const prose = (ps: string[]) => ({ root: { type: 'root', direction: 'ltr', format: '', indent: 0, version: 1, children: ps.map((x) => ({ type: 'paragraph', direction: 'ltr', format: '', indent: 0, version: 1, textFormat: 0, children: [t(x)] })) } })
const plain = (rt: unknown) => { const out: string[] = []; const walk = (n: any) => { if (n?.type === 'paragraph') out.push((n.children || []).map((c: any) => c.text || '').join('')); (n?.children || []).forEach(walk) }; walk((rt as any)?.root); return out.filter(Boolean) }

export type Draft = { bio: string[]; line: string; fit?: string; ask?: string; owns?: string[]; before?: { org: string; role?: string; years?: string }[] }

/** Everything a profile needs, built only from what they wrote. */
export async function draftBio(name: string, v: Record<string, string>): Promise<Draft | null> {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key || !(v.what || v.before || v.askFor)) return null
  const tool = { name: 'profile', description: 'The profile copy.', input_schema: { type: 'object', required: ['bio', 'line', 'fit', 'ask', 'owns'], properties: {
    bio: { type: 'array', minItems: 1, maxItems: 2, items: { type: 'string' }, description: 'Third person, 2 to 4 sentences each. Only facts they gave.' },
    line: { type: 'string', description: 'What they are to a partner, under 8 words, e.g. "Every partner\'s go-to designer."' },
    fit: { type: 'string', description: 'One sentence, under 14 words, on what they personally do for a new partner, e.g. "Designs the launch assets, from the first ad to the print menu."' },
    ask: { type: 'string', description: 'Ask me about: two to four words, lower case, what people should come to them for, e.g. "the 90-day plan".' },
    owns: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'string' }, description: 'What they own for a partner: 2 to 4 short items, under 6 words each, e.g. "Laptops and logins on day one".' },
    before: { type: 'array', maxItems: 6, description: 'Where they worked before Alpha, one entry per employer, most recent first, from their "Before Alpha" answer only. Company names exactly as they wrote them; role and years only if they gave them, otherwise leave them out.', items: { type: 'object', required: ['org'], properties: { org: { type: 'string' }, role: { type: 'string' }, years: { type: 'string' } } } } } } }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: 1000, tools: [tool], tool_choice: { type: 'auto' },
      system: 'You write team profiles for Alpha Aesthetics Partners. Call the profile tool once, no text. Plain, specific, warm, confident; a sharp editor, not a marketer. No em or en dashes. No invented facts, no stock phrases ("passionate", "dedicated", "elevate", "journey"). Never quote them. Alpha works alongside its partner practices; never write as if serving or answering to them.',
      messages: [{ role: 'user', content: `Name: ${name}\nTitle: ${v.title}\nWhat they do for partners: ${v.what}\nBefore Alpha: ${v.before}\nWhat people come to them for: ${v.askFor}` }] }),
    signal: AbortSignal.timeout(40_000),
  })
  if (!r.ok) return null
  const j = (await r.json()) as { content: { type: string; input?: Draft }[] }
  return j.content.find((c) => c.type === 'tool_use')?.input || null
}

type Team = { id: number; slug?: string | null; background?: unknown[] | null; bio?: unknown; line?: string | null; fitLine?: string | null; askAbout?: string | null; ownsForYou?: { item?: string | null }[] | null; headshot?: unknown; yearbook?: Record<string, unknown> | null; live?: boolean | null; department?: unknown }

/** Their answers and the draft onto the hidden profile, only where the profile is still empty (hand edits always win). */
export async function fillDraft(p: Payload, teamId: number, v: Record<string, any>, draft: Draft | null) {
  const team = (await p.findByID({ collection: 'team', id: teamId, depth: 0, overrideAccess: true })) as unknown as Team
  const yb = team.yearbook || {}
  const fill = (k: string, val: string) => (val && !(yb[k] as string)?.trim() ? { [k]: val } : {})
  const bioEmpty = !JSON.stringify(team.bio || '').includes('"text":"')
  await p.update({ collection: 'team', id: team.id, overrideAccess: true, data: {
    ...(v.title ? { title: v.title } : {}),
    ...(v.photo && !team.headshot ? { headshot: v.photo } : {}),
    ...(draft?.bio?.length && bioEmpty ? { bio: prose(draft.bio) } : {}),
    ...(draft?.line && !team.line ? { line: draft.line } : {}),
    ...(draft?.fit && !team.fitLine ? { fitLine: draft.fit } : {}),
    ...(draft?.ask && !team.askAbout ? { askAbout: draft.ask } : {}),
    ...(draft?.owns?.length && !(team.ownsForYou || []).length ? { ownsForYou: draft.owns.map((item) => ({ item })) } : {}),
    // employers as a list (never their sentence), only while the profile has none
    ...(draft?.before?.length && !(team.background || []).length ? { background: draft.before.map((b) => ({ org: b.org, role: b.role || '', years: b.years || '' })) } : {}),
    yearbook: { ...yb, ...fill('quote', v.ybQuote), ...fill('year', v.classOf), ...fill('hometown', v.hometown), ...fill('coffee', v.coffee), ...fill('animal', v.animal), ...fill('hobbies', v.hobbies), ...(v.ybPhoto && !yb.photo ? { photo: v.ybPhoto } : {}) },
  } as never })
}

/** The card in #alpha-site: everything that will show on their profile, and the buttons to publish or edit it. */
export async function reviewCard(p: Payload, invId: number) {
  const inv = (await p.findByID({ collection: 'profile-invites', id: invId, depth: 1, overrideAccess: true })) as unknown as { id: number; name: string; ybQuote?: string | null; department?: { slug?: string; name?: string } | number | null; team?: number | { id: number } | null }
  const teamId = inv.team && typeof inv.team === 'object' ? inv.team.id : (inv.team as number | null)
  if (!teamId) return
  const tm = (await p.findByID({ collection: 'team', id: teamId, depth: 1, overrideAccess: true })) as unknown as Team & { title?: string; department?: { slug?: string; name?: string } | null; yearbook?: { quote?: string | null; photo?: unknown } | null }
  const dept = tm.department && typeof tm.department === 'object' ? tm.department : null
  const href = dept?.slug && tm.slug ? `/team/${dept.slug}/${tm.slug}` : '/team'
  const owns = (tm.ownsForYou || []).map((o) => o.item).filter(Boolean)
  const bio = plain(tm.bio)
  const field = (k: string, val?: string | null) => `*${k}*\n${val ? esc(val) : '_empty_'}`
  const photo = tm.headshot ? 'their own photo, for now' : '_none yet_'
  await slack('alerts', `${inv.name} filled in their profile. Drafts are ready to review.`, [
    { type: 'section', text: { type: 'mrkdwn', text: `:wave: *${esc(inv.name)} filled in their profile.* Everything below is drafted from their answers and saved on the profile, which stays hidden until you make it live.${dept ? '' : '\n:warning: Set their department on the profile first.'}` } },
    { type: 'section', fields: [
      { type: 'mrkdwn', text: field('Title', tm.title) }, { type: 'mrkdwn', text: field('Team', dept?.name) },
      { type: 'mrkdwn', text: field('One-liner', tm.line) }, { type: 'mrkdwn', text: field('Ask me about', tm.askAbout) },
    ] },
    { type: 'section', text: { type: 'mrkdwn', text: field('Where they fit', tm.fitLine) } },
    { type: 'section', text: { type: 'mrkdwn', text: `*What they own for a partner*\n${owns.length ? owns.map((o) => `• ${esc(o!)}`).join('\n') : '_empty_'}` } },
    { type: 'section', text: { type: 'mrkdwn', text: `*Bio*\n${bio.length ? esc(bio.join('\n\n')).slice(0, 2800) : '_empty_'}` } },
    { type: 'context', elements: [{ type: 'mrkdwn', text: `Yearbook quote (theirs, verbatim): ${tm.yearbook?.quote ? `“${esc(String(tm.yearbook.quote))}”` : '_none_'}  ·  Headshot: ${photo}` }] },
    { type: 'actions', elements: [
      { type: 'button', style: 'primary', text: { type: 'plain_text', text: 'Make it live' }, action_id: 'invite_live', value: JSON.stringify({ team: tm.id, inv: inv.id, n: inv.name, href }) },
      { type: 'button', text: { type: 'plain_text', text: 'Edit in the CMS' }, url: `${site()}/admin/collections/team/${tm.id}`, action_id: 'invite_open' },
      { type: 'button', text: { type: 'plain_text', text: 'Their answers' }, url: `${site()}/admin/collections/profile-invites/${inv.id}`, action_id: 'invite_open_answers' },
    ] },
  ])
}

/**
 * Profiles sent before the full draft existed (Eric Herrera, Dec 8): draft the rest from their saved answers and post
 * the card. Runs in prebuild; once "ask me about" is filled it leaves the profile alone.
 */
export async function redraftSubmitted(p: Payload) {
  const invs = (await p.find({ collection: 'profile-invites', where: { status: { equals: 'submitted' } }, limit: 100, depth: 1, overrideAccess: true })).docs as unknown as { id: number; name: string; title?: string | null; what?: string | null; before?: string | null; askFor?: string | null; team?: Team | number | null }[]
  for (const inv of invs) {
    const team = inv.team && typeof inv.team === 'object' ? inv.team : null
    if (!team || team.live || team.askAbout) continue
    const draft = await draftBio(inv.name, { title: inv.title || '', what: inv.what || '', before: inv.before || '', askFor: inv.askFor || '' }).catch(() => null)
    if (!draft) continue
    await fillDraft(p, team.id, {}, draft)
    await reviewCard(p, inv.id)
    p.logger.info(`invites: drafted ${inv.name}'s profile`)
  }
}
