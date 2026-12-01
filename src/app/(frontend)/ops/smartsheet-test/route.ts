import { has } from '@/access'
import { db } from '@/lib/data'
import { pipelineSchema, smartsheetReady } from '@/lib/smartsheet'

/** Admin-only, read-only check that the site can see Alpha Pipeline. Writes nothing. */
export async function GET(req: Request) {
  const { user } = await (await db()).auth({ headers: req.headers })
  if (!has(user)) return new Response('Sign in to /admin first.', { status: 403 })
  if (!smartsheetReady()) return Response.json({ ok: false, error: 'SMARTSHEET_TOKEN or SMARTSHEET_SHEET_ID is missing in this deployment.' })
  try {
    const s = await pipelineSchema()
    return Response.json({ ok: s.missing.length === 0, sheet: s.sheet, rows: s.rows, missingColumns: s.missing, stages: s.stages })
  } catch (e) {
    return Response.json({ ok: false, error: String((e as Error).message) })
  }
}
