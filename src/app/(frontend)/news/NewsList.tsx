'use client'
import { useMemo, useState } from 'react'

export type NewsItem = { slug: string; href: string; d: string; year: string; t: string; sum: string; tag: string; filter: string; ptr: string; isRelease: boolean; upd: boolean; img: string; brandName: string }

/** The ledger line under a title: tag, partner number, release, in one mono run. */
const Meta = ({ x }: { x: NewsItem }) => (
  <span className="nw_lmeta">{[x.tag, x.ptr ? `PTR ${x.ptr}` : '', x.upd ? 'Updated' : ''].filter(Boolean).join(' · ')}{x.isRelease ? <span className="nw_rel_dot">Release</span> : null}</span>
)

const Row = ({ x }: { x: NewsItem }) => (
  <a className="nw_row" href={x.href}>
    <span className="nw_d">{x.d.replace(/, \d{4}$/, '')}</span>
    <span className="nw_th">{x.img ? <img src={x.img} alt="" loading="lazy" /> : null}</span>
    <span className="nw_rt">{x.t}</span>
    <Meta x={x} />
  </a>
)

const PLURAL: Record<string, [string, string]> = { 'New partner': ['new partner', 'new partners'], Opening: ['opening', 'openings'], Rebrand: ['rebrand', 'rebrands'], Event: ['event', 'events'] }

/** A year as an editorial run: a photo spread with the year and what happened, then the ledger, broken once by a strip of photos. */
function Year({ y, items }: { y: string; items: NewsItem[] }) {
  const pics = items.filter((x) => x.img)
  const cover = pics.find((x) => x.filter === 'Openings' || x.filter === 'Rebrands') || pics[0]
  const stats = Object.entries(PLURAL).map(([tag, [one, many]]) => { const n = items.filter((x) => x.tag === tag).length; return n ? `${n} ${n === 1 ? one : many}` : '' }).filter(Boolean)
  const strip = pics.filter((x) => x !== cover).slice(0, 4)
  const out: React.ReactNode[] = []
  items.forEach((x, i) => {
    out.push(<Row key={x.slug} x={x} />)
    // one strip of the year's photos, no words, after the 6th row
    if (i === 5 && i < items.length - 1 && strip.length >= 3) out.push(<div key="strip" className={'nw_strip n' + strip.length}>{strip.map((p) => <a key={p.slug} href={p.href} aria-label={p.t}><img src={p.img} alt="" loading="lazy" /></a>)}</div>)
  })
  return (
    <section className="nw_year">
      {cover ? (
        <a className="nw_spread" href={cover.href}>
          <img src={cover.img} alt="" loading="lazy" />
          <span className="nw_sy">{y}</span>
          {stats.length ? <span className="nw_ss">{stats.join(' · ')}</span> : null}
          <span className="nw_sc">{cover.t} →</span>
        </a>
      ) : <h4 className="nw_yh">{y}</h4>}
      {out}
    </section>
  )
}

/** Filters, search, the three newest as cards, then everything by year. Filtering or searching collapses it to the plain ledger. */
export function NewsList({ items, counts, filters }: { items: NewsItem[]; counts: Record<string, number>; filters: string[] }) {
  const [f, setF] = useState('All')
  const [q, setQ] = useState('')
  const tabs = ['All', ...filters.filter((x) => counts[x] > 0), 'Official releases']
  const shown = useMemo(() => {
    const k = q.trim().toLowerCase()
    return items.filter((x) => (f === 'All' || (f === 'Official releases' ? x.isRelease : x.filter === f)) && (!k || (x.t + ' ' + x.sum + ' ' + x.brandName).toLowerCase().includes(k)))
  }, [items, f, q])
  const browsing = f === 'All' && !q.trim()
  const cards = browsing ? shown.slice(0, 3) : []
  const rest = browsing ? shown.slice(3) : shown
  const years = rest.reduce<{ y: string; items: NewsItem[] }[]>((acc, x) => {
    const last = acc[acc.length - 1]
    if (last && last.y === x.year) last.items.push(x); else acc.push({ y: x.year, items: [x] })
    return acc
  }, [])
  return (
    <section className="wrap nw_list">
      <div className="nw_bar">
        <div className="nw_tabs" role="tablist">
          {tabs.map((t) => (
            <button key={t} role="tab" aria-selected={f === t} className={'nw_tab' + (f === t ? ' is-on' : '')} onClick={() => setF(t)}>{t} <b>{counts[t] ?? 0}</b></button>
          ))}
        </div>
        <label className="nw_search"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="6" cy="6" r="4.6" stroke="currentColor" fill="none" strokeWidth="1.3" /><path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.3" /></svg><input type="search" placeholder="Search news" aria-label="Search news" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>
      {cards.length ? (
        <div className="nw_cards">
          {cards.map((x) => (
            <a key={x.slug} className="nw_card" href={x.href}>
              <div className="nw_cimg">{x.img ? <img src={x.img} alt="" loading="lazy" /> : null}</div>
              <div className="nw_meta"><span className="nw_d">{x.d}</span></div>
              <h3>{x.t}</h3>
              {x.sum ? <p>{x.sum}</p> : null}
              <Meta x={x} />
            </a>
          ))}
        </div>
      ) : null}
      {browsing
        ? years.map((y) => <Year key={y.y} y={y.y} items={y.items} />)
        : years.map((y) => (
          <section key={y.y} className="nw_year is-plain"><h4 className="nw_yh">{y.y}</h4>{y.items.map((x) => <Row key={x.slug} x={x} />)}</section>
        ))}
      {!shown.length ? <p className="nw_empty">Nothing matches that yet.</p> : null}
    </section>
  )
}
