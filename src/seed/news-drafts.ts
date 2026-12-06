import type { Payload } from 'payload'

/**
 * Hidden News drafts for what is coming, so the story and the release are written before the day.
 * Created once each (by slug), live off; Lauren fills them in and switches Live on at close.
 * Never put deal terms or anything confidential in a draft: it becomes public the moment it goes live.
 */
const DRAFTS = [
  {
    slug: 'new-partner-vargas',
    title: '[Release headline, as distributed on PR Newswire]',
    headline: '[Practice name] joins Alpha',
    standfirst: '[One or two sentences: who Dr. Vargas is, where the practice is, what partnership means for it.]',
    category: 'New partner' as const,
    published: '2026-12-31T12:00:00.000Z', // placeholder: set to the announcement date
  },
]

export async function ensureNewsDrafts(p: Payload) {
  for (const d of DRAFTS) {
    const have = await p.find({ collection: 'articles', where: { slug: { equals: d.slug } }, limit: 1, depth: 0 })
    if (have.docs.length) continue
    await p.create({ collection: 'articles', data: { ...d, isRelease: true, live: false } })
    console.log(`news: hidden draft created (${d.slug})`)
  }
}
