'use client'
/* Generated from design/boards/Founder.dc.html by tools/port/port_pages.py. Edit the board or the porter, not this file. */
import React from 'react'
import { Nav } from '@/components/site/Nav'
import { Inside } from '@/components/site/Inside'
import { useDC } from '@/lib/dc'
import { FounderEngine } from './engine'
import './page.css'

/** Which way the next founder slides in (read by the inline script in page.tsx). */
const fdir = (d: 'fwd' | 'back') => { try { sessionStorage.setItem('fdir', d) } catch {} }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function FounderView(props: any) {
  const v = useDC(FounderEngine, props)
  // Links are soft-navigated (no reload), so the inline script in page.tsx only covers hard loads.
  // This component remounts per founder (key in page.tsx): pick up the direction the arrow or avatar set.
  React.useLayoutEffect(() => {
    let d: string | null = null
    try { d = sessionStorage.getItem('fdir'); sessionStorage.removeItem('fdir') } catch {}
    if (!d) return
    const h = document.documentElement
    h.dataset.fdir = d
    const t = setTimeout(() => { delete h.dataset.fdir }, 1600)
    return () => { clearTimeout(t); delete h.dataset.fdir }
  }, [])
  return (
    <div className="pg-founder">

<Nav><div className="crumb fr"><div className="wrap"><span className="fr_lbl">Founders<span>{String(v.at + 1).padStart(2, '0')} / {String(v.count).padStart(2, '0')}</span></span><nav className="fr_roster" aria-label="All founders">{(v.roster || []).map((r: any) => (<a key={r.href} className={r.on ? "rf is-on" : "rf"} href={r.href} aria-label={r.name} title={r.name} aria-current={r.on ? "page" : undefined} onClick={() => fdir(r.i < v.at ? 'back' : 'fwd')}>{r.head ? (<img className="rf_img" src={r.head} alt="" />) : r.init}</a>))}</nav><span className="crumb_since">Partner since {v.b.since}</span></div></div></Nav>

{/* ============ HERO (from XD) ============ */}
<section className={v.f.studio ? "fhero is-studio" : "fhero"} style={{"minHeight": `${v.heroH}`} as React.CSSProperties} aria-label={v.f.name}>
{v.nav ? (<><a className="fh_arw is-prev" href={v.nav.prev.href} onClick={() => fdir('back')} aria-label={`Previous founder: ${v.nav.prev.name}`}><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M15 6H1M6 1L1 6l5 5" stroke="currentColor" fill="none" strokeWidth="1.3"></path></svg></a><a className="fh_arw is-next" href={v.nav.next.href} onClick={() => fdir('fwd')} aria-label={`Next founder: ${v.nav.next.name}`}><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h14M10 1l5 5-5 5" stroke="currentColor" fill="none" strokeWidth="1.3"></path></svg></a></>) : null}
<div className="fhero_img">{v.f.portrait ? (<><img className="fhero_pic" src={v.f.portrait} alt={v.f.name} /></>) : null}</div>
<div className="fhero_txt">
<div className="fhero_main">
<span className="pill ink">{v.b.ptr}</span>
<h1 className="fname">{v.f.first}{v.f.mid ? `\u00a0${v.f.mid}` : ''}<br />{v.f.last}</h1>
<p className="fcred">{v.f.cred}</p>
<p className="fmeta">{v.f.role}, {v.b.name}{v.f.board ? (<span className="fboard"><i aria-hidden="true"><span className="amark"></span></i>{v.f.board}</span>) : (<br />)}{v.f.markets}</p>
<div className="marks" style={{"marginTop": "clamp(22px, 2.2vw, 34px)"} as React.CSSProperties}>
<span className="pair" role="group" aria-label={`Alpha partner ${v.b.name}`}><span className="amark" aria-hidden="true"></span><i aria-hidden="true"></i><span className={`bmark b-${v.b.n}`} aria-hidden="true"></span></span>
<span className="states" style={{"marginLeft": "10px"} as React.CSSProperties}>{(v.b.states || []).map((s: any, s_i: number) => (<React.Fragment key={s_i}><i className={`state s-${s}`} title={s}>{s}</i></React.Fragment>))}</span>
</div>
</div>
<div className="fhero_ctas">{v.b.book ? (<><a className="btn" href={v.b.book} target="_blank" rel="noopener">Book at&nbsp; {v.b.short}<span className="ext" aria-hidden="true">↗</span></a></>) : null}<a className="btn" href="/talk">Partner with Alpha</a></div>
</div>
</section>

{/* ============ 01 / STATEMENT + FIGURES ============ */}
<section className="sec">
<div className="wrap">
<div className="state_grid">
<p className="eyebrow">Who {v.f.first} is</p>
<div>
<div className="body cols" dangerouslySetInnerHTML={{ __html: v.f.bioHtml }} />
</div>
</div>
{v.hasFigs ? (<><div className="figs">
{(v.figs || []).map((x: any, x_i: number) => (<React.Fragment key={x_i}><div className="fig"><span className="fig_n">{x.n}</span><span className="fig_l">{x.l}</span></div></React.Fragment>))}
</div></>) : null}
</div>
</section>

{/* ============ 02 / THE PATH ============ */}{v.hasPath ? (<>
<section className="path dark" ref={v.setPath}>
<div className="wrap">
<div className="path_head"><p className="eyebrow" style={{"color": "#9B978E"} as React.CSSProperties}>The path</p><h2 className="h3">The road to {v.b.ptr}.</h2><p className="path_hint mono">Drag or scroll →</p></div>
</div>
<div className={v.tlCls}>
<div className="tl_line" aria-hidden="true"></div>
<ol className="tl_list">
{(v.path || []).map((p: any, p_i: number) => (<React.Fragment key={p_i}>
<li className={p.cls} style={{"transitionDelay": `${p.delay}ms`} as React.CSSProperties}><i aria-hidden="true"></i><span className="tl_y">{p.y}</span><b>{p.t}</b><span className="tl_d">{p.d}</span></li>
</React.Fragment>))}
</ol>
</div>
</section>

</>) : null}
{/* ============ 03 / HOW SHE PRACTICES ============ */}{v.hasRules ? (<>
<section className="sec">
<div className="wrap">
<p className="eyebrow">How {v.f.first} practices</p>
<div className="rules">
{(v.rules || []).map((r: any, r_i: number) => (<React.Fragment key={r_i}><div className="rule3"><span className="rule_n">{r.n}</span><h3>{r.t}</h3><p>{r.d}</p></div></React.Fragment>))}
</div>
</div>
</section>

</>) : null}
{/* ============ IN ACTION: the founder at work, between the path and the record ============ */}{v.hasAction ? (<Inside items={v.action} title={`${v.f.first} in action`} where="In action" />) : null}
{/* ============ 04 / ON THE RECORD ============ */}{v.hasRecord ? (<>
<section style={{"paddingBottom": "clamp(90px, 10vw, 150px)"} as React.CSSProperties}>
<div className="wrap">
<div className="rec_head"><div><p className="eyebrow">On the record</p><h2 className="h3">Credentials, stages and press.</h2></div></div>
<div className="ledger">
{(v.record || []).map((r: any, r_i: number) => (<React.Fragment key={r_i}>{r.u ? (<a className="led is-link" href={r.u} target="_blank" rel="noopener"><span className={r.bk ? 'led_i has-book' : r.cv ? 'led_i has-cover' : r.lg ? 'led_i has-logo' : 'led_i'} aria-hidden="true">{r.cv ? <img src={r.cv} alt="" loading="lazy" /> : r.lg ? <img src={r.lg} alt="" loading="lazy" /> : <i>{r.mn}</i>}</span><span className="led_y">{r.y}</span><span className="led_k">{r.k}</span><b>{r.t}</b><span className="led_o">{r.o}</span></a>) : (<div className="led"><span className={r.bk ? 'led_i has-book' : r.cv ? 'led_i has-cover' : r.lg ? 'led_i has-logo' : 'led_i'} aria-hidden="true">{r.cv ? <img src={r.cv} alt="" loading="lazy" /> : r.lg ? <img src={r.lg} alt="" loading="lazy" /> : <i>{r.mn}</i>}</span><span className="led_y">{r.y}</span><span className="led_k">{r.k}</span><b>{r.t}</b><span className="led_o">{r.o}</span></div>)}</React.Fragment>))}
</div>
</div>
</section>

</>) : null}
{/* ============ 05 / WHY SHE PARTNERED ============ */}{v.hasQuotes ? (<>
<section className="why dark">
<div className="wrap">
<p className="eyebrow" style={{"color": "#9B978E"} as React.CSSProperties}>In {v.f.first}&#39;s words</p>
<div className="why_grid">
{(v.quotes || []).map((q: any, q_i: number) => (<React.Fragment key={q_i}><figure className="why_q"><blockquote>“{q.text}”</blockquote><figcaption className="mono">{v.f.name} / {q.source}</figcaption></figure></React.Fragment>))}
</div>

</div>
</section>

</>) : null}
{/* ============ 06 / THE ROOM ============ */}
<section className="sec">
<div className="wrap">
<div className="room_head"><div><p className="eyebrow">The room {v.f.first} is in</p><h2 className="h3">Fifteen founders, one group chat.</h2></div><p className="body" style={{"margin": "0", "maxWidth": "26rem"} as React.CSSProperties}>Partners don't just share a back office. They share playbooks, shadow days and their numbers. These are the people {v.f.first} calls.</p></div>
<div className="room">
{(v.peers || []).map((p: any, p_i: number) => (<React.Fragment key={p_i}>
<a className="peer" href={p.href}><span className="peer_av">{p.hasImg ? (<><img src={p.img} alt={p.name} /></>) : null}{p.noImg ? (<>{p.init}</>) : null}</span><b>{p.name}</b><span>{p.cred}</span><span className="peer_b">{p.brand} · {p.city}</span></a>
</React.Fragment>))}
<a className="peer you" href="/talk"><span className="peer_av">You</span><b>Your name</b><span>Your credentials</span><span className="peer_b">PTR 017 · Your city</span><span className="you_cta">Take the seat →</span></a>
</div>
</div>
</section>

{/* ============ 07 / HER PRACTICE ============ */}
<section style={{"paddingBottom": "clamp(90px, 10vw, 150px)"} as React.CSSProperties}>
<div className="wrap">
<p className="eyebrow">{v.f.first}&#39;s practice</p>
<div className="prac">
<a className="prac_brand" href={v.b.href}>{v.b.cta ? (<img className="prac_bg" src={v.b.cta} srcSet={v.b.ctaSet || undefined} sizes="(max-width: 980px) 100vw, 50vw" alt="" aria-hidden="true" loading="lazy" />) : null}<span className="mono" style={{"fontSize": "10.5px"} as React.CSSProperties}>{v.b.ptr}</span><span className="prac_name">{v.b.name}</span><span className="mono" style={{"fontSize": "10.5px", "opacity": ".75"} as React.CSSProperties}>{v.f.markets}{v.b.est ? (<> · Est {v.b.est}</>) : null}</span><span className="prac_go mono">View brand →</span></a>
<div className="prac_locs">{(v.b.locations || []).map((l: any, l_i: number) => (<React.Fragment key={l_i}><a className="prac_loc" href={l.href}><span className="prac_img ph" style={{"background": `${l.tone}`} as React.CSSProperties}>{l.img ? (<><img src={l.img} alt="" loading="lazy" /></>) : null}{l.noImg ? (<>{l.city}</>) : null}</span><b>{l.label}</b><span>{l.a1}</span><span className="prac_go mono">View location →</span></a></React.Fragment>))}</div>
</div>
</div>
</section>

{/* ============ CLOSER ============ */}


    </div>
  )
}
