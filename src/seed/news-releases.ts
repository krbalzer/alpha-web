import type { Payload } from 'payload'

/**
 * Links each News story to its release on PR Newswire (prnewswire.com/news/alpha-aesthetics-partners, Dec 2026),
 * keyed by the story's publish date. Fills empty links only. Stories that were never on the wire lose the
 * "Official release" badge (they came over from the old site's newsroom).
 * Not on the site on purpose: the Dec 3 2024 Cami release (names the former founder) and Aug 2 2023 Barbarino (partner 004, left).
 */
const PRN = 'https://www.prnewswire.com/news-releases/'
const LINKS: Record<string, string> = {
  '2026-05-19': 'alpha-aesthetics-partners-expands-presence-in-california-and-enters-colorado-through-partnership-with-preva-aesthetics-302776732.html',
  '2025-12-17': 'alpha-aesthetics-partners-proudly-announces-prive-med-spa-as-its-newest-partner-302645216.html',
  '2025-08-12': 'alpha-aesthetics-partners-expands-national-platform-with-opening-of-anne-therese-aesthetic-medicine-clinic-in-bonita-springs-fl-302528247.html',
  '2025-07-15': 'alpha-aesthetics-partners-expands-national-platform-with-new-esthetics-center-clinic-in-fair-oaks-ca-302505713.html',
  '2025-03-18': 'alpha-aesthetics-partners-welcomes-mint--needle-as-its-newest-partner-302405258.html',
  '2025-01-28': 'flawless-medspa--wellness-joins-alpha-aesthetics-partners-network-of-leading-practices-302362464.html',
  '2025-01-16': 'alpha-aesthetics-partners-reflects-on-a-year-of-growth-community-and-innovation-in-2024-302353538.html',
  '2025-01-07': 'alpha-aesthetics-partners-announces-strategic-partnership-with-inbloom-health--medispa-302344766.html',
  '2024-07-31': 'alpha-aesthetics-partners-announces-significant-growth-and-new-state-expansions-302211703.html',
  '2024-05-29': 'alpha--aesthetics-partners-welcomes-dontage-into-its-growing-network-302158146.html',
  '2024-05-14': 'alpha-aesthetics-partners-announces-partnership-with-rn-esthetics-led-by-michelle-doran-302145109.html',
  '2024-01-30': 'anne-therese-aesthetic-medicine-joins-alpha-aesthetics-partners-302047482.html',
  '2023-12-19': 'alpha-aesthetics-partners-welcomes-the-williams-center-and-dr-edwin-williams-302019239.html',
  '2023-10-20': 'alpha-aesthetics-partners-announces-strategic-partnership-with-the-laser-center-of-marin-301994937.html', // on the wire Nov 21 2023
  '2023-07-25': 'alpha-aesthetics-partners-announces-partnership-with-refined-aesthetics-301884474.html',
  '2023-06-06': 'holden-timeless-beauty-partners-with-alpha-aesthetics-partners-301843792.html',
}
/** Old-site newsroom posts that never went on the wire. */
const NOT_ON_WIRE = ['2023-04-10', '2024-01-10', '2024-10-22', '2024-10-29', '2024-11-20']

export async function linkReleases(p: Payload) {
  const r = await p.find({ collection: 'articles', limit: 500, depth: 0, pagination: false, overrideAccess: true, select: { published: true, releaseUrl: true, isRelease: true } as never })
  let linked = 0, cleared = 0
  for (const a of r.docs as { id: number; published?: string; releaseUrl?: string | null; isRelease?: boolean | null }[]) {
    const d = a.published ? new Date(a.published).toISOString().slice(0, 10) : ''
    if (a.releaseUrl) continue
    if (LINKS[d]) { await p.update({ collection: 'articles', id: a.id, overrideAccess: true, data: { releaseUrl: PRN + LINKS[d], isRelease: true } as never }); linked++ }
    else if (NOT_ON_WIRE.includes(d) && a.isRelease !== false) { await p.update({ collection: 'articles', id: a.id, overrideAccess: true, data: { isRelease: false } as never }); cleared++ }
  }
  if (linked || cleared) console.log(`news: ${linked} release links, ${cleared} marked not on the wire`)
}
