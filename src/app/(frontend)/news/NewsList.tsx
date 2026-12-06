'use client'
import { useMemo, useState } from 'react'

export type NewsItem = { slug: string; href: string; d: string; year: string; t: string; sum: string; tag: string; filter: string; ptr: string; isRelease: boolean; upd: boolean; img: string; brandName: string }

const Chips = ({ x }: { x: NewsItem }) => (
  <>
    <span className="nw_chip">{x.tag}</span>
    {x.ptr ? <span className="nw_chip">PTR {x.ptr}</span> : null}
    {x.isRelease ? <span className="nw_chip is-pr">Release</span> : null}
    {x.upd ? <span className="nw_chip is-up">Updated</span> : null}
  </>
)

/** Filters, search, the three newest as cards, then everything by year. */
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
              <div className="nw_meta"><Chips x={x} /><span className="nw_d">{x.d}</span></div>
              <h3>{x.t}</h3>
              {x.sum ? <p>{x.sum}</p> : null}
            </a>
          ))}
        </div>
      ) : null}
      {years.map((y) => (
        <div key={y.y} className="nw_year">
          <h4>{y.y}</h4>
          {y.items.map((x) => (
            <a key={x.slug} className="nw_row" href={x.href}>
              <span className="nw_d">{x.d.replace(/, \d{4}$/, '')}</span>
              <span className="nw_th">{x.img ? <img src={x.img} alt="" loading="lazy" /> : null}</span>
              <span className="nw_rt">{x.t}</span>
              <span className="nw_tags"><Chips x={x} /></span>
            </a>
          ))}
        </div>
      ))}
      {!shown.length ? <p className="nw_empty">Nothing matches that yet.</p> : null}
    </section>
  )
}
