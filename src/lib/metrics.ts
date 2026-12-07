import 'server-only'
import { cache } from 'react'
import type { Where } from 'payload'
import { db } from './data'
import workContent from '@/seed/content/work.json'

/**
 * Live counts for team hero metrics ("Count from" on a metric). Counted from the site on every build, so they
 * stay true without anyone typing a number. since: only count from that month (when the person joined).
 */
export type CountSource = 'releases' | 'rebrands' | 'partners' | 'msm' | 'issues'

const LIVE: Where = { live: { equals: true } }
const after = (field: string, since?: string | null): Where[] => (since ? [{ [field]: { greater_than_equal: since } }] : [])

/** Rebrands are the Work case studies that were rebrands (an entry with a kind, e.g. "Shoot + website", was not). */
const rebrands = (since?: string | null) => {
  const from = since ? new Date(since).getTime() : 0
  return Object.entries(workContent as Record<string, { date?: string; kind?: string }>)
    .filter(([k, w]) => !k.startsWith('_') && !w.kind && w.date && new Date(`1 ${w.date}`).getTime() >= from).length
}

export const countFor = cache(async (source: CountSource, since?: string | null): Promise<number | null> => {
  if (source === 'rebrands') return rebrands(since)
  const p = await db()
  const n = (collection: 'articles' | 'episodes' | 'issues', where: Where) => p.count({ collection, where }).then((r) => r.totalDocs)
  switch (source) {
    case 'releases': return n('articles', { and: [LIVE, { isRelease: { equals: true } }, ...after('published', since)] })
    case 'partners': return n('articles', { and: [LIVE, { category: { in: ['New partner', 'Partnership'] } }, ...after('published', since)] })
    case 'msm': return n('episodes', { and: [LIVE, { 'show.slug': { equals: 'med-spa-marketing-group-chat' } }, ...after('published', since)] })
    case 'issues': return n('issues', { and: [LIVE, ...after('month', since)] })
    default: return null
  }
})

/** A hero metric as shown: the live count when it has one (left out at zero), else the typed value. */
export async function metricOf(m: { value?: string | null; label?: string | null; count?: CountSource | null; since?: string | null }) {
  if (!m.count) return m.value ? { n: m.value, l: m.label || '' } : null
  const c = await countFor(m.count, m.since).catch(() => null)
  return c ? { n: String(c), l: m.label || '' } : null
}
