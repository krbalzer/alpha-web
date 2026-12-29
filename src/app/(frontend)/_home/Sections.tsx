/* Homepage sections from the "New homepage" page of the StoryBrand board (Dec 27 2026). Copy is Kevin's; figures and faces come from the CMS. */
import React from 'react'
import { Arrow } from '@/components/site/Arrow'

type Any = any // eslint-disable-line @typescript-eslint/no-explicit-any
const Img = ({ src, alt, cls, init }: { src?: string; alt: string; cls: string; init?: string }) => (src ? <img className={cls} src={src} alt={alt} loading="lazy" decoding="async" /> : <span className={cls + ' is-blank'} aria-hidden="true">{init || ''}</span>)
const Go = ({ cls }: { cls: string }) => (<span className={'sb_go ' + cls} aria-hidden="true"><i></i><svg width="12" height="20" viewBox="0 0 12 20"><path d="M2 2l8 8-8 8" stroke="currentColor" fill="none" strokeWidth="2"></path></svg></span>)

export function Pain({ v }: { v: Any }) {
  return (
    <div className="net_a">
      <p className="eyebrow">The network</p>
      <h2 className="display h2">How far can<br />your practice<br />go on its own?</h2>
      <p className="lede">Owners who call us already run a good practice. They want the next location, a stronger team, and a say in where this specialty goes.</p>
      <p className="lede">You’ve hit a ceiling, and the ceiling is you. On your own, growth gets slow. You sign the personal guarantee for the new space. Your injectors learn what you have time to teach them. What you’re good at stays inside your own four walls.</p>
      {/* phones: the one-pin map sits here, still; the live network follows below it */}
      <div className="net_one" aria-hidden="true"><img src="/boards/e237efa3c5f927fb28e8e1cda7a49ea0.svg" alt="" loading="lazy" /><i className="you_pin" style={v.you}></i><span className="you_tag" style={v.you}>Your practice</span></div>
      <figure className="sb_mq">
        <Img cls="sb_face" src={v.said.paty} alt="Michelle Paty" init="MP" />
        <div><blockquote>“There’s so much demand for expansion, but I got to my limit as a solo entrepreneur in my ability to actually meet that demand and to scale in a sustainable way.”</blockquote><figcaption className="sb_by"><b>Michelle Paty</b><span>Founder, Preva</span></figcaption></div>
      </figure>
      <a className="btn btn-fill sb_pain_go" href="/talk">Let’s talk</a>
    </div>
  )
}

