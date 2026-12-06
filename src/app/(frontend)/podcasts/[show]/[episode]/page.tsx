import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getEpisodePage } from '@/lib/pages'
import { JsonLd } from '@/components/site/JsonLd'
import { abs, ORG, SITE } from '@/lib/site'
import EpisodeView from './EpisodeView'

export const revalidate = 300

const secs = (at: string) => String(at || '0').split(':').reduce((v, n) => v * 60 + +n, 0)

export async function generateMetadata({ params }: { params: Promise<{ show: string; episode: string }> }): Promise<Metadata> {
  const { show, episode } = await params
  const d = await getEpisodePage(show, episode)
  if (!d) return {}
  const img = d.seo.image || d.ep.poster || d.show.art
  const title = `${d.seo.title} / ${d.show.name}`
  return {
    title, description: d.seo.description,
    alternates: { canonical: d.seo.path },
    openGraph: { type: 'article', title, description: d.seo.description, url: d.seo.path, siteName: 'Alpha Aesthetics Partners', images: img ? [img] : undefined, publishedTime: d.seo.published || undefined, audio: d.seo.audio ? [{ url: d.seo.audio }] : undefined },
    twitter: { card: 'summary_large_image', title, description: d.seo.description, images: img ? [img] : undefined },
  }
}

export default async function Page({ params }: { params: Promise<{ show: string; episode: string }> }) {
  const { show, episode } = await params
  const data = await getEpisodePage(show, episode)
  if (!data) notFound()
  const s = data.seo, url = abs(s.path), img = s.image || data.ep.poster || data.show.art
  const person = (p: (typeof s.people)[number]) => ({ '@type': 'Person', name: p.name, ...(p.href ? { url: p.href } : {}), ...(p.img ? { image: p.img } : {}) })
  const graph = [
    {
      '@type': 'PodcastEpisode', '@id': `${url}#episode`, url, name: data.ep.title, headline: s.title, description: s.description,
      ...(s.n ? { episodeNumber: s.n } : {}), ...(s.published ? { datePublished: s.published } : {}), ...(s.modified ? { dateModified: s.modified } : {}),
      ...(s.duration ? { timeRequired: s.duration } : {}), ...(img ? { image: img } : {}),
      partOfSeries: { '@type': 'PodcastSeries', '@id': `${abs(s.showPath)}#series`, name: data.show.name, url: abs(s.showPath) },
      ...(s.audio ? { associatedMedia: { '@type': 'AudioObject', contentUrl: s.audio, encodingFormat: 'audio/mpeg', ...(s.duration ? { duration: s.duration } : {}) } } : {}),
      ...(data.ep.yt ? { video: { '@type': 'VideoObject', name: data.ep.title, description: s.description, thumbnailUrl: data.ep.poster, embedUrl: `https://www.youtube.com/embed/${data.ep.yt}`, contentUrl: data.ep.video, ...(s.published ? { uploadDate: s.published } : {}), ...(s.duration ? { duration: s.duration } : {}) } } : {}),
      ...(s.people.filter((p) => p.role === 'Host').length ? { author: s.people.filter((p) => p.role === 'Host').map(person) } : {}),
      ...(s.people.filter((p) => p.role === 'Guest').length ? { actor: s.people.filter((p) => p.role === 'Guest').map(person) } : {}),
      ...(s.topics.length ? { keywords: s.topics.join(', '), about: s.topics.map((t) => ({ '@type': 'Thing', name: t })) } : {}),
      ...(s.chapters.length ? { hasPart: s.chapters.map((c) => ({ '@type': 'Clip', name: c.t, startOffset: secs(c.at), url: `${url}#t=${secs(c.at)}` })) } : {}),
      publisher: { '@id': ORG['@id'] }, inLanguage: 'en-US',
    },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Podcasts', item: `${SITE}/podcasts` },
      { '@type': 'ListItem', position: 2, name: data.show.name, item: abs(s.showPath) },
      { '@type': 'ListItem', position: 3, name: data.ep.title, item: url },
    ] },
  ]
  return (
    <>
      <JsonLd data={graph} />
      <EpisodeView key={episode} data={data} />
    </>
  )
}
