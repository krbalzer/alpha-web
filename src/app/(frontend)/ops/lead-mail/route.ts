import { db } from '@/lib/data'
import { exitNote, mailReady, passNote, sendMail } from '@/lib/mail'
import type { LeadDoc } from '@/lib/screen'
import { slack } from '@/lib/slack'

/** Vercel cron (vercel.json, every 5 minutes): sends Tyler's note to leads passed more than 10 minutes ago. Test leads never get one. */
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return new Response('no', { status: 401 })
  if (!mailReady()) return Response.json({ due: 0, sent: 0, note: 'Microsoft 365 not connected yet' })
  const p = await db()
  const due = (await p.find({ collection: 'leads', overrideAccess: true, depth: 0, limit: 25, where: { and: [
    { screen: { equals: 'passed' } }, { passMailAt: { less_than_equal: new Date().toISOString() } }, { passMailSentAt: { exists: false } }, { test: { not_equals: true } },
  ] } })).docs as unknown as LeadDoc[]
  const origin = new URL(req.url).origin
  let sent = 0
  for (const l of due) {
    try {
      const m = passNote(l, origin)
      await sendMail(l.email, m.subject, m.html)
      await p.update({ collection: 'leads', id: l.id, overrideAccess: true, data: { passMailSentAt: new Date().toISOString(), passMailError: '' } as never })
      await slack('site', `Tyler's note went to ${l.practice || l.name || l.email}.`)
      sent++
    } catch (e) {
      const msg = (e as Error).message
      await p.update({ collection: 'leads', id: l.id, overrideAccess: true, data: { passMailError: msg.slice(0, 300) } as never })
      if (!l.passMailError) await slack('alerts', `:rotating_light: *Pass note failed:* to ${l.email} (retrying every 5 minutes): ${msg}`)
    }
  }
  // feedback emails: only when the guide ticked "Ask them for feedback" on a lead who withdrew
  const gone = (await p.find({ collection: 'leads', overrideAccess: true, depth: 0, limit: 25, where: { and: [
    { outcome: { equals: 'withdrew' } }, { askFeedback: { equals: true } }, { exitMailAt: { exists: false } }, { exitAt: { exists: false } }, { test: { not_equals: true } },
  ] } as never })).docs as unknown as { id: number; email: string; name?: string | null; practice?: string | null; guide?: string | null; portalToken?: string | null }[]
  let exits = 0
  for (const l of gone) {
    try {
      const m = exitNote(l, origin)
      await sendMail(l.email, m.subject, m.html)
      await p.update({ collection: 'leads', id: l.id, overrideAccess: true, data: { exitMailAt: new Date().toISOString() } as never })
      exits++
    } catch (e) {
      await p.update({ collection: 'leads', id: l.id, overrideAccess: true, data: { exitMailAt: new Date().toISOString() } as never }) // one try only: never email someone twice
      await slack('alerts', `:rotating_light: *Exit note failed:* to ${l.email}: ${(e as Error).message}`)
    }
  }
  return Response.json({ due: due.length, sent, exits })
}
