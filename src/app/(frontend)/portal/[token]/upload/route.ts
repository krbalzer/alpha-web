import { db } from '@/lib/data'
import { EXCEL, MAX_UPLOAD, REPORTS } from '@/lib/portal'
import { addPortalFile, dropboxWrites } from '@/lib/dropbox'
import { slack } from '@/lib/slack'

const MIME: Record<string, string> = {
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.xls': 'application/vnd.ms-excel', '.csv': 'text/csv', '.pdf': 'application/pdf',
}

/** Portal upload: one report file per request, tied to the lead the token belongs to. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!/^[A-Za-z0-9_-]{24,64}$/.test(token)) return Response.json({ ok: false }, { status: 404 })
  let form: FormData
  try { form = await req.formData() } catch { return Response.json({ ok: false, error: 'Could not read the upload.' }, { status: 400 }) }
  const report = REPORTS.find((r) => r.key === form.get('report'))
  const file = form.get('file')
  if (!report || !(file instanceof File)) return Response.json({ ok: false, error: 'Pick a file for this report.' }, { status: 400 })
  const ext = (file.name.match(/\.[a-z0-9]+$/i)?.[0] || '').toLowerCase()
  const allowed = report.pdf ? [...EXCEL, '.pdf'] : EXCEL
  if (!allowed.includes(ext)) return Response.json({ ok: false, error: report.pdf ? 'Excel or PDF, please.' : 'Excel, please (.xlsx, .xls or .csv).' }, { status: 400 })
  if (file.size > MAX_UPLOAD) return Response.json({ ok: false, error: 'That file is over 4 MB. Send a smaller export, or ask your guide for another way.' }, { status: 400 })

  const p = await db()
  const lead = (await p.find({ collection: 'leads', where: { portalToken: { equals: token } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!lead || lead.kind !== 'partner') return Response.json({ ok: false }, { status: 404 })
  const safe = `${(lead.practice || 'lead').replace(/[^a-z0-9]+/gi, '-').slice(0, 40)}-${report.key}-${Date.now()}${ext}`.toLowerCase()
  const bytes = Buffer.from(await file.arrayBuffer())
  const doc = await p.create({
    collection: 'lead-files', overrideAccess: true,
    data: { lead: lead.id, report: report.key, status: 'review' },
    file: { data: bytes, mimetype: MIME[ext], name: safe, size: file.size },
  })

  // Dropbox: the site's copy is the backup; a Dropbox problem never fails the prospect's upload. Test leads skip it.
  if (!lead.test) {
    const who = lead.practice || lead.name || lead.email
    let note: string
    if (!lead.dropboxFolderId) note = 'Not sent: no Dropbox folder linked to this lead yet.'
    else if (!dropboxWrites()) note = 'Not sent: Dropbox writes are off.'
    else {
      try { note = await addPortalFile(lead.dropboxFolderId, `${report.t} - ${new Date().toISOString().slice(0, 10)}${ext}`.replace(/[\\/:*?"<>|]/g, '-'), bytes) }
      catch (e) { note = `Not sent: ${(e as Error).message}` }
    }
    await p.update({ collection: 'lead-files', id: doc.id, data: { dropbox: note }, overrideAccess: true }).catch(() => null)
    await slack('np', `Portal upload: ${who}, ${report.t}. ${note.startsWith('Not sent') ? note : 'Added to Dropbox: ' + note}`)
  }
  return Response.json({ ok: true })
}
