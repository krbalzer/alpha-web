import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Nav } from '@/components/site/Nav'
import { NOTES } from '@/lib/content/notes'
import './note.css'

/** A personal note linked from a team profile (John's note on sales meetings). Only people with a note have this page. */
export const revalidate = 300
export const dynamicParams = false
export async function generateStaticParams() {
  return [{ dept: 'leadership', person: 'john-wheeler' }]
}

const load = async (params: Promise<{ dept: string; person: string }>) => {
  const { person } = await params
  const n = NOTES[person]
  return n && n.slug === 'sales-meetings' ? { n, person } : null
}

export async function generateMetadata({ params }: { params: Promise<{ dept: string; person: string }> }): Promise<Metadata> {
  const d = await load(params)
  return d ? { title: `${d.n.title} | John Wheeler`, description: d.n.paras[0] } : {}
}

export default async function Page({ params }: { params: Promise<{ dept: string; person: string }> }) {
  const d = await load(params)
  if (!d) notFound()
  const { dept } = await params
  return (
    <div className="pg-note">
      <Nav />
      <main className="nt_wrap">
        <a className="nt_back" href={`/team/${dept}/${d.person}`}>← John Wheeler, CEO</a>
        <article className="nt_card">
          <p className="nt_eyebrow">{d.n.title}</p>
          {d.n.paras.map((p, i) => <p key={i} className="nt_p">{p}</p>)}
          <p className="nt_sign">{d.n.sign}</p>
        </article>
        <a className="nt_cta" href={d.n.cta.href}>{d.n.cta.t} →</a>
      </main>
    </div>
  )
}
