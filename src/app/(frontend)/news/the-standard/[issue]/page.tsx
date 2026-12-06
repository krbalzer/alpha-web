import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Nav } from '@/components/site/Nav'
import { getIssue, getIssueNumbers } from '@/lib/news'
import { Subscribe } from '../../Subscribe'
import '../../news.css'

export const revalidate = 300

export async function generateStaticParams() {
  return (await getIssueNumbers()).map((n) => ({ issue: String(n) }))
}

export async function generateMetadata({ params }: { params: Promise<{ issue: string }> }): Promise<Metadata> {
  const i = await getIssue(Number((await params).issue))
  return i ? { title: `The Standard, No. ${i.no}`, description: `${i.title}. ${i.month}.` } : {}
}

export default async function Page({ params }: { params: Promise<{ issue: string }> }) {
  const i = await getIssue(Number((await params).issue))
  if (!i) notFound()
  const [lead, ...rest] = i.items
  return (
    <div className="pg-news">
      <Nav />
      <section className="wrap nw_mast">
        <div className="nw_crumb"><a className="tlink" href="/news">← News</a></div>
        <h1>The<br />Standard</h1>
        <div className="nw_mastrow"><span>No. {i.no} · {i.month}</span><span>{i.items.length} {i.items.length === 1 ? 'story' : 'stories'}</span></div>
      </section>
      <section className="wrap nw_issuebody">
        {i.note ? <p className="nw_note">{i.note}<span>Lauren, Alpha</span></p> : null}
        {lead ? (
          <a className="nw_ilead" href={lead.href}>
            <div className="nw_cimg">{lead.img ? <img src={lead.img} alt="" /> : null}</div>
            <div className="nw_meta"><span className="nw_chip">{lead.tag}</span>{lead.ptr ? <span className="nw_chip">PTR {lead.ptr}</span> : null}</div>
            <h2>{lead.t}</h2>{lead.sum ? <p>{lead.sum}</p> : null}
            <span className="btn">Read the story →</span>
          </a>
        ) : null}
        {rest.length ? <p className="nw_k nw_also">Also this month</p> : null}
        {rest.map((x) => (
          <a key={x.slug} className="nw_irow" href={x.href}>
            <span className="nw_th">{x.img ? <img src={x.img} alt="" loading="lazy" /> : null}</span>
            <span><span className="nw_chip">{x.tag}</span><b>{x.t}</b>{x.sum ? <small>{x.sum}</small> : null}</span>
          </a>
        ))}
        <div className="nw_endsub is-inline"><div><p className="eyebrow">Get the next one</p><h3>The Standard, once a month.</h3></div><Subscribe source={`news/the-standard/${i.n}`} /></div>
      </section>
    </div>
  )
}
