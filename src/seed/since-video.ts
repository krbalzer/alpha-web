/**
 * AV1 renditions for the Since Alpha rebrand clips (src/seed/content/since-alpha.json → rebrand.items[].src *.mp4).
 * Downloads each H.264 clip from Blob, encodes AV1 at the same size (≤1080p, audio kept), uploads it to the CMS
 * (Media → Blob) and writes its URL to the item's `av1`. The H.264 file stays as the fallback.
 *
 *   pnpm since:video            # dry run, lists the clips without an AV1
 *   APPLY=1 pnpm since:video    # encode + upload + write since-alpha.json (commit the JSON after)
 *   ONLY=refined-aesthetics ... limit to one brand slug
 *
 * Needs ffmpeg with libsvtav1 (brew install ffmpeg). Encodes are cached in .video-cache/since/.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'
import config from '@payload-config'

const SA_BLOB = 'https://l61f00rkpzjhtyjz.public.blob.vercel-storage.com/since-alpha/'
const JSON_PATH = path.resolve('src/seed/content/since-alpha.json')
const apply = process.env.APPLY === '1'
const only = process.env.ONLY || null
const FF = process.env.FFMPEG || 'ffmpeg'
const cacheDir = path.resolve('.video-cache/since')
const mb = (f: string) => (fs.statSync(f).size / 1048576).toFixed(1) + 'MB'

type Item = { kind: string; src?: string; av1?: string; caption?: string }
type Entry = { rebrand?: { items: Item[] } }

const data = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8')) as Record<string, Entry>
const jobs = Object.entries(data).flatMap(([slug, e]) => (only && slug !== only ? [] : (e.rebrand?.items || []).filter((i) => i.src?.endsWith('.mp4') && !i.av1).map((i) => ({ slug, item: i }))))

if (!jobs.length) { console.log('since:video: every clip already has an AV1'); process.exit(0) }
if (!apply) { for (const j of jobs) console.log(`since:video: ${j.slug}: would encode ${j.item.src}`); console.log(`since:video: ${jobs.length} clips (dry run; APPLY=1 to encode + upload)`); process.exit(0) }

if (!execFileSync(FF, ['-hide_banner', '-encoders']).toString().includes('libsvtav1')) { console.error('since:video: ffmpeg is missing libsvtav1. brew install ffmpeg'); process.exit(1) }
fs.mkdirSync(cacheDir, { recursive: true })
const payload = await getPayload({ config })

for (const { slug, item } of jobs) {
  const src = /^https?:/.test(item.src!) ? item.src! : SA_BLOB + item.src
  const base = path.basename(item.src!, '.mp4')
  const inFile = path.join(cacheDir, base + '.src.mp4')
  const outFile = path.join(cacheDir, base + '.av1.mp4')
  if (!fs.existsSync(inFile)) {
    const r = await fetch(src)
    if (!r.ok) { console.warn(`since:video: ${slug}: ${src} → ${r.status}, skipped`); continue }
    fs.writeFileSync(inFile, Buffer.from(await r.arrayBuffer()))
  }
  if (!fs.existsSync(outFile)) {
    execFileSync(FF, ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', inFile, '-map', '0:v:0', '-map', '0:a?', '-vf', "scale=-2:'min(1080,ih)':flags=lanczos",
      '-c:v', 'libsvtav1', '-preset', '6', '-crf', '32', '-maxrate', '2M', '-bufsize', '4M', '-g', '48', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', outFile + '.part.mp4'],
      { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, SVT_LOG: '1' } })
    fs.renameSync(outFile + '.part.mp4', outFile)
  }
  // only keep the AV1 when it actually saves weight
  if (fs.statSync(outFile).size > fs.statSync(inFile).size * 0.85) { console.log(`since:video: ${slug}: ${item.src} AV1 ${mb(outFile)} vs ${mb(inFile)}, not worth it, skipped`); continue }
  const doc = await payload.create({ collection: 'media', data: { alt: `${slug} rebrand clip${item.caption ? ': ' + item.caption : ''}, AV1` } as never, filePath: outFile })
  item.av1 = (doc as { url?: string }).url || ''
  fs.writeFileSync(JSON_PATH, JSON.stringify(data, null, 2) + '\n')
  console.log(`since:video: ${slug}: ${item.src} ${mb(inFile)} → AV1 ${mb(outFile)}`)
}
process.exit(0)
