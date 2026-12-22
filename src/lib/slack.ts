import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Posts to the Alpha Site Slack app's two incoming webhooks (Vercel env, Production only):
 *   SLACK_WEBHOOK_SITE    #alpha-site         new leads, the weekly report
 *   SLACK_WEBHOOK_ALERTS  #alpha-site-alerts  episode fills (:studio_microphone:), outages and failed jobs (:rotating_light:)
 *   SLACK_NP_WEBHOOK_URL  #np-pipeline        portal activity (falls back to #alpha-site until it's set)
 *   (no webhook)          #alpha-site-inquiries  "Something else" messages; the bot posts, so the app must be in that channel
 * Never throws: a Slack hiccup must not break a form submit or a job.
 * Partner leads carry Intro call / Pass buttons. Clicks come back to /slack/actions (the app's Interactivity URL),
 * signed with SLACK_SIGNING_SECRET. SLACK_APPROVERS (comma-separated Slack user IDs) limits who can screen.
 */
type Channel = 'site' | 'alerts' | 'np' | 'inquiries'
type Block = Record<string, unknown>

/** The bot posts here when a webhook is missing or revoked (reinstalling the app with "Revoke all tokens" kills the old webhooks). */
const CHANNEL_IDS: Record<Channel, string> = { site: 'C0CP121FQ7J', alerts: 'C0CNABZPW92', np: 'C0CP121FQ7J', inquiries: 'C0CUT36644C' }

export async function slack(channel: Channel, text: string, blocks?: Block[]): Promise<boolean> {
  const url = channel === 'inquiries' ? '' : channel === 'alerts' ? process.env.SLACK_WEBHOOK_ALERTS : channel === 'np' ? process.env.SLACK_NP_WEBHOOK_URL || process.env.SLACK_WEBHOOK_SITE : process.env.SLACK_WEBHOOK_SITE
  if (url) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(blocks ? { text, blocks } : { text }) })
      if (r.ok) return true
      console.warn(`slack: ${channel} webhook answered ${r.status}, trying the bot`)
    } catch {}
  }
  const r = await slackApi('chat.postMessage', { channel: CHANNEL_IDS[channel], text, unfurl_links: false, ...(blocks ? { blocks } : {}) })
  if (r && !r.ok) console.warn(`slack: bot post to ${channel} failed: ${r.error}`)
  return !!r?.ok
}

