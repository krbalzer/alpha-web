'use client'
/* Generated from design/boards/Profile.dc.html by tools/port/port_pages.py. Edit the board or the porter, not this file. */
import React from 'react'
import { Nav } from '@/components/site/Nav'
import { useDC } from '@/lib/dc'
import { ProfileEngine } from './engine'
import { FitBuilding } from '@/components/site/FitBuilding'
import './page.css'
import { PROFILE_EXTRAS } from '@/lib/content/profile-extras'
import { XAnswers, XIntro, XPortrait, XRecord } from './ProfileExtras'
import { ResearchFlow } from './ResearchFlow'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ProfileView(props: any) {
  const v = useDC(ProfileEngine, props)
  const x = PROFILE_EXTRAS[v.p?.slug as string] // editorial sections, for leaders who have them
  return (
    <div className="pg-profile">

<Nav></Nav>

{/* ============ HERO: a slider through the department ============ */}
<section className="ph_hero" style={{"minHeight": `${v.heroH}`} as React.CSSProperties} tabIndex={0} onKeyDown={v.heroKey} aria-roledescription="carousel" aria-label={`${v.deptName} team`}>
<button className="ph_arw is-prev" onClick={v.prev} aria-label={`Previous: ${v.prevName}`}><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M15 6H1M6 1L1 6l5 5" stroke="currentColor" fill="none" strokeWidth="1.3"></path></svg></button><button className="ph_arw is-next" onClick={v.next} aria-label={`Next: ${v.nextName}`}><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h14M10 1l5 5-5 5" stroke="currentColor" fill="none" strokeWidth="1.3"></path></svg></button>
<div className="wrap ph_bar">
<a className="mono ph_dept" href={v.deptHref}>{v.deptName} <span>{v.count}</span></a>
<div className="ph_roster">{(v.roster || []).map((r: any, r_i: number) => (<React.Fragment key={r_i}><button className={r.cls} onClick={r.go} aria-label={r.name} aria-current={r.cur}>{r.head ? (<img className="rf_img" src={r.head} alt="" loading="lazy" />) : r.init}</button></React.Fragment>))}</div>
</div>
<div className="wrap ph_grid">
<div className={v.figCls} style={{"--dx": `${v.dx}px`} as React.CSSProperties}>
<div className={v.p.full ? (v.p.cut ? "ph_cut is-full is-cut" : v.p.waist ? "ph_cut is-full is-waist" : "ph_cut is-full") : "ph_cut"} style={{"--cut": v.p.cut || 1, "--slide": `-${v.p.slide || 50}%`, "background": v.p.full ? "transparent" : `${v.p.tone}`} as React.CSSProperties}>{v.p.img ? (<><img className="ph_img" src={v.p.img} alt="" loading="lazy" /></>) : null}{v.p.noImg ? (<><span className="ph_init">{v.p.init}</span></>) : null}</div>
<i className="ph_shadow" aria-hidden="true"></i>
</div>
<div className={v.txtCls} style={{"--dx": `${v.dx}px`} as React.CSSProperties}>
<a className="pill ink" href={v.deptHref} style={{"textDecoration": "none"} as React.CSSProperties}>{v.deptName}</a>
<h1 className="ph_name" style={{"--nw": `${v.p.nw}`} as React.CSSProperties}>{v.p.first} {v.p.last}</h1>
{x?.seo.suffix ? <p className="ph_cred">{x.seo.suffix}</p> : null}
<p className="ph_title mono">{v.p.title}</p>
{v.p.line ? (<><p className="ph_line mono">{v.p.line}</p></>) : null}
<div className="ph_stats">{(v.p.stats || []).map((s: any, s_i: number) => (<React.Fragment key={s_i}><div className="ph_stat"><b>{s.n}</b><span className="mono">{s.l}</span></div></React.Fragment>))}</div>
<div className="ph_cta">{v.p.linkedin ? (<><a className="btn is-icon" href={v.p.linkedin} target="_blank" rel="noopener" aria-label={`${v.p.first} on LinkedIn`}><svg viewBox="0 0 764.91 762.59" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M599.11,438.25l-3.55-12.45c-7.12-19.03-21.06-34.39-40.49-40.92l-10.67-2.91-7.38-1.28c-8.68-1.5-18.71-1.76-27.68-.15l-14.17,2.54-9.79,3.020-7.94,3.19-10.61,6.35c-12.4,8.89-21.730,21.530-26.7,35.73l-3.33,9.53-2.93,11.18-2.47,14.01-1.55,10.96-1.4,26.38v259.14s-158.55-.08-158.55-.08V253.84s152.35-.09,152.35-.09l.81,69.74c13.61-20.55,26.84-37.64,45.88-50.54,12.48-8.46,24.78-16.05,39.11-20.84l9.55-3.19,10.9-2.96,11.88-2.63c8.83-1.95,18.42-1.6,27.59-2.28,4.86-2.2,10.52-1.76,15.3.13l33.53,1.94,8.24,1.79,12.1,2.35,11.76,3.27,8.19,2.85,7.19,2.77c33.74,12.97,61.94,41.8,75.88,75.06l3.45,8.22,2.99,7.98,2.91,9.04,2.9,10.050,3.01,12.66,2.69,14.05,2.35,18.95,1.44,7.9,1.57,35.97,1.38,7.29.04,299.25-158.63.03.02-255.34-1.24-6.56c-.57-14.18.7-28.48-1.98-42.65l-1.85-9.77-2.12-10.02Z"></path><rect x="12.47" y="253.54" width="158.74" height="509.04"></rect><circle cx="91.88" cy="91.88" r="91.88"></circle></svg></a></>) : null}<a className="btn is-ink" href={v.askHref}>Ask {v.p.first} <span aria-hidden="true">→</span></a></div>
</div>
</div>
</section>

{/* ============ 01 / WHAT THEY OWN ============ */}
<section className="sec">
<div className="wrap pr_intro">
<p className="eyebrow">01 / What {v.p.first} owns</p>
<div>
{x ? <XIntro x={x} bioHtml={v.p.bioHtml} /> : <div className="body cols" dangerouslySetInnerHTML={{ __html: v.p.bioHtml }} />}{v.p.own && !x ? (<><figure className="own_q"><blockquote>“{v.p.own}”</blockquote><figcaption className="mono">In {v.p.first}&#39;s words</figcaption></figure></>) : null}{v.p.noteHref ? (<><a className="note_lnk mono" href={v.p.noteHref}>{v.p.noteT} →</a></>) : null}
{v.hasAttrs ? (<><div className="attrs"><span className="mono attrs_k">How partners describe {v.p.first}</span>{(v.attrs || []).map((a: any, a_i: number) => (<React.Fragment key={a_i}><button className={a.cls} onClick={a.go}>{a.t}</button></React.Fragment>))}</div>
<p className="attr_d">{v.attrLine}</p></>) : null}
</div>
</div>
</section>

{x ? <><XPortrait x={x} quote={v.p.own} first={v.p.first} /><XRecord key={v.p.slug} x={x} posts={v.p.before || []} />{x.flow ? <ResearchFlow key={v.p.slug + '-flow'} flow={x.flow} face={v.p.head} partners={v.fitB.partners} /> : null}<XAnswers x={x} /></> : null}
{/* ============ 02 / TRACK RECORD ============ */}{v.hasRecord && !x ? (<>
<section style={{"paddingBottom": "clamp(90px, 10vw, 150px)"} as React.CSSProperties}>
<div className="wrap">
<p className="eyebrow">02 / Track record</p>
<div className="rec2">
<div>
<h3 className="rec_h">Before Alpha</h3>
<div className="ledger">{(v.p.before || []).map((r: any, r_i: number) => (<React.Fragment key={r_i}><div className="led2"><span className="mono">{r.y}</span><b>{r.role}</b><span>{r.org}</span></div></React.Fragment>))}</div>
</div>
{v.hasWork ? (<><div>
<h3 className="rec_h">At Alpha <span className="mono">{v.p.partnerCount} of 15 partners</span></h3>
<div className="pw">{(v.p.work || []).map((w: any, w_i: number) => (<React.Fragment key={w_i}><a className="pw_c" href="/locations#brands"><span className="mono">PTR {w.n}</span><b>{w.name}</b><span className="pw_did mono">{w.did}</span></a></React.Fragment>))}</div>
</div></>) : null}
</div>
</div>
</section>

</>) : null}
{/* ============ 03 / WHEN YOU'LL WORK WITH THEM (recurring module) ============ */}
<section className="tlx dark" ref={v.setTl}>
<div className="wrap">
<div className="tlx_head">
<div><p className="eyebrow">03 / The network</p><h2 className="display h2">When you&#39;ll work<br />with {v.p.first}</h2></div>
<p className="lede" style={{"margin": "0"} as React.CSSProperties}>{v.p.first} sits on the {v.deptName} team. Here&#39;s where that team shows up, from your first call to month after month.</p>
</div>
<div className={v.tlCls}>
<div className="tl_rows" style={{"height": `${v.tlH}px`} as React.CSSProperties}>
{(v.marks || []).map((m: any, m_i: number) => (<React.Fragment key={m_i}><i className="tl_guide" style={{"left": `${m.x}%`, "--x": `${m.x}`} as React.CSSProperties}></i></React.Fragment>))}
{(v.bars || []).map((b: any, b_i: number) => (<React.Fragment key={b_i}>
<button className={b.cls} style={{"left": `${b.l}%`, "width": `${b.w}%`, "top": `${b.top}px`, "transitionDelay": `${b.delay}ms`, "--l": `${b.l}`, "--r": `${b.l + b.w}`} as React.CSSProperties} onClick={b.go} aria-pressed={b.on}><span className="tl_lab"><span className="tl_faces">{(b.faces || []).map((f: any, f_i: number) => (<React.Fragment key={f_i}><i className={f.cls}>{f.img ? (<><img src={f.img} alt="" loading="lazy" /></>) : null}{f.t}</i></React.Fragment>))}</span><span className="tl_name mono">{b.name}</span></span><span className="tl_bar" aria-hidden="true"></span></button>
</React.Fragment>))}
</div>
<div className="tl_axis">{(v.marks || []).map((m: any, m_i: number) => (<React.Fragment key={m_i}><span className="mono" style={{"left": `${m.x}%`, "--x": `${m.x}`} as React.CSSProperties}>{m.t}</span></React.Fragment>))}</div>
</div>
<div className="tl_phases">{(v.phases || []).map((p: any, p_i: number) => (<React.Fragment key={p_i}><div className={p.cls}><b className="mono">{p.k}</b><p>{p.t}</p></div></React.Fragment>))}</div>
<div className="tl_foot mono"><span>Showing <b>{v.focusName}</b></span>{v.notHome ? (<><button onClick={v.resetFocus}>Back to {v.deptName}</button></>) : null}</div>
</div>
</section>

{/* ============ 04 / WHAT PEOPLE SAY ============ */}{v.hasQuotes ? (<>
<section className={x?.praisePhoto ? 'sec dark kudos has-photo' : 'sec dark kudos'}>
<div className="wrap says">
<p className="eyebrow">04 / What people say about {v.p.first}</p>
<figure className="say">
<blockquote>“{v.q.q}”</blockquote>
<figcaption><span className="say_av">{v.q.img ? (<><img src={v.q.img} alt="" loading="lazy" /></>) : null}{v.q.init}</span><span><b>{v.q.who}</b><span className="mono">{v.q.role}</span></span></figcaption>
</figure>
<div className={v.qNavCls}><button className="arw_d" onClick={v.qPrev} aria-label="Previous quote"><svg width="12" height="10" viewBox="0 0 12 10" aria-hidden="true"><path d="M11 5H1M5 1L1 5l4 4" stroke="currentColor" fill="none" strokeWidth="1.2"></path></svg></button><span>{v.qCount}</span><button className="arw_d" onClick={v.qNext} aria-label="Next quote"><svg width="12" height="10" viewBox="0 0 12 10" aria-hidden="true"><path d="M1 5h10M7 1l4 4-4 4" stroke="currentColor" fill="none" strokeWidth="1.2"></path></svg></button></div>
</div>
{x?.praisePhoto ? <img src={x.praisePhoto.src} alt={x.praisePhoto.alt} width={x.praisePhoto.w} height={x.praisePhoto.h} loading="lazy" /> : null}
</section>

</>) : null}
{/* ============ 05 / WHERE THEY FIT (the partner's first 90 days; src/lib/content/fit.ts) ============ */}
{v.hasFit && !x?.flow ? (<>
<section className="fit">
<div className="fit_band dark"><div className="wrap">
<p className="eyebrow">05 / Where {v.p.first} fits</p>
<div className="fit_top"><div className="fit_head"><h2 className="display h2">{v.fitH}</h2><p className="lede">{v.fitLede}</p></div><div className="fit_bld"><FitBuilding b={v.fitB} /></div></div>
</div></div>
<div className="wrap fit_body">
<div className="fit_ctl"><span className="mono">Open a stage to see who&#39;s in it</span><button className="btn" onClick={v.fitAll}>{v.fitAllT}</button></div>
<div className="fl_row" ref={v.setFlRow}>{(v.fitSteps || []).map((st: any, st_i: number) => (<React.Fragment key={st_i}><div className={st.cls}><button className="fl_sh" onClick={st.go} aria-expanded={st.open}><span className="fl_k mono"><span>{st.k}</span><i>{st.sign}</i></span><span className="fl_mini">{st.isEnd ? (<><span className="fl_ptr mono">PTR</span></>) : null}{(st.faces || []).map((f: any, f_i: number) => (<React.Fragment key={f_i}><span className="fl_av">{f.img ? (<><img src={f.img} alt="" loading="lazy" /></>) : null}{f.iOnly}</span></React.Fragment>))}</span><span className="fl_role mono">{st.role}</span>{st.hasTag ? (<><span className="fl_tag mono">{st.tag}</span></>) : null}</button><div className="fl_sb"><div>{(st.lanes || []).map((l: any, l_i: number) => (<React.Fragment key={l_i}><div className={l.cls}><span className="fl_big">{l.end ? (<><span className="fl_ptr mono">PTR</span></>) : null}{l.big ? (<><img src={l.big} alt="" loading="lazy" /></>) : null}{l.bigInit}</span><div className="fl_txt">{l.hasTag ? (<><span className="fl_tag mono">{l.tag}</span></>) : null}<b className="mono">{l.role}</b><small className="mono">{l.who}</small>{l.hasTeam ? (<><span className="fl_mini sm">{(l.team || []).map((f: any, f_i: number) => (<React.Fragment key={f_i}><span className="fl_av">{f.img ? (<><img src={f.img} alt="" loading="lazy" /></>) : null}{f.iOnly}</span></React.Fragment>))}<em>{l.more}</em></span></>) : null}<p>{l.act}</p></div></div></React.Fragment>))}</div></div></div></React.Fragment>))}</div>
<div className="fl_rails">{(v.fitRails || []).map((rl: any, rl_i: number) => (<React.Fragment key={rl_i}><div className={rl.cls} style={{"marginLeft": `${rl.ml}px`} as React.CSSProperties}><button className="fl_sh" onClick={rl.go} aria-expanded={rl.open}><span className="fl_k mono"><span>{rl.k}</span><i>{rl.sign}</i></span><span className="fl_mini">{rl.isEnd ? (<><span className="fl_ptr mono">PTR</span></>) : null}{(rl.faces || []).map((f: any, f_i: number) => (<React.Fragment key={f_i}><span className="fl_av">{f.img ? (<><img src={f.img} alt="" loading="lazy" /></>) : null}{f.iOnly}</span></React.Fragment>))}</span><span className="fl_role mono">{rl.role}</span>{rl.hasTag ? (<><span className="fl_tag mono">{rl.tag}</span></>) : null}</button><div className="fl_sb"><div>{(rl.lanes || []).map((l: any, l_i: number) => (<React.Fragment key={l_i}><div className={l.cls}><span className="fl_big">{l.end ? (<><span className="fl_ptr mono">PTR</span></>) : null}{l.big ? (<><img src={l.big} alt="" loading="lazy" /></>) : null}{l.bigInit}</span><div className="fl_txt">{l.hasTag ? (<><span className="fl_tag mono">{l.tag}</span></>) : null}<b className="mono">{l.role}</b><small className="mono">{l.who}</small>{l.hasTeam ? (<><span className="fl_mini sm">{(l.team || []).map((f: any, f_i: number) => (<React.Fragment key={f_i}><span className="fl_av">{f.img ? (<><img src={f.img} alt="" loading="lazy" /></>) : null}{f.iOnly}</span></React.Fragment>))}<em>{l.more}</em></span></>) : null}<p>{l.act}</p></div></div></React.Fragment>))}</div></div></div></React.Fragment>))}</div>
</div>
</section>
</>) : null}

{/* ============ 06 / OFF THE CLOCK (yearbook card) ============ */}{v.hasYb ? (<>
<section style={{"paddingBottom": "clamp(90px, 10vw, 150px)"} as React.CSSProperties}>
<div className="wrap">
<p className="eyebrow">06 / Off the clock</p>
<div className="yb">
<div className="yb_photo">{v.p.yb.photo ? (<><img className="ph_img" src={v.p.yb.photo} alt="" loading="lazy" /></>) : (<><span className="ph">Yearbook photo</span></>)}</div>
<div className="yb_txt">
<blockquote className="yb_q">“{v.p.yb.quote}”</blockquote>
<span className="mono yb_k">Yearbook quote</span>
<dl className="yb_dl">
<div><dt className="mono">Hometown</dt><dd>{v.p.yb.home}</dd></div>
<div><dt className="mono">Coffee order</dt><dd>{v.p.yb.coffee}</dd></div>
<div><dt className="mono">Spirit animal</dt><dd>{v.p.yb.animal}</dd></div>
<div><dt className="mono">Off the clock</dt><dd>{v.p.yb.hobbies}</dd></div>
</dl>
</div>
</div>
</div>
</section>

</>) : null}
{/* ============ 07 / LISTEN (hidden when empty) ============ */}
{v.hasPods ? (<>
<section style={{"paddingBottom": "clamp(90px, 10vw, 150px)"} as React.CSSProperties}>
<div className="wrap">
<p className="eyebrow">07 / Listen to {v.p.first}</p>
<div className="pods">{(v.p.pods || []).map((e: any, e_i: number) => (<React.Fragment key={e_i}><a className="pod" href="/podcasts"><span className="pod_art" style={{"background": `${e.tone}`} as React.CSSProperties}>{e.showShort}</span><span><b>{e.title}</b><span className="mono">{e.show} · {e.len}</span></span><span className="mono pod_go">Listen →</span></a></React.Fragment>))}</div>
</div>
</section>
</>) : null}

{/* ============ MEET THE OTHERS ============ */}
<section className="sec">
<div className="wrap">
<div className="split_head"><h2 className="display h2">Meet the others</h2><div className="filters">{(v.filters || []).map((f: any, f_i: number) => (<React.Fragment key={f_i}><button className={f.cls} onClick={f.go}>{f.t}</button></React.Fragment>))}</div></div>
<div className="others2">{(v.others || []).map((o: any, o_i: number) => (<React.Fragment key={o_i}><a className="o2" href={o.href} style={{"textDecoration": "none"} as React.CSSProperties}><span className="o2_img">{o.img ? (<><img className="ph_img" src={o.img} alt="" loading="lazy" /></>) : null}{o.iOnly}</span><b>{o.name}</b><span className="mono">{o.title}</span><span className="mono o2_d">{o.dept}</span></a></React.Fragment>))}</div>
</div>
</section>



    </div>
  )
}
