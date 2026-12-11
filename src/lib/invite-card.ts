import type { Payload } from 'payload'
import { slack } from './slack'

/**
 * The "Send all N links" card in #alpha-site. Kept apart from lib/invites.ts (server-only) because the build-time
 * seed posts it too, and `payload run` can't load server-only modules.
 */
type Invite = { id: number; name: string }
const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** One card to send the links for invites made by hand or by the seed (each has a Slack user ID, none sent yet). */
export async function offerSendAll(p: Payload, names?: string[]) {
  const ready = (await p.find({ collection: 'profile-invites', limit: 100, depth: 0, overrideAccess: true, where: { and: [{ status: { equals: 'new' } }, { slackUser: { exists: true } }, ...(names ? [{ name: { in: names } }] : [])] } as never })).docs as unknown as Invite[]
  if (!ready.length) return
  const ok = await slack('alerts', `${ready.length} team members are ready for their profile links`, [
    { type: 'section', text: { type: 'mrkdwn', text: `:wave: *${ready.length} team members aren't on the team page yet:* ${ready.map((x) => esc(x.name)).join(', ')}.\nSend each of them their profile link as a DM from the Alpha Site app?` } },
    { type: 'actions', block_id: 'invite_all', elements: [{ type: 'button', style: 'primary', text: { type: 'plain_text', text: `Send all ${ready.length} links` }, action_id: 'invite_send_all', value: ready.map((x) => x.id).join(',') }] },
  ])
  console.log(ok ? `invites: send card posted for ${ready.length}` : 'invites: send card could not post (check SLACK_WEBHOOK_SITE / SLACK_BOT_TOKEN)')
}