export function Guide({ v }: { v: Any }) {
  const t = v.train
  const nums = [[t.labs, 'Alpha Labs', 'since 2024'], [t.aim, 'Masterclass', 'sessions'], [t.loop, 'Injectors in', 'our Slack Loop']].filter((x) => x[0] && x[0] !== '0')
  const cmo = '/team/leadership/sebastian-cotofana'
  return (
    <section id="guide" className="sb_train">
      <div className="wrap">
        <div className="sb_guide">
          <div className="sb_cmo_w">{v.pics.cmo ? <img className="sb_cmo_ph" src={v.pics.cmo} alt="Dr. Sebastian Cotofana, arms crossed" loading="lazy" decoding="async" /> : null}</div>
          <div className="sb_guide_in">
            <p className="sb_been">We’ve run practices too, and we know what it’s like when everything depends on you.</p>
            <h2 className="display h2">Who would train<br />your injectors?</h2>
            <p className="lede">Dr. Sebastian Cotofana leads as Chief Medical Officer, with a Clinical Advisory Board of three founders who teach. At Alpha Labs, our practices train each other in person. When your team has a clinical question, these are the people they ask.</p>
            {nums.length ? <div className="stats sb_nums">{nums.map((n) => (<div className="stat" key={n[1]}><div className="stat_num">{n[0]}</div><div className="stat_label">{n[1]}<br />{n[2]}</div></div>))}</div> : null}
            <div className="sb_ctas"><a className="btn sb_ink" href="/training">See how we train</a><a className="ulink" href={cmo}>Meet Dr. Cotofana</a></div>
            <div className="sb_cmo"><h3 className="sb_nm">Sebastian Cotofana, MD, PhD, PhD</h3><span className="sb_ro">Chief Medical Officer</span><p>Anatomist, with more than 300 publications and book chapters.</p></div>
          </div>
        </div>
        <div className="sb_bench">
          <div>
            <h3 className="sb_bh">Clinical Advisory Board</h3>
            <div className="sb_cab">{(v.cab || []).map((c: Any) => (<div className="sb_cc" key={c.slug}><Img cls="sb_cc_ph" src={c.img} alt={c.name} init={c.name.replace(/^Dr\. /, '')[0]} /><div><h4 className="sb_nm">{c.name}</h4><span className="sb_ro">{c.role}</span><p>{c.line}</p><a className="ulink sb_see" href={c.href} aria-label={`See ${c.name.replace(/,.*$/, '')}'s profile`}>See profile <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 5h8M5.5 1.5L9 5L5.5 8.5" stroke="currentColor" fill="none" strokeWidth="1.3"></path></svg></a></div></div>))}</div>
          </div>
          <div>
            <h3 className="sb_bh">Alpha Labs</h3>
            {v.pics.lab ? <img className="sb_lab_ph" src={v.pics.lab} alt="Sarah Safa teaching a group of injectors at an Alpha Lab in Middletown, Delaware" loading="lazy" decoding="async" /> : null}
            <p className="sb_lab_p">In-person training days across the network, open to every provider. Filler, neurotoxin, skincare and cadaver anatomy.</p>
            {v.pics.lab ? <span className="sb_ro">Pictured: Sarah Safa teaching at Mint + Needle, Middletown</span> : null}
          </div>
        </div>
        <div id="practice" className="sb_prac">
          <span className="sb_prac_logo" role="img" aria-label="Practice Aesthetics"></span>
          <div><p className="sb_prac_tag">University-backed injector training</p></div>
          <div className="sb_unis"><img src="/university/uni-bc.png" alt="Boston College" loading="lazy" style={{ height: 28 }} /><img src="/university/uni-cuson.png" alt="Columbia University School of Nursing" loading="lazy" style={{ height: 15 }} /><img src="/university/uni-upenn.png" alt="University of Pennsylvania" loading="lazy" style={{ height: 25 }} /><img src="/university/uni-unc.png" alt="UNC Chapel Hill School of Nursing" loading="lazy" style={{ height: 34 }} /></div>
          <a className="btn" href="/training#practice">Learn more</a>
        </div>
      </div>
    </section>
  )
}

export function Lead({ v }: { v: Any }) {
  const rail = React.useRef<HTMLDivElement | null>(null)
  const [end, setEnd] = React.useState({ l: true, r: false })
  const at = () => { const r = rail.current; if (r) setEnd({ l: r.scrollLeft < 8, r: r.scrollLeft > r.scrollWidth - r.clientWidth - 8 }) }
  const step = (d: number) => rail.current?.scrollBy({ left: d * 178, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  return (
    <section id="team" className="sb_sec sb_team">
      <div className="wrap">
        <h2 className="display h2">The team behind<br />our partners</h2>
        <div className="sb_lead" ref={rail} onScroll={at}>{(v.lead || []).map((p: Any) => (<a key={p.href} href={p.href}><Img cls="sb_lead_ph" src={p.img} alt={p.name} init={p.init} /><h3 className="sb_nm">{p.name}</h3><span className="sb_ro">{p.title}</span></a>))}</div>
        <div className="arrows sb_lead_go"><button className="arrow" aria-label="Previous" onClick={() => step(-1)} disabled={end.l}><Arrow dir="l" /></button><button className="arrow" aria-label="Next" onClick={() => step(1)} disabled={end.r}><Arrow dir="r" /></button></div>
        <div className="sb_under"><p>John co-founded Esthetics Center, our first partner, so our CEO has run a practice. We’re backed by Thurston Group, which has built healthcare groups in orthodontics, endodontics and orthopaedics.</p><a className="btn" href="/team">Meet the whole team <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 5h8M5.5 1.5L9 5L5.5 8.5" stroke="currentColor" fill="none" strokeWidth="1.3"></path></svg></a></div>
      </div>
    </section>
  )
}

export function Plate() {
  return (
    <section id="plate" className="sb_sec sb_plate_sec">
      <div className="wrap sb_plate">
        <div><h2 className="display h2">What comes<br />off your plate</h2><p className="lede">You keep your brand, your team and your clinical judgment. We take the back office, the marketing and the training. That leaves you the work you’re good at, and time to do more of it. Your practice can run without you in every room.</p></div>
        <div className="sb_led">
          <div><p className="mono">You keep</p><ul><li>Your brand</li><li>Your team</li><li>Your clinical judgment</li></ul></div>
          <div className="is-us"><p className="mono">We take</p><ul><li>The back office</li><li>The marketing</li><li>The training</li></ul></div>
        </div>
      </div>
      <div className="wrap"><div className="sb_give"><h3>What you walk<br />away with</h3><p>Go through the process with us and you’ll get a benchmark analysis of your practice, showing where there’s room to grow.</p></div></div>
    </section>
  )
}

export function Plan({ v }: { v: Any }) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [on, setOn] = React.useState(true)
  /* each arrow draws, then the next step lands. Without script, or with reduced motion, everything is simply there */
  React.useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < innerHeight * .8) return
    setOn(false)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: .25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <section id="plan" className="sb_sec sb_plan">
      <div className="wrap">
        <div className="sec_head sb_plan_head"><div><h2 className="display h2">What happens<br />if you call us?</h2><p className="lede">About fifteen weeks from first call to close, and you decide at every step.</p></div><a className="btn" href="/how-it-works">How partnership works</a></div>
        <div className={'sb_steps' + (on ? ' is-on' : '')} ref={ref}>
          <div className="sb_step"><div className="display sb_n">1</div><Go cls="g1" /><div className="sb_tx"><h3 className="sb_h">Start the conversation</h3><p>A 30-minute call about where you want to take the practice. If it makes sense to keep going, we sign an NDA, you share your numbers, and we send back a valuation.</p></div></div>
          <div className="sb_step"><div className="display sb_n">2</div><Go cls="g2" /><div className="sb_tx"><h3 className="sb_h">Partner with us</h3><p>We sign a letter of intent, do the diligence and close. Your name stays on the door.</p></div></div>
          <div className="sb_step"><div className="display sb_n">3</div><div className="sb_tx"><h3 className="sb_h">Grow with a team behind you</h3><p>You can focus on long-term growth and generational wealth, with less strain. We invest in the technology and the processes, your injectors train with our clinical team, and you have founders at your level to call.</p></div></div>
        </div>
        <div className="sb_pq">
          <figure><Img cls="sb_face" src={v.said.williams} alt="Dr. Edwin Williams" init="EW" /><div><blockquote>“When they first came here to talk to me, they did a lot more listening than they did talking.”</blockquote><figcaption className="sb_by"><b>Dr. Edwin Williams</b><span>Founder, Williams Center</span></figcaption></div></figure>
          <figure><Img cls="sb_face" src={v.said.stubbs} alt="Dr. Anne Therese Stubbs" init="AS" /><div><blockquote>“This is not Dr. Anne’s retirement plan. This is Dr. Anne’s growth plan.”</blockquote><figcaption className="sb_by"><b>Dr. Anne Therese Stubbs</b><span>Founder, Anne Therese</span></figcaption></div></figure>
        </div>
        <div className="sb_ask"><a className="btn sb_ink" href="/talk">Let’s talk</a><a className="ulink sb_plan_m" href="/how-it-works">How partnership works</a></div>
      </div>
    </section>
  )
}
