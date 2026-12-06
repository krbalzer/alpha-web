import { db } from '@/lib/data'
import { EXIT_REASONS as REASONS, STAGES } from '@/lib/portal'
import { slack } from '@/lib/slack'

const s = (v: unknown, n = 2000) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Exit feedback from a lead who withdrew. Saved on the lead and posted to #np-pipeline. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!/^[A-Za-z0-9_-]{24,64}$/.test(token)) return Response.json({ ok: false }, { status: 404 })
  let b: Record<string, unknown>
  try { b = await req.json() } catch { return Response.json({ ok: false }, { status: 400 }) }
  const p = await db()
  const lead = (await p.find({ collection: 'leads', where: { portalToken: { equals: token } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as
    { id: number; outcome?: string | null; askFeedback?: boolean | null; endedStage?: string | null; stage?: string | null; practice?: string | null; name?: string | null; email: string; test?: boolean | null } | undefined
  if (!lead || lead.outcome !== 'withdrew' || !lead.askFeedback) return Response.json({ ok: false }, { status: 404 })
  const reasons = (Array.isArray(b.reasons) ? b.reasons : []).map((x) => s(x, 60)).filter((x) => REASONS.includes(x))
  const exit = { reasons, helped: s(b.helped), unclear: s(b.unclear), checkBack: b.checkBack === 'yes' ? 'yes' : b.checkBack === 'no' ? 'no' : '' }
  await p.update({ collection: 'leads', id: lead.id, overrideAccess: true, data: { exit, exitAt: new Date().toISOString() } as never })
  if (!lead.test) {
    const stage = STAGES.find((x) => x.key === (lead.endedStage || lead.stage))?.t || 'unknown stage'
    await slack('np', [
      `*Exit feedback:* ${esc(lead.practice || lead.name || lead.email)} (left at ${stage})`,
      reasons.length ? `Stepped back over: ${reasons.join(', ')}` : '',
      exit.helped ? `What would have helped: ${esc(exit.helped)}` : '',
      exit.unclear ? `Not explained well: ${esc(exit.unclear)}` : '',
      exit.checkBack ? `Check back in six months: ${exit.checkBack}` : '',
    ].filter(Boolean).join('\n'))
  }
  return Response.json({ ok: true })
}
