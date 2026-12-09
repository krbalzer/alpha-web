'use client'
/* Generated from design/boards/About.dc.html by tools/port/port_pages.py. Edit the board or the porter, not this file. */
import React from 'react'
import { Nav } from '@/components/site/Nav'
import { useDC } from '@/lib/dc'
import { AboutEngine } from './engine'
import { Network } from './Network'
import { Voices } from './Voices'
import { AboutBuilding } from './AboutBuilding'
import { TeamCards } from '@/components/site/ui/TeamCards'
import './page.css'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function AboutView(props: any) {
  const v = useDC(AboutEngine, props)
  return (
    <div className="pg-about">

<div className="dh_dark"><Nav dark></Nav></div>
{props.net ? <Network count={props.net.count} depts={props.net.depts} foot={props.net.foot} h1="Aesthetics is growing up." lede="Your practice keeps its name. We bring the capital, the back office and the training." cta={{ label: "Partner with Alpha", href: "#qualify", link: { label: "How partnership works", href: "/how-it-works" } }} /> : null}

{props.voices ? <Voices voices={props.voices} /> : null}

<section className="who">
<div className="wrap">
<div className="pg_grid"><div><p className="eyebrow">Who are you?</p><h2 className="display h2">Three reasons owners<br />call us</h2></div><p className="lede">Most owners we talk to fit one of these. Pick yours.</p></div>
<div className="who_tabs">{(v.who || []).map((w: any, w_i: number) => (<React.Fragment key={w_i}><button className={w.cls} onClick={w.go}><b>{w.t}</b><span>{w.s}</span></button></React.Fragment>))}</div>
<div className="who_body">
<p className="who_q">{v.cur.q}</p>
<div><ul className="who_list">{(v.cur.pts || []).map((p: any, p_i: number) => (<React.Fragment key={p_i}><li><span>{p.n}</span>{p.t}</li></React.Fragment>))}</ul><a className="btn" href={v.cur.href} style={{"marginTop": "24px"} as React.CSSProperties}>{v.cur.cta}</a></div>
</div>
</div>
</section>

{/* ============ SINCE 2023: one line; the full record lives on the Newswire ============ */}
<section className="ab_since">
<div className="wrap ab_since_in">
<div><p className="eyebrow">Since 2023</p><p className="ab_since_t">Every partnership is on the Newswire.</p></div>
<div className="ab_since_n"><div><b>{v.sinceN}</b><span className="mono">Partner practices</span></div>{v.sinceS ? (<div><b>{v.sinceS}</b><span className="mono">States</span></div>) : null}</div>
<a className="btn" href="/news">Every announcement <span aria-hidden="true">→</span></a>
</div>
</section>

<section style={{"paddingBottom": "clamp(90px, 10vw, 150px)"} as React.CSSProperties}>
<div className="wrap">
<div className="backer">
<div><p className="eyebrow">Who&#39;s backing us</p><h2 className="display h2">Thurston Group</h2><p className="body" style={{"marginTop": "18px"} as React.CSSProperties}>We&#39;re private equity backed, not a private equity company. Thurston has built healthcare groups before us, in orthodontics, endodontics, orthopaedics and more.</p></div>
<div><span className="k">Thurston healthcare platforms</span><div className="backer_logos"><span>Smile Doctors</span><span>US Endo Partners</span><span>Options Medical Weight Loss</span><span>Arc Health</span><span>US Orthopaedic Partners</span></div></div>
</div>
</div>
</section>

{props.building ? <AboutBuilding {...props.building} /> : null}

<section style={{"padding": "clamp(90px, 10vw, 150px) 0"} as React.CSSProperties}>
<div className="wrap">
<div className="split_head"><h2 className="display h2">Leadership</h2><a className="btn" href="/team">Meet the whole team</a></div>
<div className="execs">{(v.execs || []).map((e: any, e_i: number) => (<React.Fragment key={e_i}><a className="ex" href={e.href}><span className="ex_i">{e.img ? (<><img className="ph_img" src={e.img} alt="" loading="lazy" /></>) : null}{e.iOnly}</span><b>{e.n}</b><span>{e.t}</span></a></React.Fragment>))}</div>
{props.net && props.net.teams && props.net.teams.length ? (<><hr className="rule" style={{"margin": "clamp(56px, 6vw, 90px) 0 clamp(28px, 3vw, 44px)"} as React.CSSProperties} />
<p className="eyebrow">Every team behind the partnership</p>
<TeamCards items={props.net.teams} /></>) : null}
</div>
</section>

<section id="qualify" className="qual dark">
<div className="wrap qual_grid">
<div><h2 className="display h2">Make the next era<br />your best one</h2><p className="lede" style={{"margin": "22px 0 0"} as React.CSSProperties}>A few questions about your practice. If it&#39;s a fit, we&#39;ll set up a call with people who&#39;ve made this decision themselves.</p></div>
<div className="form">
{v.notDone ? (<>
<div className="form_top"><span>{v.qLabel}</span><span>{v.qCount}</span></div>
<div className="form_prog">{(v.qBars || []).map((b: any, b_i: number) => (<React.Fragment key={b_i}><i className={b.cls}></i></React.Fragment>))}</div>
{v.isChoice ? (<>
<h3 className="form_q">{v.q.title}</h3>
<p className="form_hint">{v.q.hint}</p>
<div className="opts" role="radiogroup" aria-label={v.q.title}>
{(v.q.opts || []).map((o: any, o_i: number) => (<React.Fragment key={o_i}><button className={o.cls} role="radio" aria-checked={o.on} onClick={o.pick}><span>{o.label}</span><span className="opt_dot"></span></button></React.Fragment>))}
</div>
</>) : null}
{v.isText ? (<><h3 className="form_q">{v.q.title}</h3><p className="form_hint">{v.q.hint}</p><div className="fields"><div className="field" style={{"gridColumn": "1 / -1"} as React.CSSProperties}><label htmlFor="f-where">{v.q.label}</label><input id="f-where" type="text" autoComplete="address-level2" placeholder={v.q.ph} value={v.q.val} onChange={v.q.type} onKeyDown={(ev: any) => { if (ev.key === 'Enter') v.qNext() }} /></div></div></>) : null}
{v.isContact ? (<>
<h3 className="form_q">Where should we reach you?</h3>
<p className="form_hint">{v.contactHint}</p>
<div className="fields">
<div className="field"><label htmlFor="f-name">Name</label><input id="f-name" type="text" autoComplete="name" /></div>
<div className="field"><label htmlFor="f-practice">Practice</label><input id="f-practice" type="text" autoComplete="organization" /></div>
<div className="field"><label htmlFor="f-email">Email</label><input id="f-email" type="email" autoComplete="email" /></div>
<div className="field"><label htmlFor="f-phone">Phone</label><input id="f-phone" type="tel" autoComplete="tel" /></div>
</div>
</>) : null}
<div className="form_nav">
<button className="ulink" style={{"background": "none", "borderTop": "0", "borderLeft": "0", "borderRight": "0", "cursor": "pointer", "visibility": `${v.backVis}`} as React.CSSProperties} onClick={v.qBack}>Back</button>
<button className="btn btn-fill" onClick={v.qNext} disabled={v.nextDisabled} style={{"opacity": `${v.nextOpacity}`} as React.CSSProperties}>{v.nextLabel}</button>
</div>
</>) : null}
{v.isDone ? (<>
<div style={{"margin": "auto 0"} as React.CSSProperties}>
<p className="eyebrow" style={{"color": "#C9A26B"} as React.CSSProperties}>Received</p>
<h3 className="form_q" style={{"fontSize": "40px"} as React.CSSProperties}>Thanks. We&#39;ll be in touch.</h3>
<p className="form_hint" style={{"maxWidth": "440px"} as React.CSSProperties}>New Partnerships will reach out. Until then, meet the people you would work with.</p>
<button className="ulink" style={{"background": "none", "borderTop": "0", "borderLeft": "0", "borderRight": "0", "cursor": "pointer"} as React.CSSProperties} onClick={v.qReset}>Start over</button>
</div>
</>) : null}
</div>
</div>
</section>



    </div>
  )
}
