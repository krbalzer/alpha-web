import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Nav } from '@/components/site/Nav'
import { JsonLd } from '@/components/site/JsonLd'
import { abs, describe, ORG, SITE } from '@/lib/site'
import { getNewsSlugs, getStory } from '@/lib/news'
import { PullQuote, type Q } from '../Quote'
import { Subscribe } from '../Subscribe'
import '../news.css'

export const revalidate = 300

export async function generateStaticParams() {
  return (await getNewsSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await getStory((await params).slug)
  if (!d) return {}
  const description = describe(d.s.sum)
  return {
    title: d.s.t, description, alternates: { canonical: `/news/${d.s.slug}` },
    openGraph: { type: 'article', title: d.s.t, description, url: `/news/${d.s.slug}`, images: d.s.img ? [d.s.img] : undefined },
    twitter: { card: 'summary_large_image', title: d.s.t, description, images: d.s.img ? [d.s.img] : undefined },
  }
}

/** The story with its quotes set in: the first after the second paragraph, the next after the fourth, and so on. */
function Story({ html, quotes }: { html: string; quotes: Q[] }) {
  const paras = html.split(/(?<=<\/p>)/)
  const out: React.ReactNode[] = []
  let qi = 0
  paras.forEach((p, i) => {
    out.push(<div key={'p' + i} dangerouslySetInnerHTML={{ __html: p }} />)
    if ((i + 1) % 2 === 0 && qi < quotes.length && i < paras.length - 1) out.push(<PullQuote key={'q' + qi} q={quotes[qi++]} />)
  })
  while (qi < quotes.length) out.push(<PullQuote key={'q' + qi} q={quotes[qi++]} />)
  return <div className="nw_story">{out}</div>
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getStory((await params).slug)
  if (!d) notFound()
  const { s, story, quotes, chapters, release, rail, timeline, share, more } = d
  return (
    <div className="pg-news">
      <JsonLd data={[
        {
          '@type': 'NewsArticle', '@id': `${abs('/news/' + s.slug)}#article`, url: abs('/news/' + s.slug), headline: s.t, description: describe(s.sum),
          ...(s.img ? { image: [s.img] } : {}), datePublished: d.iso.published, dateModified: d.iso.modified,
          author: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] }, inLanguage: 'en-US',
          ...(rail ? { about: { '@type': 'Organization', name: rail.name, url: abs(rail.href) } } : {}),
          ...(quotes.length ? { mentions: quotes.map((q) => ({ '@type': 'Person', name: q.name, ...(q.href ? { url: abs(q.href) } : {}) })) } : {}),
        },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'News', item: `${SITE}/news` },
          { '@type': 'ListItem', position: 2, name: s.t, item: abs('/news/' + s.slug) },
        ] },
      ]} />
      <Nav />
      <article>
        <header className="wrap nw_ah">
          <div className="nw_crumb"><a className="tlink" href="/news">← News</a><span className="nw_chip">{s.tag}</span>{s.ptr ? <span className="nw_chip">PTR {s.ptr}</span> : null}</div>
          <div className="nw_crumb">{s.isRelease ? <span className="nw_chip is-pr">Official release attached</span> : null}<span className="nw_d">{s.d}</span>{s.upd ? <span className="nw_chip is-up">Updated {s.upd}</span> : null}</div>
          <h1>{s.t}</h1>
          {s.sum ? <p className="nw_sf">{s.sum}</p> : null}
        </header>
        {s.img ? <div className="wrap"><div className="nw_aimg"><img src={s.img} alt="" fetchPriority="high" /></div></div> : null}

        <div className="wrap nw_agrid">
          <div>
            {story ? <Story html={story} quotes={quotes} /> : null}
            {chapters.length ? (
              <div className="nw_chs">
                {chapters.map((c, i) => (
                  <section key={i} className="nw_ch">
                    <p className="nw_d">{c.d}</p>
                    <h2>{c.heading}</h2>
                    {c.body ? c.body.split(/\n{2,}/).map((t, j) => <p key={j}>{t}</p>) : null}
                    {c.photos.length ? <div className={'nw_chp n' + Math.min(c.photos.length, 3)}>{c.photos.map((u) => <div key={u}><img src={u} alt="" loading="lazy" /></div>)}</div> : null}
                  </section>
                ))}
              </div>
            ) : null}
            {release ? (
              story ? (
                <details className="nw_rel">
                  <summary><span><span className="eyebrow">The official release</span><b>As distributed on PR Newswire</b><span className="nw_d">{release.d}</span></span><span className="tlink">Show the full release</span></summary>
                  <h3>{release.title}</h3>
                  {release.dek ? <p className="nw_rdek">{release.dek}</p> : null}
                  <div className="nw_rbody" dangerouslySetInnerHTML={{ __html: release.body }} />
                  {release.url ? <a className="btn" href={release.url} target="_blank" rel="noopener">View on PR Newswire ↗</a> : null}
                </details>
              ) : (
                <div className="nw_rel is-main">
                  <p className="eyebrow">The official release · as distributed on PR Newswire</p>
                  {release.dek ? <p className="nw_rdek">{release.dek}</p> : null}
                  <div className="nw_rbody" dangerouslySetInnerHTML={{ __html: release.body }} />
                  {quotes.length ? quotes.map((q, i) => <PullQuote key={i} q={q} />) : null}
                  {release.url ? <a className="btn" href={release.url} target="_blank" rel="noopener">View on PR Newswire ↗</a> : null}
                </div>
              )
            ) : null}
          </div>
          <aside className="nw_rail">
            {rail ? (
              <div className="nw_box">
                <p className="nw_k">In this story</p>
                <div className="nw_brand">
                  <span className="nw_mark">{rail.mark ? <img src={rail.mark} alt="" /> : rail.init}</span>
                  <div><b>{rail.name}</b><span>PTR {rail.ptr}{rail.joined ? ` · Joined ${rail.joined}` : ''}</span></div>
                </div>
                <dl>
                  {rail.founders.length ? <><dt>{rail.founders.length > 1 ? 'Founders' : 'Founder'}</dt><dd>{rail.founders.map((f) => <a key={f.href} className="nw_fd" href={f.href}>{f.img ? <img src={f.img} alt="" /> : null}{f.name}</a>)}</dd></> : null}
                  {rail.where ? <><dt>Locations</dt><dd>{rail.where}</dd></> : null}
                </dl>
                <div className="nw_links"><a className="tlink" href={rail.href}>Brand page</a><a className="tlink" href={rail.map}>On the map</a></div>
              </div>
            ) : null}
            <div className="nw_box"><p className="nw_k">Share</p><div className="nw_share"><a className="btn" href={share.li} target="_blank" rel="noopener">LinkedIn</a><a className="btn" href={share.x} target="_blank" rel="noopener">X</a></div></div>
          </aside>
        </div>
      </article>

      {rail && timeline.length > 1 ? (
        <section className="nw_since">
          <div className="wrap">
            <p className="eyebrow">Since partnering</p>
            <h2>{rail.name}<br />with Alpha</h2>
            <div className="nw_tl">
              {timeline.map((e, i) => (
                <div key={i} className="nw_ev">{e.href ? <a href={e.href}><span className="nw_d">{e.when}</span><b>{e.line}</b></a> : <><span className="nw_d">{e.when}</span><b>{e.line}</b></>}</div>
              ))}
              <div className="nw_ev is-next"><span className="nw_d">Next</span><b>New milestones land here</b></div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="wrap">
        <div className="nw_endsub">
          <div><p className="eyebrow">The Standard</p><h3>New partners, openings and Labs, once a month.</h3></div>
          <Subscribe source={`news/${s.slug}`} />
        </div>
      </section>

      {more.length ? (
        <section className="wrap nw_more">
          <p className="eyebrow">More news</p>
          <div className="nw_cards">
            {more.map((x) => (
              <a key={x.slug} className="nw_card" href={x.href}>
                <div className="nw_cimg">{x.img ? <img src={x.img} alt="" loading="lazy" /> : null}</div>
                <div className="nw_meta"><span className="nw_chip">{x.tag}</span><span className="nw_d">{x.d}</span></div>
                <h3>{x.t}</h3>
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
