import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProfile, getTeamParams } from '@/lib/pages'
import ProfileView from './ProfileView'
import { JsonLd } from '@/components/site/JsonLd'
import { PROFILE_EXTRAS } from '@/lib/content/profile-extras'
import { ORG, abs } from '@/lib/site'

export const revalidate = 300

export async function generateStaticParams() {
  return (await getTeamParams()).people
}

export async function generateMetadata({ params }: { params: Promise<{ dept: string; person: string }> }): Promise<Metadata> {
  const { dept, person } = await params
  const d = await getProfile(dept, person)
  const m = d?.team[d.start]
  if (!m) return {}
  const x = PROFILE_EXTRAS[m.slug]
  const title = x?.seo.title || `${m.first} ${m.last}, ${m.title}`, description = x?.seo.description || `${m.first} ${m.last} is ${m.title} at Alpha Aesthetics Partners.`
  const img = x?.portrait.src || m.img
  return { title, description, alternates: { canonical: m.href }, openGraph: { type: 'profile', title, description, url: m.href, siteName: 'Alpha Aesthetics Partners', images: img ? [img] : undefined } }
}

export default async function Page({ params }: { params: Promise<{ dept: string; person: string }> }) {
  const { dept, person } = await params
  const data = await getProfile(dept, person)
  if (!data) notFound()
  const m = data.team[data.start], x = PROFILE_EXTRAS[m.slug], page = abs(m.href)
  // who this is and that Alpha employs them, for search engines and AI assistants
  const ld = [
    { '@type': 'ProfilePage', '@id': `${page}#page`, url: page, mainEntity: { '@id': `${page}#person` }, publisher: { '@id': ORG['@id'] } },
    {
      '@type': 'Person', '@id': `${page}#person`, url: page, name: x?.seo.name || `${m.first} ${m.last}`, jobTitle: x?.seo.jobTitle || m.title,
      honorificPrefix: x?.seo.prefix, honorificSuffix: x?.seo.suffix, description: x?.seo.description, worksFor: { '@type': 'Organization', '@id': ORG['@id'], name: ORG.name, url: ORG.url },
      image: m.img ? abs(m.img) : undefined, knowsAbout: x?.seo.knowsAbout, affiliation: x?.seo.affiliation.map((name) => ({ '@type': 'Organization', name })),
      sameAs: x?.seo.sameAs || (m.linkedin ? [m.linkedin] : undefined),
      subjectOf: x?.record.map((r) => ({ '@type': r.group === 'Studies' ? 'ScholarlyArticle' : r.group === 'Books' ? 'Book' : 'Article', name: r.title, url: r.url, datePublished: r.year })),
    },
  ]
  return <><JsonLd data={ld} /><ProfileView key={dept + person} data={data} /></>
}
