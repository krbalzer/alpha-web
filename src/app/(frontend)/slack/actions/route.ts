import { after } from 'next/server'
import { db } from '@/lib/data'
import { mailReady } from '@/lib/mail'
import { screenLead } from '@/lib/screen'
import { CONCERNS, journeyCard, leadCard, screenedCard, slackSigned } from '@/lib/slack'
import { inviteAction } from '@/lib/invites'
import { reviewAction } from '@/lib/review-alerts'

/**
 * Slack Interactivity URL for the Alpha Site app: Intro call / Pass / Undo on new partner leads in #alpha-site.
 * Every request is checked against SLACK_SIGNING_SECRET; SLACK_APPROVERS (Slack user IDs) limits who may screen.
 */
const reply = (url: string, body: unknown) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null)
const time = (d: Date) => d.toLocaleTimeString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit' })

type Payload = { type: string; user?: { id: string; name?: string; username?: string }; response_url?: string; actions?: { action_id: string; value?: string; block_id?: string }[]; message?: { blocks?: Record<string, unknown>[] } }

export async function POST(req: Request) {
  const raw = await req.text()
  if (!slackSigned(req, raw)) return new Response('bad signature', { status: 401 })
  let pl: Payload
  try { pl = JSON.parse(new URLSearchParams(raw).get('payload') || '') } catch { return new Response('bad payload', { status: 400 }) }
  const a = pl.actions?.[0], url = pl.response_url
  if (pl.type !== 'block_actions' || !a || !url) return new Response('')
  // profile invites: Send profile link / Not on the team / Send all (lib/invites.ts)
  if (a.action_id.startsWith('invite_')) { after(() => inviteAction(a.action_id, a.value || '', url, pl.user?.id || '')); return new Response('') }
  // site review digest: Approve / Skip a proposed change (lib/review-alerts.ts)
  if (a.action_id === 'review_approve' || a.action_id === 'review_skip') { after(async () => reviewAction(await db(), a.action_id, a.value || '', pl.user?.id || '', a.block_id || '', pl.message?.blocks, url)); return new Response('') }
  // a guide tapping a concern on a stage check-in (journeyCard): toggle it on the lead, redraw the card
  if (a.action_id === 'sig') {
    const [lid, key, ix] = (a.value || '').split('|'), concern = CONCERNS.at(Number(ix))
    if (!Number(lid) || !key || !concern) return new Response('')
    after(async () => {
      const p = await db()
      const lead = (await p.findByID({ collection: 'leads', id: Number(lid), depth: 0, overrideAccess: true }).catch(() => null)) as unknown as Parameters<typeof journeyCard>[0] & { signals?: Record<string, string[]> | null } | null
      if (!lead) return
      const sig = { ...(lead.signals || {}) }, cur = sig[key] || []
      sig[key] = cur.includes(concern) ? cur.filter((x) => x !== concern) : [...cur, concern]
      await p.update({ collection: 'leads', id: lead.id, overrideAccess: true, data: { signals: sig } as never })
      // keep the card's own wording: redraw it as the same kind, for the same stage
      const card = key === 'end' ? journeyCard({ ...lead, signals: sig }, 'end') : journeyCard({ ...lead, stage: key, movedTo: lead.stage || '', signals: sig }, 'stage')
      await reply(url, { ...card, replace_original: true })
    })
    return new Response('')
  }
  const id = Number(a.value), to = ({ lead_intro: 'intro', lead_pass: 'pass', lead_undo: 'undo' } as const)[a.action_id as 'lead_intro']
  if (!to || !id) return new Response('')
  const allowed = (process.env.SLACK_APPROVERS || '').split(',').map((x) => x.trim()).filter(Boolean)
  if (allowed.length && !allowed.includes(pl.user?.id || '')) {
    after(() => reply(url, { response_type: 'ephemeral', replace_original: false, text: 'Only New Partnerships can screen web leads.' }))
    return new Response('')
  }
  const by = pl.user?.name || pl.user?.username || 'Slack', origin = new URL(req.url).origin
  // answer Slack inside its 3 seconds; the work runs right after
  after(async () => {
    const p = await db()
    const { lead, note } = await screenLead(p, id, to, by)
    if (!lead) return void reply(url, { response_type: 'ephemeral', replace_original: false, text: note })
    if (note) return void reply(url, { response_type: 'ephemeral', replace_original: false, text: note })
    const card = leadCard(origin, { ...lead, name: lead.name || '', practice: lead.practice || '', phone: lead.phone || '', topic: lead.topic || '', message: lead.message || '', answers: lead.answers || {} })
    const who = `<@${pl.user?.id}>`
    if (to === 'intro') await reply(url, screenedCard(card, `:white_check_mark: *Intro call with Tyler*, by ${who}. <${origin}/partnerships?lead=${id}|Open in Partnerships →>`))
    else if (to === 'pass') await reply(url, mailReady() && lead.passMailAt
      ? screenedCard(card, `:wave: *Passed* by ${who}. Tyler's note goes out around ${time(new Date(lead.passMailAt))}.`, id)
      : screenedCard(card, `:wave: *Passed* by ${who}. No note sent: email isn't connected yet.`, id))
    else await reply(url, { ...card, replace_original: true })
  })
  return new Response('')
}
