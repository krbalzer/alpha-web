import { NextResponse } from 'next/server'
import { db } from '@/lib/data'
import { slack } from '@/lib/slack'

/** "Get The Standard": saves the address. Sending waits on Microsoft 365 mail. */
export async function POST(req: Request) {
  let b: { email?: string; source?: string; company?: string } = {}
  try { b = await req.json() } catch {}
  if (b.company) return NextResponse.json({ ok: true }) // honeypot
  const email = String(b.email || '').trim().toLowerCase().slice(0, 200)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ ok: false, error: 'email' }, { status: 400 })
  const source = String(b.source || '').replace(/[^\w\-/]/g, '').slice(0, 120)
  const p = await db()
  const have = await p.find({ collection: 'subscribers', where: { email: { equals: email } }, limit: 1, depth: 0 })
  if (have.docs[0]) {
    if (have.docs[0].unsubscribed) await p.update({ collection: 'subscribers', id: have.docs[0].id, data: { unsubscribed: false } })
    return NextResponse.json({ ok: true })
  }
  await p.create({ collection: 'subscribers', data: { email, source } })
  await slack('site', `:newspaper: New reader for The Standard: ${email}${source ? ` (from ${source})` : ''}`)
  return NextResponse.json({ ok: true })
}
