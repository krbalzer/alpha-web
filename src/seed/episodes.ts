/**
 * Episodes import from each show's RSS feed (Libsyn). Runs in prebuild on every deploy, so new episodes appear without anyone touching the CMS.
 * Feed URL: the show's "Libsyn RSS URL", or resolved once from its Apple Podcasts link and saved back.
 * Upserts by RSS guid. Hand edits (chapters, guests, tags, quotes, transcript) are never overwritten; only feed fields refresh.
 *
 *   pnpm import:episodes            # standalone
 */
import fs from 'node:fs'
import path from 'node:path'
import type { Payload } from 'payload'

type Item = { guid: string; title: string; published: string; audioUrl: string; duration: number; number: number | null; summary: string }

const text = (x: string) =>
  x.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
const tag = (item: string, name: string) => { const m = item.match(new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + name + '>')); return m ? text(m[1]) : '' }
const slugify = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70).replace(/-$/, '')
const secs = (d: string) => (d.includes(':') ? d.split(':').reduce((a, n) => a * 60 + Number(n || 0), 0) : Number(d) || 0)

export function parseFeed(xml: string): Item[] {
  return (xml.match(/<item>[\s\S]*?<\/item>/g) || []).map((it) => {
    const enc = it.match(/<enclosure[^>]*url="([^"]+)"/)
    const ep = tag(it, 'itunes:episode')
    return {
      guid: tag(it, 'guid'), title: tag(it, 'itunes:title') || tag(it, 'title'), published: new Date(tag(it, 'pubDate')).toISOString(),
      audioUrl: enc ? enc[1].replace(/&amp;/g, '&') : '', duration: secs(tag(it, 'itunes:duration')), number: ep ? Number(ep) : null,
      summary: (tag(it, 'itunes:summary') || tag(it, 'description')).slice(0, 1200),
    }
  }).filter((i) => i.guid && i.audioUrl && i.title)
}

async function feedFor(p: Payload, show: { id: number; rss?: string | null; links?: { apple?: string | null } | null; name: string }) {
  if (show.rss) return show.rss
  const id = show.links?.apple?.match(/id(\d+)/)?.[1]
  if (!id) return null
  const r = await fetch(`https://itunes.apple.com/lookup?id=${id}`, { signal: AbortSignal.timeout(10000) })
  const url = ((await r.json()) as { results?: { feedUrl?: string }[] }).results?.[0]?.feedUrl
  if (url) await p.update({ collection: 'shows', id: show.id, data: { rss: url } })
  return url || null
}


/** Shows added after the Webflow import. Created once (by slug); after that only the artwork syncs (new filename = new art). */
const NEW_SHOWS = [{
  slug: 'white-coat-entrepreneur', name: 'The White Coat Entrepreneur', short: 'WCE', order: 7, bg: '#1F2433', fg: '#FFFFFF',
  art: 'wce-art-4.jpg', rss: 'https://rss.libsyn.com/shows/634274/destinations/5602059.xml',
  apple: 'https://podcasts.apple.com/us/podcast/the-white-coat-entrepreneur/id1491976901',
  tagline: "Physicians have been sold out by the system, and there's no one teaching doctors the business of medicine. In this podcast, Dr. Edwin Williams helps physician entrepreneurs learn to think like a small business person, develop an organic culture, understand the importance of planning, and acquire with purpose.",
}]

async function upload(p: Payload, name: string, alt: string) {
  const hit = (await p.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0 })).docs[0]
  if (hit) return hit.id as number
  const file = path.resolve(process.cwd(), 'src/seed/media/podcasts', name)
  if (!fs.existsSync(file)) return undefined
  const data = fs.readFileSync(file)
  return (await p.create({ collection: 'media', data: { alt }, file: { data, mimetype: 'image/jpeg', name, size: data.length } })).id as number
}

