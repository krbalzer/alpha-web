/**
 * The site's Dropbox access (site@partnerwithalpha.com, Vercel env: DROPBOX_APP_KEY, DROPBOX_APP_SECRET, DROPBOX_REFRESH_TOKEN).
 *
 * What the site may do in the team's "4. M&A Pipeline" folder, and nothing else:
 *   1. findLeadFolder: read-only lookup when someone on New Partnerships links a lead to its folder.
 *   2. addPortalFile: add a prospect's upload to <lead folder>/From Company/Portal uploads/, never overwriting.
 * There is deliberately no move, rename, copy or delete here. Stage folders are moved by the team, by hand;
 * leads are stored by folder ID, which survives those moves.
 * DROPBOX_WRITES=off stops all writes without a deploy.
 */
const PIPELINE = '4. M&A Pipeline'
const LANDING = 'From Company/Portal uploads'

let cached: { token: string; until: number; root?: string } | null = null

export const dropboxReady = () => !!(process.env.DROPBOX_APP_KEY && process.env.DROPBOX_APP_SECRET && process.env.DROPBOX_REFRESH_TOKEN)
export const dropboxWrites = () => dropboxReady() && (process.env.DROPBOX_WRITES || '').toLowerCase() !== 'off'

async function token(): Promise<{ token: string; root?: string }> {
  if (cached && cached.until > Date.now()) return cached
  const r = await fetch('https://api.dropboxapi.com/oauth2/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: process.env.DROPBOX_REFRESH_TOKEN || '', client_id: process.env.DROPBOX_APP_KEY || '', client_secret: process.env.DROPBOX_APP_SECRET || '' }),
  })
  if (!r.ok) throw new Error(`Dropbox sign-in failed (${r.status})`)
  const j = (await r.json()) as { access_token: string; expires_in: number }
  cached = { token: j.access_token, until: Date.now() + (j.expires_in - 120) * 1000, root: cached?.root }
  if (!cached.root) {
    // team spaces: address paths from the team root so shared team folders resolve
    const a = await fetch('https://api.dropboxapi.com/2/users/get_current_account', { method: 'POST', headers: { authorization: `Bearer ${j.access_token}` } })
    if (a.ok) cached.root = ((await a.json()) as { root_info?: { root_namespace_id?: string } }).root_info?.root_namespace_id
  }
  return cached
}

async function rpc<T>(endpoint: string, body: unknown): Promise<T> {
  const t = await token()
  const r = await fetch(`https://api.dropboxapi.com/2/${endpoint}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${t.token}`, 'content-type': 'application/json', ...(t.root ? { 'Dropbox-API-Path-Root': JSON.stringify({ '.tag': 'root', root: t.root }) } : {}) },
    body: JSON.stringify(body),
  })
  if (!r.ok) throw new Error(`Dropbox ${endpoint} failed (${r.status}): ${(await r.text()).slice(0, 200)}`)
  return r.json() as Promise<T>
}

type Entry = { '.tag': string; name: string; id: string; path_display: string }
const folders = async (path: string) => (await rpc<{ entries: Entry[] }>('files/list_folder', { path, recursive: false, limit: 2000 })).entries.filter((e) => e['.tag'] === 'folder')

async function pipelinePath(): Promise<string> {
  const top = await folders('')
  const hit = top.find((e) => e.name === PIPELINE)
  if (hit) return hit.path_display
  for (const f of top) { const inner = (await folders(f.path_display)).find((e) => e.name === PIPELINE); if (inner) return inner.path_display }
  throw new Error(`The site can't see a "${PIPELINE}" folder. Check it's still shared with site@partnerwithalpha.com.`)
}

/** Read-only. Accepts a folder name or a Dropbox folder link; finds the one lead folder with that name inside any stage folder. */
export async function findLeadFolder(input: string): Promise<{ id: string; path: string }> {
  let name = input.trim()
  if (/^https?:\/\//.test(name)) name = decodeURIComponent(new URL(name).pathname.split('/').filter(Boolean).pop() || '')
  if (!name) throw new Error('Enter the lead\'s folder name (or paste its Dropbox link).')
  const root = await pipelinePath()
  const hits: Entry[] = []
  for (const stage of await folders(root)) for (const f of await folders(stage.path_display)) if (f.name.toLowerCase() === name.toLowerCase()) hits.push(f)
  if (!hits.length) throw new Error(`No folder named "${name}" in any ${PIPELINE} stage folder. The site never creates lead folders; make it in Dropbox first.`)
  if (hits.length > 1) throw new Error(`More than one folder named "${name}": ${hits.map((h) => h.path_display).join(', ')}. Paste the link to the right one.`)
  return { id: hits[0].id, path: hits[0].path_display }
}

/** The only write. Adds the file under the lead's folder in From Company/Portal uploads (Dropbox makes the folders if missing); a name clash gets a new name, nothing is replaced. */
export async function addPortalFile(folderId: string, name: string, bytes: Buffer): Promise<string> {
  if (!dropboxWrites()) throw new Error('Dropbox writes are off (DROPBOX_WRITES).')
  const base = (await rpc<{ path_display: string }>('files/get_metadata', { path: folderId })).path_display // follows the folder wherever the team moved it
  const t = await token()
  const r = await fetch('https://content.dropboxapi.com/2/files/upload', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${t.token}`, 'content-type': 'application/octet-stream',
      ...(t.root ? { 'Dropbox-API-Path-Root': JSON.stringify({ '.tag': 'root', root: t.root }) } : {}),
      // header must be ASCII: escape anything else
      'Dropbox-API-Arg': JSON.stringify({ path: `${base}/${LANDING}/${name}`, mode: 'add', autorename: true, mute: false }).replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')),
    },
    body: new Uint8Array(bytes),
  })
  if (!r.ok) throw new Error(`Dropbox upload failed (${r.status}): ${(await r.text()).slice(0, 200)}`)
  return ((await r.json()) as { path_display: string }).path_display
}
