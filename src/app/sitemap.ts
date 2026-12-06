import type { MetadataRoute } from 'next'
import { getEpisodes, getNetworkAll, getShows, getTeamParams } from '@/lib/pages'
import { getNewsSlugs } from '@/lib/news'
import { SITE } from '@/lib/site'
import type { Show } from '@/payload-types'

export const revalidate = 3600

/** Every live public page. Episodes and News carry their dates so crawlers come back for the new ones. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [eps, shows, net, team, news] = await Promise.all([getEpisodes(), getShows(), getNetworkAll(), getTeamParams(), getNewsSlugs()])
  const u = (path: string, extra: Partial<MetadataRoute.Sitemap[number]> = {}) => ({ url: `${SITE}${path}`, ...extra })
  const fixed = ['', '/about', '/how-it-works', '/locations', '/team', '/podcasts', '/news', '/resources', '/careers', '/training', '/talk']
  return [
    ...fixed.map((p) => u(p, { changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.8 })),
    ...shows.map((s) => u(s.href, { changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...eps.map((e) => u(`/podcasts/${(e.show as Show).slug}/${e.slug}`, { lastModified: e.updatedAt || e.published || undefined, changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...news.map((slug) => u(`/news/${slug}`, { changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...net.brands.map((b) => u(`/brands/${b.slug}`, { lastModified: b.updatedAt, priority: 0.6 })),
    ...net.locations.map((l) => u(`/locations/${l.slug}`, { lastModified: l.updatedAt, priority: 0.6 })),
    ...net.founders.map((f) => u(`/founders/${f.slug}`, { lastModified: f.updatedAt, priority: 0.5 })),
    ...team.depts.map((d) => u(`/team/${d}`, { priority: 0.5 })),
    // executives also appear under Leadership; list each profile once, at its own department
    ...team.people.filter((p, i, all) => p.dept !== 'leadership' || !all.some((q) => q.person === p.person && q.dept !== 'leadership')).map((p) => u(`/team/${p.dept}/${p.person}`, { priority: 0.4 })),
  ]
}
