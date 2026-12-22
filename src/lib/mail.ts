/**
 * Email through Microsoft 365 (Graph, app-only). Vercel env, Production only:
 *   MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET   the Alpha Site app registration (Mail.Send, application)
 *   PASS_MAIL_FROM                                 Tyler's mailbox; IT scopes the app to this mailbox only
 * Sent mail lands in Tyler's Sent folder and replies come to him.
 */
import type { LeadDoc } from './screen'

/** True once IT has connected Microsoft 365. Until then a Pass queues no note. */
export const mailReady = () => !!(process.env.MS_TENANT_ID && process.env.MS_CLIENT_ID && process.env.MS_CLIENT_SECRET && process.env.PASS_MAIL_FROM)

async function token() {
  const { MS_TENANT_ID: t, MS_CLIENT_ID: id, MS_CLIENT_SECRET: secret } = process.env
  if (!t || !id || !secret) throw new Error('Microsoft 365 is not connected (MS_TENANT_ID / MS_CLIENT_ID / MS_CLIENT_SECRET).')
  const r = await fetch(`https://login.microsoftonline.com/${t}/oauth2/v2.0/token`, {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: id, client_secret: secret, scope: 'https://graph.microsoft.com/.default', grant_type: 'client_credentials' }),
  })
  if (!r.ok) throw new Error(`Microsoft sign-in failed (${r.status})`)
  return ((await r.json()) as { access_token: string }).access_token
}

export async function sendMail(to: string, subject: string, html: string, replyTo?: string) {
  const from = process.env.PASS_MAIL_FROM
  if (!from) throw new Error('PASS_MAIL_FROM is not set.')
  const r = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`, {
    method: 'POST', headers: { authorization: `Bearer ${await token()}`, 'content-type': 'application/json' },
    body: JSON.stringify({ message: { subject, body: { contentType: 'HTML', content: html }, toRecipients: [{ emailAddress: { address: to } }], ...(replyTo ? { replyTo: [{ emailAddress: { address: replyTo } }] } : {}) }, saveToSentItems: true }),
  })
  if (r.status !== 202) throw new Error(`Microsoft send failed (${r.status}) ${(await r.text()).slice(0, 200)}`)
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Internal: a new practice lead, emailed to Tyler. Same facts as the Slack card, so no revenue range. Reply goes to the lead. */
export function leadNote(l: { id: number | string; kind: string; name?: string; practice?: string; email: string; phone?: string; topic?: string; message?: string; answers?: Record<string, string> }, origin: string) {
  const who = [l.name, l.practice].filter(Boolean).join(' / ') || l.email
  const rows = [['Name', l.name], ['Practice', l.practice], ['Email', l.email], ['Phone', l.phone], ['Topic', l.topic], ...Object.entries(l.answers || {}).filter(([k]) => !/^rev/.test(k))]
    .filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:3px 18px 3px 0;color:#6b6860">${esc(k!)}</td><td style="padding:3px 0">${esc(v!)}</td></tr>`).join('')
  const url = `${origin}/partnerships?lead=${l.id}`
  const html = `<div style="font:15px/1.55 -apple-system,Helvetica,Arial,sans-serif;color:#1a1a18;max-width:560px">`
    + `<table style="border-collapse:collapse;margin:0 0 14px;font:inherit">${rows}</table>`
    + (l.message ? `<p style="margin:0 0 14px;white-space:pre-wrap">${esc(l.message)}</p>` : '')
    + `<p style="margin:0"><a href="${url}" style="color:#1a1a18">Open in Partnerships</a></p></div>`
  return { subject: `New website lead: ${who}`.replace(/[\r\n]+/g, ' '), html }
}

/** DRAFT for Tyler to approve: the kind note to a lead we pass on, pointing to the podcasts and the M&A guide. */
export function passNote(l: LeadDoc, origin: string) {
  const first = (l.name || '').trim().split(/\s+/)[0]
  const p = (s: string) => `<p style="margin:0 0 14px">${s}</p>`
  const html = `<div style="font:15px/1.55 -apple-system,Helvetica,Arial,sans-serif;color:#1a1a18;max-width:560px">`
    + p(first ? `Hi ${esc(first)},` : 'Hi there,')
    + p(`Thank you for reaching out${l.practice ? ` and telling us about ${esc(l.practice)}` : ''}. I read every note that comes in.`)
    + p('We’re not the right fit to partner right now, so I don’t want to take up your time with a call. That can change as practices grow, and I’d be glad to hear from you down the road.')
    + p('In the meantime, a lot of what we’ve learned is out in the open:')
    + `<ul style="margin:0 0 14px;padding-left:20px">`
    + `<li style="margin-bottom:6px"><a href="${origin}/podcasts" style="color:#1a1a18">The Alpha podcasts</a>: owners and providers on building a practice</li>`
    + `<li><a href="${origin}/resources" style="color:#1a1a18">The M&amp;A guide</a>: how partnerships like ours work, in plain language</li></ul>`
    + p('Wishing you and your team a great year.')
    + p('Tyler<br><span style="color:#6b6860">New Partnerships, Alpha Aesthetics Partners</span>')
    + `</div>`
  return { subject: 'Thank you for reaching out', html }
}

/** One note after a lead withdraws: thanks, and a link to four questions on their portal. Sent by /ops/lead-mail. */
export function exitNote(l: { name?: string | null; practice?: string | null; guide?: string | null; portalToken?: string | null }, origin: string) {
  const first = (l.name || '').trim().split(/\s+/)[0], guide = l.guide || 'Tyler'
  const p = (s: string) => `<p style="margin:0 0 14px">${s}</p>`
  const url = `${origin}/portal/${l.portalToken}`
  const html = `<div style="font:15px/1.55 -apple-system,Helvetica,Arial,sans-serif;color:#1a1a18;max-width:560px">`
    + p(first ? `Hi ${esc(first)},` : 'Hi there,')
    + p(`Thank you for the time you spent with us${l.practice ? ` on ${esc(l.practice)}` : ''}. I understand this isn’t the right moment, and I respect that.`)
    + p(`If you have a minute, I’d value your honest answer to four quick questions. They help us do better for the next owner who goes through this:`)
    + p(`<a href="${url}" style="color:#1a1a18">Share your thoughts</a>`)
    + p('Wishing you and your team all the best.')
    + p(`${esc(guide)}<br><span style="color:#6b6860">New Partnerships, Alpha Aesthetics Partners</span>`)
    + `</div>`
  return { subject: 'Thank you, and one small ask', html }
}
