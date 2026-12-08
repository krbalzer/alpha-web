import { submitInvite } from '@/lib/invites'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  try {
    const r = await submitInvite(token, await req.formData())
    return Response.json(r, { status: r.ok ? 200 : 404 })
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 400 })
  }
}
