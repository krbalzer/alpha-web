import { has } from '@/access'
import { db } from '@/lib/data'
import { slack } from '@/lib/slack'

/** Admin-only check that both webhooks work: open /ops/slack-test while signed in to /admin. */
export async function GET(req: Request) {
  const { user } = await (await db()).auth({ headers: req.headers })
  if (!has(user)) return new Response('Sign in to /admin first.', { status: 403 })
  const [site, alerts] = await Promise.all([
    slack('site', 'Alpha Site is connected. New leads and the weekly report will post here.'),
    slack('alerts', 'Alpha Site is connected. Outages and failed jobs will post here.'),
  ])
  return Response.json({ site, alerts })
}
