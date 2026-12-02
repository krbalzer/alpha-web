import { db } from '@/lib/data'
import { leadCard, slack } from '@/lib/slack'

const s = (v: unknown, n = 500) => (typeof v === 'string' ? v.trim().slice(0, n) : '')

// Best-effort per-IP limit (per server instance): 5 submissions per 10 minutes.
const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 600_000)
  recent.push(now); hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > 5
}

/** Let's talk form → Leads collection. Plain POST from the Talk page; no third-party form service. */
export async function POST(req: Request) {
  let body: { kind?: string; answers?: Record<string, string>; fields?: Record<string, string>; page?: string; hp?: string; t?: number }
  try { body = await req.json() } catch { return Response.json({ ok: false }, { status: 400 }) }
  const f = body.fields || {}
  const email = s(f['f-email'] || f['o-e'], 200)
  if (!/.+@.+\..+/.test(email)) return Response.json({ ok: false, error: 'email' }, { status: 400 })
  // Spam guard: bots fill the hidden field or submit within seconds of load. Answer ok so they don't retry.
  if (s(body.hp, 200) || (typeof body.t === 'number' && body.t < 3000)) return Response.json({ ok: true })
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim()
  if (ip && limited(ip)) return Response.json({ ok: false, error: 'rate' }, { status: 429 })
  const kind = body.kind === 'other' ? 'other' : 'partner'
  const answers = Object.fromEntries(Object.entries(body.answers || {}).slice(0, 10).map(([k, v]) => [s(k, 40), s(v, 80)]))
  const p = await db()
  const lead = await p.create({
    collection: 'leads',
    overrideAccess: true,
    data: {
      kind, email, screen: kind === 'partner' ? 'web' : 'approved',
      name: s(f['f-name'] || f['o-n'], 120), practice: s(f['f-practice'], 160), phone: s(f['f-phone'], 40),
      topic: s(f['o-r'], 80), message: s(f['o-m'], 4000), answers, page: s(body.page, 200),
    },
  })
  // Link to the admin on the host that took the lead (vercel.app now, partnerwithalpha.com after the move)
  const c = leadCard(new URL(req.url).origin, { id: lead.id, kind, email, name: s(f['f-name'] || f['o-n'], 120), practice: s(f['f-practice'], 160), phone: s(f['f-phone'], 40), topic: s(f['o-r'], 80), message: s(f['o-m'], 4000), answers })
  // owners go to #alpha-site for screening; everything else (press, vendors, careers…) goes to Integrations (Liz and Katie)
  await slack(kind === 'partner' ? 'site' : 'other', c.text, c.blocks)
  return Response.json({ ok: true })
}
