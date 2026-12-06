import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getShow, getShows } from '@/lib/pages'
import { ArtToContent } from '@/components/site/ArtToContent'
import { JsonLd } from '@/components/site/JsonLd'
import { abs, ORG } from '@/lib/site'
import ShowView from './ShowView'

export const revalidate = 300

export async function generateStaticParams() {
  return (await getShows()).map((s) => ({ show: s.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ show: string }> }): Promise<Metadata> {
  const d = await getShow((await params).show)
  if (!d) return {}
  return {
    title: d.show.name, description: d.seo.description || d.show.tag,
    alternates: { canonical: d.seo.path },
    openGraph: { type: 'website', title: d.show.name, description: d.seo.description || d.show.tag, url: d.seo.path, images: d.show.art ? [d.show.art] : undefined },
  }
}

export default async function Page({ params }: { params: Promise<{ show: string }> }) {
  const data = await getShow((await params).show)
  if (!data) notFound()
  return (
    <>
      <JsonLd data={{
        '@type': 'PodcastSeries', '@id': `${abs(data.seo.path)}#series`, name: data.show.name, url: abs(data.seo.path),
        description: data.seo.description || data.show.tag, ...(data.show.art ? { image: data.show.art } : {}), ...(data.seo.rss ? { webFeed: data.seo.rss } : {}),
        ...(data.seo.hosts.length ? { author: data.seo.hosts.map((h) => ({ '@type': 'Person', name: h.name, ...(h.href ? { url: h.href } : {}) })) } : {}),
        publisher: { '@id': ORG['@id'] }, inLanguage: 'en-US',
        hasPart: data.seo.latest.map((e) => ({ '@type': 'PodcastEpisode', name: e.name, url: abs(e.path), ...(e.published ? { datePublished: e.published } : {}) })),
      }} />
      <ShowView key={data.show.name} data={data} />
      <ArtToContent />
    </>
  )
}