/** A request really from Slack: signed with SLACK_SIGNING_SECRET, within five minutes. */
export function slackSigned(req: Request, raw: string) {
  const secret = process.env.SLACK_SIGNING_SECRET, ts = req.headers.get('x-slack-request-timestamp') || '', sig = req.headers.get('x-slack-signature') || ''
  if (!secret || !ts || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false
  const want = 'v0=' + createHmac('sha256', secret).update(`v0:${ts}:${raw}`).digest('hex')
  return want.length === sig.length && timingSafeEqual(Buffer.from(want), Buffer.from(sig))
}

/** Slack Web API as the Alpha Site app's bot (SLACK_BOT_TOKEN: users:read, users:read.email, chat:write, im:write). */
export async function slackApi<T = Record<string, unknown>>(method: string, body: Record<string, unknown>): Promise<(T & { ok: boolean; error?: string }) | null> {
  const token = process.env.SLACK_BOT_TOKEN
  if (!token) return null
  try {
    const r = await fetch(`https://slack.com/api/${method}`, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8', authorization: `Bearer ${token}` }, body: JSON.stringify(body) })
    return (await r.json()) as T & { ok: boolean; error?: string }
  } catch { return null }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** New Let's Talk lead → #alpha-site ("Something else" → #alpha-site-inquiries, see lib/lead-alert.ts). Contact details and answers only; never financials. */
export function leadCard(origin: string, l: { id: number | string; kind: string; name?: string; practice?: string; email: string; phone?: string; topic?: string; message?: string; answers?: Record<string, string> }) {
  const who = [l.name, l.practice].filter(Boolean).join(' / ') || l.email
  const facts = Object.entries(l.answers || {}).filter(([k]) => !/^rev/.test(k)).map(([k, v]) => `*${esc(k)}:* ${esc(v)}`) // revenue range stays in the admin
  if (l.topic) facts.unshift(`*Topic:* ${esc(l.topic)}`)
  const blocks: Block[] = [
    { type: 'header', text: { type: 'plain_text', text: l.kind === 'other' ? 'New message' : 'New partnership lead' } },
    { type: 'section', text: { type: 'mrkdwn', text: `*${esc(who)}*\n${esc(l.email)}${l.phone ? ' / ' + esc(l.phone) : ''}` } },
  ]
  if (facts.length) blocks.push({ type: 'section', text: { type: 'mrkdwn', text: facts.join('\n') } })
  if (l.message) blocks.push({ type: 'section', text: { type: 'mrkdwn', text: '>' + esc(l.message.slice(0, 600)).replace(/\n/g, '\n>') } })
  blocks.push({ type: 'context', elements: [{ type: 'mrkdwn', text: (l.kind === 'other' ? `<${origin}/admin/collections/leads/${l.id}|Open message →>` : `<${origin}/partnerships?lead=${l.id}|Open in Partnerships →>`) }] })
  if (l.kind === 'partner') blocks.push(screenButtons(l.id))
  return { text: `New lead: ${who}`, blocks }
}

const btn = (text: string, action_id: string, value: string, extra: Block = {}): Block => ({ type: 'button', text: { type: 'plain_text', text }, action_id, value, ...extra })

/** Intro call / Pass on a new partner lead. */
export function screenButtons(id: number | string): Block {
  return { type: 'actions', block_id: 'screen', elements: [
    btn('Intro call with Tyler', 'lead_intro', String(id), { style: 'primary' }),
    btn('Pass', 'lead_pass', String(id), { confirm: {
      title: { type: 'plain_text', text: 'Pass on this lead?' },
      text: { type: 'plain_text', text: 'Tyler sends them a kind note in 10 minutes. You can undo until then.' },
      confirm: { type: 'plain_text', text: 'Pass' }, deny: { type: 'plain_text', text: 'Cancel' },
    } }),
  ] }
}

/** The card after a decision: the lead's details stay, the buttons become the outcome (plus Undo while a pass is pending). */
export function screenedCard(card: { text: string; blocks: Block[] }, outcome: string, undoId?: number | string) {
  const blocks = card.blocks.filter((b) => b.block_id !== 'screen')
  blocks.push({ type: 'section', block_id: 'outcome', text: { type: 'mrkdwn', text: outcome } })
  if (undoId != null) blocks.push({ type: 'actions', block_id: 'screen', elements: [btn('Undo', 'lead_undo', String(undoId))] })
  return { text: card.text, blocks, replace_original: true }
}

/** Concerns a guide can tap at each stage. Order is the button order. "Our follow-up" is for when we were the problem. */
export const CONCERNS = ['Valuation', 'Brand control', 'Their team', 'Timing', 'Partner or spouse', 'Another group', 'Our follow-up']
const STAGE_T: Record<string, string> = { intro: 'Intro call', nda: 'NDA', financials: 'Financials', proforma: 'Pro forma call', valuation: 'Valuation', offer: 'Offer', diligence: 'Diligence', close: 'Close' }
const siteOrigin = () => process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')

type JourneyLead = { id: number; practice?: string | null; name?: string | null; email?: string | null; guide?: string | null; stage?: string | null; movedTo?: string; outcome?: string | null; endedStage?: string | null; signals?: unknown }

/**
 * The guide's check-in in #np-pipeline. 'stage': what came up at the stage that just ended (one tap per concern).
 * 'end': the same taps for the whole journey, plus a link to write the debrief on the lead. Taps land in lead.signals.
 */
export function journeyCard(l: JourneyLead, kind: 'stage' | 'end') {
  const who = esc(l.practice || l.name || l.email || 'A lead'), key = kind === 'end' ? 'end' : l.stage || 'intro'
  const on = (((l.signals as Record<string, string[]> | null) || {})[key]) || []
  const head = kind === 'end'
    ? `:wave: *${who}* ended at *${STAGE_T[l.endedStage || l.stage || ''] || 'their last stage'}* (${l.outcome === 'passed' ? 'we passed' : 'they withdrew'}). What played a part? Then write the debrief on the lead: who ended it, the real reason, what would have changed it.`
    : `:compass: *${who}* moved to *${STAGE_T[l.movedTo || ''] || l.movedTo}*. Anything come up at *${STAGE_T[key] || key}*? Tap what applies.`
  const blocks: Block[] = [
    { type: 'section', text: { type: 'mrkdwn', text: head } },
    { type: 'actions', block_id: 'concerns', elements: CONCERNS.map((c, i) => btn((on.includes(c) ? '\u2713 ' : '') + c, 'sig', `${l.id}|${key}|${i}`, on.includes(c) ? { style: 'primary' } : {})) },
    { type: 'context', elements: [{ type: 'mrkdwn', text: `<${siteOrigin()}/admin/collections/leads/${l.id}|${kind === 'end' ? 'Write the debrief' : 'Add a note on the lead'} \u2192>${l.guide ? `  \u00b7  Guide: ${esc(l.guide)}` : ''}` }] },
  ]
  return { text: kind === 'end' ? `${l.practice || 'A lead'} ended: debrief` : `${l.practice || 'A lead'} moved stage`, blocks }
}
