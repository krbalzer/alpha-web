/**
 * Posts to the Alpha Site Slack app's two incoming webhooks (Vercel env, Production only):
 *   SLACK_WEBHOOK_SITE    #alpha-site         new leads, the weekly report
 *   SLACK_WEBHOOK_ALERTS  #alpha-site-alerts  outages and failed jobs
 * Never throws: a Slack hiccup must not break a form submit or a job.
 */
type Channel = 'site' | 'alerts'
type Block = Record<string, unknown>

export async function slack(channel: Channel, text: string, blocks?: Block[]): Promise<boolean> {
  const url = channel === 'site' ? process.env.SLACK_WEBHOOK_SITE : process.env.SLACK_WEBHOOK_ALERTS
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
  const facts = Object.entries(l.answers || {}).map(([k, v]) => `*${esc(k)}:* ${esc(v)}`)
  if (l.topic) facts.unshift(`*Topic:* ${esc(l.topic)}`)
  const blocks: Block[] = [
    { type: 'header', text: { type: 'plain_text', text: l.kind === 'other' ? 'New message' : 'New partnership lead' } },
    { type: 'section', text: { type: 'mrkdwn', text: `*${esc(who)}*\n${esc(l.email)}${l.phone ? ' / ' + esc(l.phone) : ''}` } },
  ]
  if (facts.length) blocks.push({ type: 'section', text: { type: 'mrkdwn', text: facts.join('\n') } })
  if (l.message) blocks.push({ type: 'section', text: { type: 'mrkdwn', text: '>' + esc(l.message.slice(0, 600)).replace(/\n/g, '\n>') } })
  // A plain link, not a button: buttons need an interactivity endpoint, links don't
  blocks.push({ type: 'context', elements: [{ type: 'mrkdwn', text: (l.kind === 'other' ? `<${origin}/admin/collections/leads/${l.id}|Open message →>` : `<${origin}/partnerships?lead=${l.id}|Open in Partnerships →>`) }] })
  return { text: `New lead: ${who}`, blocks }
}
