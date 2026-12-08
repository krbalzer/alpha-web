import { after } from 'next/server'
import { slackSigned } from '@/lib/slack'
import { handleJoin } from '@/lib/invites'

/**
 * Slack Event Subscriptions URL for the Alpha Site app. team_join: a new SSO member gets a card in #alpha-site
 * to send them their team page profile link (lib/invites.ts). Signed with SLACK_SIGNING_SECRET.
 */
export async function POST(req: Request) {
  const raw = await req.text()
  let body: { type?: string; challenge?: string; event?: { type?: string; user?: unknown } }
  try { body = JSON.parse(raw) } catch { return new Response('bad payload', { status: 400 }) }
  if (!slackSigned(req, raw)) return new Response('bad signature', { status: 401 })
  if (body.type === 'url_verification') return Response.json({ challenge: body.challenge })
  if (body.event?.type === 'team_join') after(() => handleJoin(body.event!.user as Parameters<typeof handleJoin>[0]))
  return new Response('')
}
