'use client'
/* Generated from design/boards/Dept.dc.html by tools/port/port_pages.py. Edit the board or the porter, not this file. */
import React from 'react'
import { Nav } from '@/components/site/Nav'
import { useDC } from '@/lib/dc'
import { DeptEngine } from './engine'
import { Signature } from './Signature'
import './page.css'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function DeptView(props: any) {
  const v = useDC(DeptEngine, props)
  return (
    <div className="pg-dept">

<div className={v.heroSig ? "dh_dark" : ""}><Nav dark></Nav></div>

{v.heroSig ? (<><Signature slug={v.d.slug} hero={v.hero} /></>) : (<>{/* ============ HERO ============ */}
<section className="dh">
<div className="wrap dh_grid">
<div>
<h1 className="dh_t">{v.d.h1a}{v.d.h1b ? (<><br />{v.d.h1b}<br />{v.d.h1c}</>) : null}</h1>
<p className="dh_sub mono">{v.d.line}</p>
<div className="dh_ctas">{v.hasGrid ? (<><a className="btn" href="#work">See the work</a></>) : null}<a className="btn" href="#team">Meet the team</a></div>
</div>
<div className="dh_side">
<div className="dh_faces">{(v.team || []).map((p: any, p_i: number) => (<React.Fragment key={p_i}><span className="face">{p.img ? (<><img className="ph_img" src={p.img} alt="" loading="lazy" /></>) : null}{p.iOnly}</span></React.Fragment>))}</div>
<div className="dh_stats">{(v.d.stats || []).map((s: any, s_i: number) => (<React.Fragment key={s_i}><div className="dh_stat"><b>{s.n}</b><span className="mono">{s.l}</span></div></React.Fragment>))}</div>
</div>
</div>
</section>

<Signature slug={v.d.slug} />
</>)}
{/* ============ WHAT COMES OFF YOUR PLATE ============ */}{v.hasPlate ? (<>
<section className="sec plate_sec">
<div className="wrap">
<h2 className="display h2" style={{"marginBottom": "clamp(28px, 3vw, 44px)"} as React.CSSProperties}>{v.d.plateH1}<br />{v.d.plateH2}</h2>{v.d.plateP ? (<><p className="body plate_p">{v.d.plateP}</p></>) : null}
<div className="plate">
<div className="plate_h mono"><span>{v.d.plateA}</span><span>{v.d.plateB}</span></div>
{(v.d.plate || []).map((p: any, p_i: number) => (<React.Fragment key={p_i}><div className="plate_r"><s>{p.stop}</s><b>{p.get}</b></div></React.Fragment>))}
</div>
</div>
</section>

</>) : null}
{/* ============ RECURRING MODULE: ALPHA TIMELINE ============ */}
<section className="tlx dark" ref={v.setTl}>
<div className="wrap">
<div className="tlx_head">
<div><p className="eyebrow" style={{"color": "#9B978E"} as React.CSSProperties}>The network</p><h2 className="display h2">When you&#39;ll work<br />with {v.d.name}</h2></div>
<p className="lede" style={{"margin": "0"} as React.CSSProperties}>{v.d.tlLede} Here&#39;s where {v.d.name} sits alongside every other team. Tap any team to see its part.</p>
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
<div className="tl_phases">
{(v.phases || []).map((p: any, p_i: number) => (<React.Fragment key={p_i}><div className={p.cls}><b className="mono">{p.k}</b><p>{p.t}</p></div></React.Fragment>))}
</div>
<div className="tl_foot mono"><span>Showing <b>{v.focusName}</b></span>{v.notHome ? (<><button onClick={v.resetFocus}>Back to {v.d.name}</button><a href={v.focusHref}>Visit {v.focusName} →</a></>) : null}</div>
</div>
</section>

{/* ============ FIRST 90 DAYS ============ */}{v.hasNinety ? (<>
<section className="ninety">
<div className="wrap">
<div className="split_head"><div><p className="eyebrow">After you close</p><h2 className="h3">Your first 90 days with {v.d.name}.</h2></div></div>
<ol className="steps">
{(v.d.ninety || []).map((s: any, s_i: number) => (<React.Fragment key={s_i}><li><span className="mono step_d">{s.d}</span><b>{s.t}</b><p>{s.x}</p></li></React.Fragment>))}
</ol>
</div>
</section>

</>) : null}
{/* ============ THE TEAM ============ */}
<section id="team" style={{"paddingBottom": "clamp(90px, 10vw, 150px)"} as React.CSSProperties}>
<div className="wrap">
<h2 className="display h2" style={{"marginBottom": "clamp(24px, 2.4vw, 36px)"} as React.CSSProperties}>The team</h2>
<div className="team4">
{(v.team || []).map((p: any, p_i: number) => (<React.Fragment key={p_i}><a className="tm" href={p.href} style={{"textDecoration": "none"} as React.CSSProperties}><div className="tm_img">{p.img ? (<><img className="ph_img" src={p.img} alt="" loading="lazy" /></>) : null}{p.iOnly}</div><b>{p.name}</b><span className="mono">{p.role}</span>{p.ask ? (<><span className="tm_ask">Ask about: {p.ask}</span></>) : null}</a></React.Fragment>))}
</div>
</div>
{v.hasScope ? (<><div className="wrap team_run" id="run">
<div className="split_head"><div><p className="eyebrow">What {v.d.name} runs</p><h2 className="h3">{v.d.scopeH}</h2></div><p className="body" style={{"margin": "0", "maxWidth": "24rem"} as React.CSSProperties}>{v.d.scopeP}</p></div>
{v.hasDial ? (<><div className="dial"><span className="mono dial_k">How involved do you want to be?</span><div className="dial_b" role="group" aria-label="How involved do you want to be">{(v.dialBtns || []).map((m: any, m_i: number) => (<React.Fragment key={m_i}><button className={m.cls} onClick={m.go} aria-pressed={m.on}>{m.t}</button></React.Fragment>))}</div></div>{(v.dialGroups || []).map((g: any, g_i: number) => (<React.Fragment key={g_i}><div className="dg"><p className="mono dg_h"><span>{g.h}</span><span>{g.k}</span></p>{(g.rows || []).map((r: any, r_i: number) => (<React.Fragment key={r_i}><div className="dg_r"><b>{r.a}</b><span>{r.d}</span><em className={r.cls}>{r.who}</em></div></React.Fragment>))}</div></React.Fragment>))}{v.hasQuote ? (<><figure className="dq"><blockquote>{v.d.quote.q}</blockquote><figcaption className="mono">{v.d.quote.who}</figcaption></figure></>) : null}</>) : null}{v.noDial ? (<><div className="scope">
<div className="scope_h mono"><span>Area</span><span>What that means</span><span>We run</span><span>{v.d.scopeYou}</span></div>
{(v.d.scope || []).map((s: any, s_i: number) => (<React.Fragment key={s_i}><div className="scope_r"><b>{s.a}</b><span>{s.d}</span><i className="dot on" aria-label="Alpha runs"></i><i className={s.you} aria-label={s.youLabel}></i></div></React.Fragment>))}
</div>{v.hasQuote ? (<><figure className="dq"><blockquote>{v.d.quote.q}</blockquote><figcaption className="mono">{v.d.quote.who}</figcaption></figure></>) : null}</>) : null}
</div></>) : null}
</section>

{/* ============ EVERY BRAND, WHERE IT STANDS ============ */}{v.hasGrid ? (<>
<section id="work" className="sec">
<div className="wrap">
<div className="split_head"><h2 className="display h2">Every brand,<br />where it stands</h2><p className="body" style={{"margin": "0", "maxWidth": "24rem"} as React.CSSProperties}>Some brands needed a new identity and site. Some were right already. Pick any partner to see what changed.</p></div>
<div className="wb">
<div>
<div className="wb_view" style={{"background": `${v.sel.tone}`} as React.CSSProperties}>
{v.sel.hasImg ? (<><img src={v.sel.img} alt={v.sel.name} /></>) : null}
{v.sel.noImg ? (<><span className="ph">{v.sel.phLabel}</span></>) : null}
</div>
<div className="wb_cap"><span className="mono"><b>PTR {v.sel.n}</b> · {v.sel.name} · {v.sel.statusLong}</span><span className="wb_ba"><button className={v.beforeCls} onClick={v.showBefore}>Before</button><button className={v.afterCls} onClick={v.showAfter}>After</button></span></div>
<p className="wb_q">“[A line from {v.sel.name}&#39;s founder on the work, verbatim.]”</p>
</div>
<div>
<div className="cells">{(v.cells || []).map((c: any, c_i: number) => (<React.Fragment key={c_i}><button className={c.cls} onClick={c.go} aria-label={c.aria}><span>PTR {c.n}</span><em>{c.tag}</em></button></React.Fragment>))}</div>
<div className="legend2 mono"><span><i className="lg relaunched"></i>Relaunched</span><span><i className="lg prod"></i>In production</span><span><i className="lg kept"></i>Brand kept</span></div>
</div>
</div>
</div>
</section>

</>) : null}
{/* ============ FAQ ============ */}{v.hasFaq ? (<>
<section style={{"paddingBottom": "clamp(90px, 10vw, 150px)"} as React.CSSProperties}>
<div className="wrap faq_grid">
<div><p className="eyebrow">Questions owners ask</p><h2 className="h3">Before you hand over the keys.</h2>
<div className="fq_src mono"><div><span>Answered by</span><b>{v.faqSrc.by}</b></div>{v.faqSrc.hasWhen ? (<><div><span>Recorded</span><b>{v.faqSrc.when}</b></div></>) : null}<div><span>Edited for</span><b>Clarity</b></div></div></div>
<div className="faq">
{(v.faq || []).map((q: any, q_i: number) => (<React.Fragment key={q_i}><div className="fq"><div className="fq_r"><span className="fq_sp mono is-o">Owner</span><h3 className="fq_q">{q.q}</h3></div><div className="fq_r"><span className="fq_sp mono">{q.who}</span><p className="fq_a">{q.aPre}{q.hasHl ? (<><mark>{q.aHl}</mark></>) : null}{q.aPost}</p></div></div></React.Fragment>))}
{v.faqMore ? (<><button className="fq_more" onClick={v.faqAll}>Show all {v.faqN} questions</button></>) : null}
</div>
</div>
</section>

</>) : null}
{/* ============ OTHER TEAMS ============ */}
<section style={{"paddingBottom": "clamp(90px, 10vw, 150px)"} as React.CSSProperties}>
<div className="wrap">
<hr className="rule" style={{"marginBottom": "clamp(28px, 3vw, 44px)"} as React.CSSProperties} />
<p className="eyebrow">The rest of the Alpha team</p>
<div className="others">{(v.others || []).map((o: any, o_i: number) => (<React.Fragment key={o_i}><a className="other" href={o.href}><span className="other_top"><span className="other_avs" aria-hidden="true">{(o.faces || []).map((f: any, f_i: number) => (<i key={f_i} className={f.cls ? 'oav ' + f.cls : 'oav'}>{f.img ? <img src={f.img} alt="" loading="lazy" /> : null}{f.t}</i>))}</span><span className="mono other_n">{o.k}</span></span><b>{o.name}</b><span>{o.line}</span><span className="mono other_go">Meet {o.name} →</span></a></React.Fragment>))}</div>
</div>
</section>

{/* ============ QUALIFIER (shared with home) ============ */}
<section id="qualify" className="qual dark">
<div className="wrap qual_grid">
<div>
<h2 className="display h2">Is your practice<br />qualified?</h2>
<p className="lede">Five questions about your practice. If it&#39;s a fit, we set up a real conversation, with people who have already made this decision.</p>
<p className="ph" style={{"color": "#9B978E", "marginTop": "28px"} as React.CSSProperties}>Routes to GHL / alphacrm.io<br />Thresholds below are placeholders</p>
</div>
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
<p className="form_hint" style={{"maxWidth": "440px"} as React.CSSProperties}>New Partnerships will reach out. Until then, the partner pages are the best preview of what comes next.</p>
<button className="ulink" style={{"background": "none", "borderTop": "0", "borderLeft": "0", "borderRight": "0", "cursor": "pointer"} as React.CSSProperties} onClick={v.qReset}>Start over</button>
</div>
</>) : null}
</div>
</div>
</section>



    </div>
  )
}
