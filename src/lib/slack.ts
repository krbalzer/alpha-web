/**
 * Posts to the Alpha Site Slack app's two incoming webhooks (Vercel env, Production only):
 *   SLACK_WEBHOOK_SITE    #alpha-site         new leads, the weekly report
 *   SLACK_WEBHOOK_ALERTS  #alpha-site-alerts  episode fills (:studio_microphone:), outages and failed jobs (:rotating_light:)
 *   SLACK_NP_WEBHOOK_URL  #np-pipeline        portal activity (falls back to #alpha-site until it's set)
 * Never throws: a Slack hiccup must not break a form submit or a job.
 * Partner leads carry Intro call / Pass buttons. Clicks come back to /slack/actions (the app's Interactivity URL),
 * signed with SLACK_SIGNING_SECRET. SLACK_APPROVERS (comma-separated Slack user IDs) limits who can screen.
 */
type Channel = 'site' | 'alerts' | 'np'
type Block = Record<string, unknown>

export async function slack(channel: Channel, text: string, blocks?: Block[]): Promise<boolean> {
  const url = channel === 'alerts' ? process.env.SLACK_WEBHOOK_ALERTS : channel === 'np' ? process.env.SLACK_NP_WEBHOOK_URL || process.env.SLACK_WEBHOOK_SITE : process.env.SLACK_WEBHOOK_SITE
  if (!url) return false
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(blocks ? { text, blocks } : { text }) })
    return r.ok
  } catch {
    return false
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** New Let's Talk lead → #alpha-site. Contact details and answers only; never financials. */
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
