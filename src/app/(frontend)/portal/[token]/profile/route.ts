import { db } from '@/lib/data'
import { cleanProfile } from '@/lib/profile'

/** Portal profile autosave: the whole profile on every save, tied to the lead the token belongs to. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!/^[A-Za-z0-9_-]{24,64}$/.test(token)) return Response.json({ ok: false }, { status: 404 })
  let body: unknown
  try { body = await req.json() } catch { return Response.json({ ok: false, error: 'Could not read that.' }, { status: 400 }) }
  if (JSON.stringify(body).length > 20000) return Response.json({ ok: false, error: 'That is a lot of text. Trim it a little.' }, { status: 413 })
  const p = await db()
  const lead = (await p.find({ collection: 'leads', where: { portalToken: { equals: token } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!lead || lead.kind !== 'partner') return Response.json({ ok: false }, { status: 404 })
  const profile = { ...cleanProfile(body), savedAt: new Date().toISOString() }
  await p.update({ collection: 'leads', id: lead.id, overrideAccess: true, data: { profile } })
  return Response.json({ ok: true, savedAt: profile.savedAt })
}
