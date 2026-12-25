import { getEpisodes, getShows } from '@/lib/pages'
import { getNewsIndex } from '@/lib/news'
import { SITE } from '@/lib/site'
import { PROFILE_EXTRAS } from '@/lib/content/profile-extras'
import { cleanTitle } from '@/lib/episode-title'
import type { Show } from '@/payload-types'

export const revalidate = 3600

/** A plain map of the site for AI assistants (llmstxt.org): who Alpha is, the shows, recent episodes, recent news. */
export async function GET() {
  const [shows, eps, news] = await Promise.all([getShows(), getEpisodes(), getNewsIndex()])
  const line = (t: string, path: string, note = '') => `- [${t}](${SITE}${path})${note ? `: ${note}` : ''}`
  const one = (t?: string | null) => (t || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s/)[0] || ''
  const body = [
    '# Alpha Aesthetics Partners',
    '',
    `> A national partnership of medical aesthetics practices, ${news.facts.brands} brands in ${news.facts.locations} locations across ${news.facts.states} states. Partners keep their brand, their team and their clinical judgment; Alpha runs the operations behind them.`,
    '',
    '## About',
    line('How partnership works', '/how-it-works'),
    line('About Alpha', '/about'),
    line('Partner practices and locations', '/locations'),
    line('The team', '/team'),
    line('Dr. Sebastian Cotofana, Chief Medical Officer', '/team/leadership/sebastian-cotofana', PROFILE_EXTRAS['sebastian-cotofana'].seo.description),
    line('News', '/news', 'new partners, openings, rebrands and Labs, with official releases attached'),
    '',
    '## Podcasts',
    ...shows.map((s) => line(s.name, s.href, one(s.raw.tagline))),
    '',
    '## Recent episodes',
    ...eps.slice(0, 60).map((e) => { const sh = e.show as Show; return line(`${cleanTitle(e.title, e.number).title} (${sh.name})`, `/podcasts/${sh.slug}/${e.slug}`, one(e.summary)) }),
    '',
    '## Recent news',
    ...news.items.slice(0, 20).map((n) => line(n.t, n.href, n.sum)),
    '',
    `Full index: ${SITE}/sitemap.xml`,
    '',
  ].join('\n')
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
