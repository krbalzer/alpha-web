import config from '@payload-config'
import { getPayload } from 'payload'
import { backfillNext, backfillTranscripts } from '@/seed/enrich-episodes'

/**
 * Back catalog, called by .github/workflows/sync.yml after the new-episode fill, repeatedly until done: true.
 * First every transcript in Drive goes onto its episode page (no API calls, 40 per call).
 * Then write-ups for older episodes, one per call, at most BACKFILL_DAILY (10) a day, with one Slack summary.
 */
export const maxDuration = 300
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Unauthorized', { status: 401 })
  const p = await getPayload({ config })
  try {
    const tr = await backfillTranscripts(p)
    if (tr.left) return Response.json({ done: false, transcripts: tr, at: new Date().toISOString() })
    return Response.json({ ...(await backfillNext(p)), transcripts: tr, at: new Date().toISOString() })
  } catch (e) {
    p.logger.warn(`backfill: ${(e as Error).message}`)
    return Response.json({ done: true, error: (e as Error).message }, { status: 500 })
  }
}
