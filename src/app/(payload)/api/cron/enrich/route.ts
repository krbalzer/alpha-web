import config from '@payload-config'
import { getPayload } from 'payload'
import { enrichNext } from '@/seed/enrich-episodes'

/**
 * Fills one new episode from Drive per call (transcript, guests, topics, chapters, quotes, write-up).
 * Called by .github/workflows/sync.yml after the episode sync, repeatedly until it answers done: true.
 */
export const maxDuration = 300
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Unauthorized', { status: 401 })
  const p = await getPayload({ config })
  try {
    return Response.json({ ...(await enrichNext(p)), at: new Date().toISOString() })
  } catch (e) {
    p.logger.warn(`enrich: ${(e as Error).message}`)
    return Response.json({ done: true, error: (e as Error).message }, { status: 500 })
  }
}
