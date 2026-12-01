/**
 * Smartsheet client for the New Partnerships pipeline ("Alpha Pipeline").
 * Auth: site@partnerwithalpha.com's API token (Vercel: SMARTSHEET_TOKEN, Secret). Sheet: SMARTSHEET_SHEET_ID.
 * The site only ever writes status columns (stage, dates, portal link, Site Lead ID). Never financials.
 */
const API = 'https://api.smartsheet.com/2.0'

export const PIPELINE_COLUMNS = {
  name: 'Practice Name',
  stage: 'Pipeline Stage (CRM)',
  email: 'Email (CRM)',
  intro: 'Intro Date',
  nda: 'NDA Signed',
  loi: 'LOI Signed',
  siteId: 'Site Lead ID',
} as const

export function smartsheetReady() {
  return !!(process.env.SMARTSHEET_TOKEN && process.env.SMARTSHEET_SHEET_ID)
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.SMARTSHEET_TOKEN}`, 'Content-Type': 'application/json', ...(init?.headers || {}) },
    cache: 'no-store',
  })
  if (!r.ok) throw new Error(`Smartsheet ${r.status}: ${(await r.text()).slice(0, 200)}`)
  return r.json() as Promise<T>
}

type Column = { id: number; title: string; type: string; options?: string[] }

/** Column title → id/type for the pipeline sheet, plus which of the site's columns are missing. */
export async function pipelineSchema() {
  const id = process.env.SMARTSHEET_SHEET_ID
  const s = await call<{ name: string; totalRowCount: number; columns: Column[] }>(`/sheets/${id}?pageSize=1&include=objectValue`)
  const byTitle = Object.fromEntries(s.columns.map((c) => [c.title, c]))
  const missing = Object.values(PIPELINE_COLUMNS).filter((t) => !byTitle[t])
  const stage = byTitle[PIPELINE_COLUMNS.stage]
  return { sheet: s.name, rows: s.totalRowCount, missing, stages: stage?.options || [], byTitle }
}
