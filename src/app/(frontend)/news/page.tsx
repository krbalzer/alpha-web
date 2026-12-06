import type { Metadata } from 'next'
import { Nav } from '@/components/site/Nav'
import { FILTERS, getNewsIndex } from '@/lib/news'
import { NewsList } from './NewsList'
import { Subscribe } from './Subscribe'
import { Who } from './Quote'
import './news.css'

export const revalidate = 300
export const metadata: Metadata = { alternates: { canonical: '/news' }, title: 'News', description: 'New partners, openings, people and programs across Alpha, newest first. Every official release is attached to the story it belongs to.' }

export default async function Page() {
  const { lead, items, counts, issue, facts } = await getNewsIndex()
  return (
    <div className="pg-news">
      <Nav />
      <section className="wrap nw_hero">
        <div><p className="eyebrow">News</p><h1>The network,<br />on the record</h1></div>
        <div className="nw_hside">
          <p>New partners, openings, people and programs across Alpha, newest first. Every official release is attached to the story it belongs to.</p>
          <Subscribe source="news" />
        </div>
      </section>

      {lead ? (
        <section className="wrap">
          <a className="nw_lead" href={lead.href}>
            <div className="nw_limg">{lead.img ? <img src={lead.img} alt="" fetchPriority="high" /> : null}</div>
            <div className="nw_ltxt">
              <div className="nw_chips"><span className="nw_chip">{lead.tag}</span>{lead.ptr ? <span className="nw_chip">{lead.brandName ? `${lead.brandName} · ` : ''}PTR {lead.ptr}</span> : null}{lead.isRelease ? <span className="nw_chip is-pr">Official release</span> : null}</div>
              <p className="nw_k">Latest · {lead.d}</p>
              <h2>{lead.t}</h2>
              {lead.sum ? <p className="nw_dek">{lead.sum}</p> : null}
              {lead.quote ? <div className="nw_lq"><p>“{lead.quote.text}”</p><Who q={{ ...lead.quote, href: '' }} /></div> : null}
              <span className="nw_lgo">Read the story →</span>
            </div>
          </a>
        </section>
      ) : null}

      {issue ? (
        <section className="wrap nw_issue">
          <div>
            <p className="eyebrow">The Standard · Monthly</p>
            <h2>No. {issue.no}</h2><p className="nw_mo">{issue.month}</p>
            <p className="nw_ip">Everything that went on the record this month, in one place. The same issue lands in inboxes on the 1st.</p>
            <a className="btn" href={issue.href}>Read the issue →</a>
          </div>
          <ol className="nw_items">
            {issue.items.slice(0, 5).map((x, i) => (
              <li key={x.slug}><a href={x.href}><span className="nw_n">{String(i + 1).padStart(2, '0')}</span><span className="nw_it">{x.t}{x.sum ? <small>{x.sum}</small> : null}</span><span className="nw_chip">{x.tag}</span></a></li>
            ))}
          </ol>
        </section>
      ) : null}

      <NewsList items={lead ? items.slice(1) : items} counts={counts} filters={[...FILTERS]} />

      <section className="nw_press">
        <div className="wrap">
          <p className="eyebrow">Press room</p>
          <h2>For press</h2>
          <div className="nw_pgrid">
            <div className="nw_pcol"><p className="nw_pk">Alpha in numbers, live from the network</p>
              <div className="nw_facts"><div><b>{facts.brands}</b><span>Brands</span></div><div><b>{facts.locations}</b><span>Locations</span></div><div><b>{facts.states}</b><span>States</span></div></div>
            </div>
            <div className="nw_pcol"><p className="nw_pk">Official releases</p><p className="nw_pp">Every release Alpha distributes on PR Newswire is kept here in full, attached to the story it belongs to.</p><a className="btn" href="https://www.prnewswire.com/news/alpha-aesthetics-partners/" target="_blank" rel="noopener">All releases on PR Newswire ↗</a></div>
            <div className="nw_pcol"><p className="nw_pk">Press contact</p><p className="nw_pp">Lauren, PR<br />Alpha Aesthetics Partners</p><a className="btn" href="/talk?ask=Press">Press inquiries →</a></div>
          </div>
        </div>
      </section>
    </div>
  )
}
