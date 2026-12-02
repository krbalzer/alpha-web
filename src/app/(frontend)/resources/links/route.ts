import { cookies } from 'next/headers'
import { db, url } from '@/lib/data'
import { COOKIE, allows, granted } from '@/lib/goods'

export const dynamic = 'force-dynamic'

/** The links this visitor has unlocked, by slug. Portal-tier resources never come from here. */
export async function GET() {
  const level = granted((await cookies()).get(COOKIE)?.value)
  if (!level) return Response.json({ level: 0, links: {} })
  const p = await db()
  const r = await p.find({ collection: 'resources', where: { live: { equals: true } }, limit: 200, depth: 1 })
  const links: Record<string, string> = {}
  for (const x of r.docs as { slug: string; access?: string | null; file?: unknown; link?: string | null }[]) {
    if (x.access === 'portal' || !allows(level, x.access)) continue
    const h = url(x.file) || (x.link || '').trim()
    if (h) links[x.slug] = h
  }
  return Response.json({ level, links }, { headers: { 'cache-control': 'private, no-store' } })
}
