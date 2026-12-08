import config from '@payload-config'
import { getPayload } from 'payload'
import { retagNext } from '@/seed/retag-episodes'

/** Episode tag audit (src/seed/retag-episodes.ts), called by .github/workflows/sync.yml until done: true. */
export const maxDuration = 300
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Unauthorized', { status: 401 })
  const p = await getPayload({ config })
  try {
    return Response.json({ ...(await retagNext(p)), at: new Date().toISOString() })
  } catch (e) {
    p.logger.warn(`retag: ${(e as Error).message}`)
    return Response.json({ done: true, error: (e as Error).message }, { status: 500 })
  }
}
