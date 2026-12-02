import { db } from '@/lib/data'
import { COOKIE, sign } from '@/lib/goods'
import { QUALIFIER } from '@/lib/qualifier'
import { leadCard, slack } from '@/lib/slack'

const s = (v: unknown, n = 300) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 600_000)
  recent.push(now); hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > 8
}

/**
 * Resources gate. email: saved to Leads quietly (no Slack). qualified: the Let's talk questions, a partner lead
 * screened in #alpha-site like any other. Either way the answer is a signed cookie, read by /resources/links.
 */
export async function POST(req: Request) {
  let b: { tier?: string; name?: string; practice?: string; email?: string; answers?: Record<string, string>; hp?: string; t?: number }
  try { b = await req.json() } catch { return Response.json({ ok: false }, { status: 400 }) }
  const tier = b.tier === 'qualified' ? 'qualified' : 'email'
  const email = s(b.email, 200)
  if (!/.+@.+\..+/.test(email)) return Response.json({ ok: false, error: 'email' }, { status: 400 })
  const answers = Object.fromEntries(QUALIFIER.map((q) => [q.key, s(b.answers?.[q.key], 80)]).filter(([, v]) => v))
  if (tier === 'qualified' && Object.keys(answers).length < QUALIFIER.length) return Response.json({ ok: false, error: 'answers' }, { status: 400 })
  const res = Response.json({ ok: true })
  const grant = () => { res.headers.append('set-cookie', `${COOKIE}=${sign(tier)}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`); return res }
  if (s(b.hp) || (typeof b.t === 'number' && b.t < 2500)) return res // bots: answer ok, grant nothing
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim()
  if (ip && limited(ip)) return Response.json({ ok: false, error: 'rate' }, { status: 429 })
  const p = await db()
  const name = s(b.name, 120), practice = s(b.practice, 160)
  const topic = tier === 'qualified' ? 'Resources: M&A guides' : 'Resources'
  // one lead per person per tier; a returning visitor on a new device just gets the cookie again
  const seen = (await p.find({ collection: 'leads', where: { and: [{ email: { equals: email } }, { topic: { equals: topic } }] }, limit: 1, depth: 0, overrideAccess: true })).totalDocs
  if (!seen) {
    const kind = tier === 'qualified' ? 'partner' : 'other'
    const lead = await p.create({ collection: 'leads', overrideAccess: true, data: {
      kind, email, name, practice, topic, answers, page: '/resources', screen: kind === 'partner' ? 'web' : 'approved',
    } as never })
    if (kind === 'partner') { const c = leadCard(new URL(req.url).origin, { id: lead.id, kind, email, name, practice, topic, answers }); await slack('site', c.text, c.blocks) }
  }
  return grant()
}
