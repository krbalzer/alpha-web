import config from '@payload-config'
import { getPayload } from 'payload'
import { reviewDigest } from '@/lib/review-alerts'

/** The site review digest, once a day at 7am Pacific (.github/workflows/review-digest.yml), ahead of the 9am work session. */
export const maxDuration = 60
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Unauthorized', { status: 401 })
  const p = await getPayload({ config })
  try { return Response.json({ review: await reviewDigest(p, { force: true }), at: new Date().toISOString() }) } catch (e) { return Response.json({ error: (e as Error).message }, { status: 500 }) }
}