/** Artwork for existing shows, by slug. Files in src/seed/media/podcasts; a new filename swaps the art on the next build. */
/** Show colors that ride along with an art swap (set once, when that art lands; the CMS wins after). */
const SHOW_COLORS: Record<string, { bg: string; fg: string }> = {
  'the-great-friends-podcast': { bg: '#444446', fg: '#F5EDDE' },
  // walnut table and cream type from the new cover (Dec 2026)
  'med-spa-marketing-group-chat': { bg: '#4E3626', fg: '#EDE4CF' },
  // olive studio wall and cream type from the new cover (Dec 2026)
  'operation-med-spa': { bg: '#4A4834', fg: '#F3EEDD' },
}

const SHOW_ART: Record<string, string> = {
  'holding-time-back': 'htb-art-3.jpg',
  'dear-tiffany': 'dt-art-2.jpg',
  'the-great-friends-podcast': 'gf-art-4.jpg',
  'med-spa-marketing-group-chat': 'msm-art-2.jpg',
  'operation-med-spa': 'oms-art-2.jpg',
}

async function syncArt(p: Payload) {
  for (const [slug, art] of Object.entries(SHOW_ART)) {
    const s = (await p.find({ collection: 'shows', where: { slug: { equals: slug } }, limit: 1, depth: 1 })).docs[0] as { id: number; name: string; artwork?: { filename?: string } | null } | undefined
    if (!s || s.artwork?.filename === art) continue
    const artwork = await upload(p, art, s.name)
    if (artwork) { await p.update({ collection: 'shows', id: s.id, data: { artwork, ...(SHOW_COLORS[slug] || {}) } as never }); p.logger.info(`episodes: new artwork for ${s.name}`) }
  }
}

async function ensureShows(p: Payload) {
  await syncArt(p)
  for (const x of NEW_SHOWS) {
    const have = (await p.find({ collection: 'shows', where: { slug: { equals: x.slug } }, limit: 1, depth: 1 })).docs[0] as { id: number; artwork?: { filename?: string } | null } | undefined
    if (have) {
      if (have.artwork?.filename !== x.art) {
        const artwork = await upload(p, x.art, x.name)
        if (artwork) { await p.update({ collection: 'shows', id: have.id, data: { artwork } as never }); p.logger.info(`episodes: new artwork for ${x.name}`) }
      }
      continue
    }
    const artwork = await upload(p, x.art, x.name)
    await p.create({ collection: 'shows', data: {
      name: x.name, short: x.short, slug: x.slug, order: x.order, bg: x.bg, fg: x.fg, tagline: x.tagline, rss: x.rss,
      links: { apple: x.apple }, artwork, featured: false, live: true,
    } as never })
    p.logger.info(`episodes: created show ${x.name}`)
  }
}

export async function importEpisodes(p: Payload) {
  await ensureShows(p)
  const shows = (await p.find({ collection: 'shows', limit: 50, depth: 0 })).docs
  let added = 0, updated = 0
  for (const s of shows) {
    try {
      const url = await feedFor(p, s)
      if (!url) { p.logger.info(`episodes: ${s.name}: no feed (add the Libsyn RSS URL or an Apple Podcasts link)`); continue }
      const xml = await (await fetch(url, { signal: AbortSignal.timeout(15000) })).text()
      const items = parseFeed(xml)
      const have = new Map((await p.find({ collection: 'episodes', where: { show: { equals: s.id } }, limit: 5000, depth: 0, select: { guid: true } })).docs.map((d) => [d.guid, d.id]))
      for (const i of items) {
        const data = { title: i.title, show: s.id, published: i.published, audioUrl: i.audioUrl, duration: i.duration, number: i.number, guid: i.guid }
        const id = have.get(i.guid)
        if (id) { if (process.env.REFRESH_EPISODES === '1') { await p.update({ collection: 'episodes', id, data }); updated++ } continue }
        else { await p.create({ collection: 'episodes', data: { ...data, summary: i.summary, live: true, slug: `${slugify(i.title)}-${i.guid.replace(/[^a-z0-9]/gi, '').slice(-6).toLowerCase()}` } }); added++ }
      }
      p.logger.info(`episodes: ${s.name}: ${items.length} in feed`)
    } catch (e) {
      p.logger.warn(`episodes: ${s.name}: skipped (${(e as Error).message})`)
    }
  }
  p.logger.info(`episodes: ${added} added, ${updated} refreshed`)
}
