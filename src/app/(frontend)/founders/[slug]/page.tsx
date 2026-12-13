import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Closer } from '@/components/site/Closer'
import { getFounder, getFounderSlugs } from '@/lib/pages'
import { getBrandIndex } from '@/lib/data'
import FounderView from './FounderView'

export const revalidate = 300

export async function generateStaticParams() {
  return (await getFounderSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await getFounder((await params).slug)
  return d ? { title: d.f.name, description: d.f.headline || `${d.f.role}, ${d.b.name}` } : {}
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const [data, brands] = await Promise.all([getFounder((await params).slug), getBrandIndex()])
  if (!data) notFound()
  return (
    <>
      {/* SSO-style slide between founders: cross-document view transition, direction set by the arrow or avatar clicked */}
      <style>{'@view-transition{navigation:auto}'}</style>
      <script dangerouslySetInnerHTML={{ __html: "try{var d=sessionStorage.getItem('fdir');sessionStorage.removeItem('fdir');document.documentElement.dataset.fdir=d||'fwd'}catch(e){}" }} />
      <FounderView key={data.f.name} data={data} brands={brands} />
      <Closer />
    </>
  )
}
