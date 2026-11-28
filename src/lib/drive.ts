/**
 * Read-only Google Drive client for the shared drive, via a service account (no SDK).
 * Env: GOOGLE_SERVICE_ACCOUNT = the service account's JSON key. Add the account's email as a Viewer on the shared drive.
 */
import crypto from 'node:crypto'

type Key = { client_email: string; private_key: string }
export type DriveFile = { id: string; name: string; mimeType: string; modifiedTime?: string; imageMediaMetadata?: { width?: number; height?: number } }

let cached: { token: string; exp: number } | null = null
const b64 = (x: string | Buffer) => Buffer.from(x).toString('base64url')

export const driveReady = () => !!process.env.GOOGLE_SERVICE_ACCOUNT

async function token() {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token
  const key = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT || '{}') as Key
  if (!key.client_email || !key.private_key) throw new Error('GOOGLE_SERVICE_ACCOUNT is not set')
  const now = Math.floor(Date.now() / 1000)
  const head = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claim = b64(JSON.stringify({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/drive.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }))
  const sig = crypto.createSign('RSA-SHA256').update(`${head}.${claim}`).sign(key.private_key)
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claim}.${b64(sig)}` }),
  })
  if (!r.ok) throw new Error(`Drive auth ${r.status}`)
  const j = (await r.json()) as { access_token: string; expires_in: number }
  cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 }
  return cached.token
}

/** Files directly inside a folder (shared drives included), newest first. */
export async function listFolder(folderId: string, extra = ''): Promise<DriveFile[]> {
  const out: DriveFile[] = []
  let page = ''
  do {
    const q = `'${folderId.replace(/'/g, '')}' in parents and trashed = false${extra ? ` and ${extra}` : ''}`
    const u = new URL('https://www.googleapis.com/drive/v3/files')
    u.search = new URLSearchParams({
      q, pageSize: '1000', orderBy: 'modifiedTime desc', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true', corpora: 'allDrives',
      fields: 'nextPageToken, files(id, name, mimeType, modifiedTime, imageMediaMetadata(width, height))', ...(page ? { pageToken: page } : {}),
    }).toString()
    const r = await fetch(u, { headers: { authorization: `Bearer ${await token()}` }, signal: AbortSignal.timeout(20000) })
    if (!r.ok) throw new Error(`Drive list ${r.status}`)
    const j = (await r.json()) as { files: DriveFile[]; nextPageToken?: string }
    out.push(...j.files)
    page = j.nextPageToken || ''
  } while (page)
  return out
}

export async function download(fileId: string): Promise<Buffer> {
  const r = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`, {
    headers: { authorization: `Bearer ${await token()}` }, signal: AbortSignal.timeout(30000),
  })
  if (!r.ok) throw new Error(`Drive download ${r.status}`)
  return Buffer.from(await r.arrayBuffer())
}
