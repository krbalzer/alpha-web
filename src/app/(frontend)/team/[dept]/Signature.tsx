'use client'
import React, { useEffect, useRef, useState } from 'react'
import { REPORTS, STAGES } from '@/lib/portal'
import './signature.css'
import { JoiningNetwork, SwitchedOn } from './HeroScenes'
import { TeamBenefits } from './TeamBenefits'
import { HeroCta } from './HeroCta'
import { C, L_SHAPE, NEIGHBORS, ROADS, ROOMS, camera, roomMid, roomQuad, solids, useTurn, useView, type Face, type V3 } from './building'

/**
 * Signature module: one visual per department showing what working with that team is like.
 * Sits right after the timeline. Marketing's rebrand grid sits further down its page.
 */
export type SigHero = { name: string; proof: { n: string; l: string } | null; faces: { img: string; t: string; name: string }[] }

/** When a page opens on its scene, the scene carries the H1, the department's people and its one proof number. */
function HeroFoot({ hero }: { hero: SigHero }) {
  return (
    <div className="sg_hfoot">
      <div className="sg_hfaces" aria-label={'The ' + hero.name + ' team'}>
        {hero.faces.slice(0, 6).map((f, i) => <span key={i} className="sg_hface" title={f.name}>{f.img ? <img src={f.img} alt="" loading="lazy" /> : f.t}</span>)}
        {hero.faces.length > 6 ? <span className="sg_hface is-more">+{hero.faces.length - 6}</span> : null}
        <a className="mono sg_hmeet" href="#team">Meet the team</a>
      </div>
      {hero.proof ? <p className="sg_hproof"><b>{hero.proof.n}</b><span className="mono">{hero.proof.l}</span></p> : null}
    </div>
  )
}

/** Section classes for a scene that opens the page: the big H1 belongs to the first frame only. */
const heroCls = (hero: SigHero | undefined, p: number) => (hero ? ' is-hero' + (p < 4 ? ' is-lead' : '') : '')

export function Signature({ slug, hero }: { slug: string; hero?: SigHero }) {
  if (slug === 'operations') return <OpsNetwork hero={hero} />
  // IT and Integrations open on a building scene like the rest; their board and channel follow as the "how it works" section
  if (slug === 'integrations') return hero ? <><JoiningNetwork hero={hero} /><IntegrationChannel /></> : <IntegrationChannel />
  if (slug === 'it') return hero ? <><SwitchedOn hero={hero} /><Switchover /></> : <Switchover />
  if (slug === 'marketing') return <OnTheMap hero={hero} />
  if (slug === 'finance') return <Flashlights hero={hero} />
  if (slug === 'hr') return <><Foundation hero={hero} /><TeamBenefits /></>
  if (slug === 'new-partnerships') return <><SellingIn hero={hero} /><PartnerFit /><PortalPath /></>
  return null
}

/* ---------- Operations: one request moving through the network ----------
 * A pitched 3D view of one L-shaped practice, styled like the site map, turning slowly.
 * Plain SVG with our own projection (no WebGL, no libraries); it only animates while on screen. */

const TILT = 1.0 // radians from straight down
const VIEW = { desk: { ox: 820, oy: 380, s: 14 }, phone: { ox: 600, oy: 470, s: 6.6 } } // centre and px per unit, in a 1200 x 700 full-bleed frame
const FIELD: V3 = [12, 11, 19]
const TEAM_KEYS = ['hr', 'fin', 'it', 'mkt', 'legal', 'uni']
const TEAM_T: Record<string, string> = { hr: 'HR', fin: 'Finance', it: 'IT', mkt: 'Marketing', legal: 'Compliance', uni: 'University' }
const TEAMS: Record<string, V3> = Object.fromEntries(TEAM_KEYS.map((k, i) => { const a = (i / TEAM_KEYS.length) * Math.PI * 2; return [k, [C[0] + Math.cos(a) * 21, C[1] + Math.sin(a) * 21, 12]] }))

// Draft lines, from the Dec 1 2026 call with Jeff Peel: performance, talent, IT, compliance, training, payroll.
// A step with no `to` starts at Ops and goes into the practice (Ops acting first).
const STEPS: { room: string; to: string[]; t: string; r: string }[] = [
  { room: 'desk', to: [], t: 'Rebooking dips for a month.', r: 'Ops sees it in the numbers and brings you a plan before it becomes a problem.' },
  { room: 'brk', to: ['hr'], t: 'A provider gives notice.', r: 'Ops loops in HR. The search starts while you stay with your patients.' },
  { room: 'desk', to: ['it'], t: 'The front desk system goes down.', r: 'IT picks it up. You never call a vendor.' },
  { room: 'back', to: ['legal'], t: 'A compliance question lands.', r: 'It goes to the people who handle it, and comes back worked through with you.' },
  { room: 'tx1', to: ['uni'], t: 'A new injector starts Monday.', r: 'Alpha University picks up their training.' },
  { room: 'back', to: ['fin'], t: 'It’s payroll Friday.', r: 'Already run. Nobody had to call anyone.' },
]

function OpsNetwork({ hero }: { hero?: SigHero } = {}) {
  const [sec, p] = useScrollProgress(112, 3)
  const [ang, stage] = useTurn(-0.7)
  const vw = useView(VIEW.desk, VIEW.phone)
  const on = Math.min(STEPS.length - 1, Math.max(0, Math.floor((p / 96) * STEPS.length))) // one step per slice of the scroll

  const { P, pts, line } = camera(ang, TILT, vw)
  const faces = solids(camera(ang, TILT, vw))

  const s = STEPS[on]
  const r = ROOMS[s.room], rc: V3 = [r.x + r.w / 2, r.y + r.h / 2, 0]
  const up: V3 = [rc[0], rc[1], 5]
  const route = (k: string) => [rc, up, FIELD, TEAMS[k]].map((p, i) => (i ? 'L' : 'M') + P(p).map((n) => n.toFixed(1)).join(' ')).join(' ')
  const [fx, fy] = P(FIELD)
  const [px, py] = P(rc)

  return (
    <section className={'sg sg_fl sg_ops' + heroCls(hero, p)} ref={sec}>
      <div className="sg_bgw"><div className="sg_bg" ref={stage} aria-hidden="true">
        <svg className="sg_svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label={s.t + ' ' + s.r}>
            <defs>
              <radialGradient id="sg_fade" gradientUnits="userSpaceOnUse" cx={vw.ox} cy={vw.oy} r={vw.s * 46}><stop offset="40%" stopColor="#151513" stopOpacity="0" /><stop offset="100%" stopColor="#151513" stopOpacity="1" /></radialGradient>
            </defs>
            {/* ground: roads and the practice floor */}
            {ROADS.map((r, i) => <polygon key={i} className="sg_road" points={pts(r)} />)}
            <polygon className="sg_floor" points={pts(L_SHAPE.map(([x, y]) => [x, y, 0] as V3))} />
            {Object.entries(ROOMS).map(([k, x]) => (
              <polygon key={k} className={'sg_rm' + (k === s.room ? ' is-on' : '')} points={pts([[x.x, x.y, 0], [x.x + x.w, x.y, 0], [x.x + x.w, x.y + x.h, 0], [x.x, x.y + x.h, 0]])} />
            ))}
            {faces.map((f, i) => <polygon key={f.k || i} className={f.cls} points={f.pts} />)}
            {Object.entries(ROOMS).map(([k, x]) => { const [lx, ly] = P([x.x + x.w / 2, x.y + x.h / 2, 0.2]); return <text key={k} className={'sg_rl' + (k === s.room ? ' is-on' : '')} x={lx} y={ly} textAnchor="middle">{x.t}</text> })}
            <rect x="0" y="0" width="1200" height="700" fill="url(#sg_fade)" />
            {/* standing wires, field team to every team */}
            {TEAM_KEYS.map((k) => { const [x2, y2] = P(TEAMS[k]); return <line key={k} className="sg_wire" x1={fx} y1={fy} x2={x2} y2={y2} /> })}
            {/* this request, redrawn each step */}
            <g key={on} className="sg_live">
              {s.to.map((k, i) => <path key={k} className="sg_path" style={{ animationDelay: 0.35 + i * 0.25 + 's' }} pathLength={1} d={route(k)} />)}
              {s.to.length ? null : <><path className="sg_path" pathLength={1} d={line([FIELD, up, rc])} /><circle className="sg_hit" cx={fx} cy={fy} r={34} /></>}
              {s.to.map((k) => { const [x, y] = P(TEAMS[k]); return <circle key={k} className="sg_hit" cx={x} cy={y} r={22} /> })}
              <circle className="sg_ping" cx={px} cy={py} r={4.5} />
            </g>
            {TEAM_KEYS.map((k) => { const [x, y] = P(TEAMS[k]); return (
              <g key={k} className={'sg_node' + (s.to.includes(k) ? ' is-on' : '')}><circle cx={x} cy={y} r={5.5} /><text x={x} y={y - 14} textAnchor="middle">{TEAM_T[k]}</text></g>
            ) })}
            <g className="sg_field"><circle cx={fx} cy={fy} r={21} /><text x={fx} y={fy + 3.5} textAnchor="middle">Ops</text></g>
          </svg>
        <div className="sg_grad" />
{hero ? <HeroFoot hero={hero} /> : null}
        <p className="mono sg_now"><span>{String(on + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}</span><span>{s.t}</span></p>
      </div></div>
      <div className="sg_flfg"><div className="wrap">
        <div className="sg_flcopy">
          <p className="eyebrow">{hero ? hero.name : 'Working with Operations'}</p>
          {hero ? <h1 className="display h2 sg_h sg_h1">The nervous system of your practice.</h1> : <h2 className="display h2 sg_h">The nervous system of your practice.</h2>}
          <p className="sg_lede">Ops connects your practice to everything Alpha has. When something comes up, it reaches the right team. When the numbers move, we bring it to you first.</p>
          {hero ? <HeroCta name={hero.name} /> : null}
          <div className="sg_flnow sg_step is-on" key={on}>
            <span className="mono sg_n">{String(on + 1).padStart(2, '0')}</span>
            <b>{s.t}</b>
            <p>{s.r}</p>
          </div>
        </div>
      </div></div>
    </section>
  )
}

/* ---------- Integrations: the partner's integration channel ----------
 * What working with Integrations is like after close: a shared Slack channel where they run the plan in the open.
 * Example only: Harbor Skin Co. and Jordan Ellis are made up (same placeholder practice as the portal board).
 * PLACEHOLDER timeline and steps until the Integrations lead confirms their post-close phases (Open Questions #38). */

type Msg = { at: number; who: string; role: string; ini: string; alpha: boolean; when: string; t: string; list?: [string, boolean][]; react?: string }
const PHASES = [{ t: 'Close', x: 0 }, { t: 'Week 1', x: 25 }, { t: 'Month 1', x: 50 }, { t: 'Month 3', x: 75 }, { t: 'Integrated', x: 100 }]
const MSGS: Msg[] = [
  { at: 0, who: 'Integrations', role: 'Alpha', ini: 'IN', alpha: true, when: 'Close day', t: 'Welcome to Alpha, Jordan. This channel is for everything integration. The full plan is pinned. Here’s this week:', list: [['Systems switch over (IT)', false], ['Payroll and bills move over (Ops)', false], ['Team intro (HR)', false]] },
  { at: 12, who: 'IT', role: 'Alpha', ini: 'IT', alpha: true, when: 'Close day', t: 'Switchover is tonight. Your team will have new logins by morning.' },
  { at: 22, who: 'Jordan Ellis', role: 'Owner', ini: 'JE', alpha: false, when: 'Day 2', t: 'Front desk is in and booking. Smoothest Monday in a while.', react: '✓ 4' },
  { at: 34, who: 'Integrations', role: 'Alpha', ini: 'IN', alpha: true, when: 'Week 1', t: 'Week one, done:', list: [['Systems switch over (IT)', true], ['Payroll and bills move over (Ops)', true], ['Team intro (HR)', true]] },
  { at: 52, who: 'Integrations', role: 'Alpha', ini: 'IN', alpha: true, when: 'Month 1', t: 'Next up: training kickoff with Alpha University, and your brand and site audit with Marketing. Both are on the calendar.' },
  { at: 66, who: 'Mia Ruiz', role: 'Practice manager', ini: 'MR', alpha: false, when: 'Month 1', t: 'Can we move the training to a Tuesday? We’re fully booked Thursdays.' },
  { at: 74, who: 'Integrations', role: 'Alpha', ini: 'IN', alpha: true, when: 'Month 1', t: 'Done. Moved to Tuesday, invites updated.', react: '✓ 2' },
  { at: 92, who: 'Integrations', role: 'Alpha', ini: 'IN', alpha: true, when: 'Integrated', t: 'That’s the plan, finished. You’re fully integrated. Ops has the day to day from here, and we’ll be back in this channel when something new rolls out across the network.', react: '✓ 6' },
]
const MEMBERS: [string, boolean][] = [['JE', false], ['MR', false], ['IN', true], ['IT', true], ['HR', true], ['OP', true]]

function IntegrationChannel({ hero }: { hero?: SigHero } = {}) {
  const [sec, p] = useScrollProgress(110, 2)
  const shown = MSGS.filter((m) => p >= m.at)
  const next = MSGS.find((m) => p < m.at)
  const typing = next && next.alpha && next.at - p < 6 ? next.who : ''
  const phase = PHASES.filter((x) => p >= x.x - 1).pop() || PHASES[0]

  return (
    <section className={'sg sg_ic' + heroCls(hero, p)} ref={sec}>
      <div className="sg_icpin">
        {hero ? <HeroFoot hero={hero} /> : null}
        <div className="wrap sg_icin">
          <div className="sg_iccopy">
            <p className="eyebrow">{hero ? hero.name : 'Working with Integrations'}</p>
            {hero ? <h1 className="display h2 sg_h sg_h1">One channel. Every next step.</h1> : <h2 className="display h2 sg_h">One channel. Every next step.</h2>}
            <p className="sg_lede">After you close, Integrations runs your onboarding in a shared Slack channel. The plan, the to-dos and every Alpha team you need, in one place, until you’re fully part of the network.</p>
            {hero ? <HeroCta name={hero.name} /> : null}
            <p className="mono sg_icnote">Example channel. Harbor Skin Co. is made up.</p>
          </div>
          <div className="sg_win" role="img" aria-label="Example of a partner's integration channel in Slack">
            <div className="sg_wtop">
              <b className="mono"># harbor-skin-integration</b>
              <span className="sg_mem">{MEMBERS.map(([i, a]) => <i key={i} className={a ? 'is-alpha' : ''}>{i}</i>)}</span>
            </div>
            <div className="sg_wbar">
              <div className="sg_track"><i style={{ width: p + '%' }} /></div>
              <div className="sg_ph">{PHASES.map((x) => <span key={x.t} className={'mono' + (p >= x.x - 1 ? ' is-on' : '')} style={{ left: x.x + '%' }}>{x.t}</span>)}</div>
            </div>
            <div className="sg_feed">
              <div className="sg_stack">
                {shown.map((m, i) => (
                  <div key={i} className={'sg_msg' + (i === shown.length - 1 ? ' is-new' : '')}>
                    <i className={'sg_av' + (m.alpha ? ' is-alpha' : '')}>{m.ini}</i>
                    <div>
                      <p className="sg_mh"><b>{m.who}</b><span className="mono">{m.role} · {m.when}</span></p>
                      <p className="sg_mt">{m.t}</p>
                      {m.list ? <ul className="sg_list">{m.list.map(([x, ok]) => <li key={x} className={ok ? 'is-ok' : ''}><span>{ok ? '✓' : ''}</span>{x}</li>)}</ul> : null}
                      {m.react ? <span className="mono sg_react">{m.react}</span> : null}
                    </div>
                  </div>
                ))}
                {typing ? <p className="mono sg_typing">{typing} is typing<span>...</span></p> : null}
              </div>
            </div>
            <p className="mono sg_wfoot"><span>{phase.t}</span><span>Message #harbor-skin-integration</span></p>
          </div>
        </div>
      </div>
    </section>
  )
}

/** 0-100 as a tall section scrolls past its pinned frame; `gain`/`lead` add a beat of hold at each end. */
function useScrollProgress(gain = 110, lead = 2) {
  const sec = useRef<HTMLElement | null>(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    const el = sec.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setP(100); return }
    let raf = 0
    const read = () => {
      raf = 0
      const r = el.getBoundingClientRect(), run = r.height - window.innerHeight
      setP(Math.max(0, Math.min(100, (-r.top / Math.max(run, 1)) * gain - lead)))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [gain, lead])
  return [sec, p] as const
}

/* ---------- IT: the 72-hour switchover ----------
 * A departures board. About 30 days out the systems show Planned; then the clock runs Hour 0 to 72 and each one flips to Live.
 * Facts from Jeff (Dec 1 2026): IT plans about 30 days before close, the switch happens in the first 72 hours,
 * IT configures, engineers and deploys every system, security is part of it, outside IT firms report to IT.
 * PLACEHOLDER systems and hours until IT confirms (Open Questions #39). */

const SYS: { t: string; h: number }[] = [
  { t: 'Accounts and email', h: 4 }, { t: 'Devices', h: 12 }, { t: 'Network and Wi-Fi', h: 20 },
  { t: 'Security', h: 28 }, { t: 'Phones', h: 40 }, { t: 'Practice software', h: 56 },
]
const PRE = 18 // share of the scroll spent 30 days out, before the clock starts

function Switchover({ hero }: { hero?: SigHero } = {}) {
  const [sec, p] = useScrollProgress(112, 3)
  const pre = p < PRE
  const hour = pre ? 0 : Math.min(72, Math.round(((p - PRE) / (92 - PRE)) * 72))
  const done = p >= 92
  const st = (h: number) => (pre ? 'Planned' : hour >= h + 6 ? 'Live' : hour >= h ? 'Switching' : 'Planned')
  const live = SYS.filter((s) => st(s.h) === 'Live').length
  const cap = pre ? { k: 'About 30 days out', t: 'We plan your switchover with Integrations. Nothing changes for your team yet.' }
    : done ? { k: 'Hour 72', t: 'Everything’s live. Your team learns the new systems. We own them from here.' }
    : { k: 'Your first 72 hours', t: 'Your systems switch over one at a time, configured and deployed by us.' }

  return (
    <section className={'sg sg_it' + heroCls(hero, p)} ref={sec}>
      <div className="sg_itpin">
        {hero ? <HeroFoot hero={hero} /> : null}
        <div className="wrap sg_itin">
          <div className="sg_itcopy">
            <p className="eyebrow">{hero ? hero.name : 'Working with IT'}</p>
            {hero ? <h1 className="display h2 sg_h sg_h1">Switched over in 72 hours.</h1> : <h2 className="display h2 sg_h">Switched over in 72 hours.</h2>}
            <p className="sg_lede">IT configures, engineers and deploys every system across the network, security included. You don’t source anything or chase a vendor.</p>
            {hero ? <HeroCta name={hero.name} /> : null}
            <div className="sg_clock" aria-live="polite">
              <span className="mono sg_ck">{pre ? 'T minus 30 days' : 'Hour'}</span>
              <b className="sg_hr">{pre ? '−30' : String(hour).padStart(2, '0')}<em>{pre ? 'd' : ' / 72'}</em></b>
              <p className="sg_cap"><span className="mono">{cap.k}</span>{cap.t}</p>
            </div>
          </div>
          <div className="sg_dep" role="img" aria-label={`IT switchover board: ${live} of ${SYS.length} systems live`}>
            <div className="sg_dh mono"><span>System</span><span>Owner</span><span>Status</span></div>
            {SYS.map((s) => {
              const v = st(s.h)
              return (
                <div key={s.t} className={'sg_dr is-' + v.toLowerCase()}>
                  <b>{s.t}</b>
                  <span className="mono">Alpha IT</span>
                  <span className="sg_flap mono"><i key={v}>{v}</i></span>
                </div>
              )
            })}
            <div className="sg_df mono"><span>{live} / {SYS.length} live</span><span>Outside IT firms report to us</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- New Partnerships: your path, in your portal ----------
 * The real thing a prospect gets: the portal tracker playing through the path to partnership.
 * Stage names, stage copy, the six reports and both milestone lines come from lib/portal.ts and the portal board.
 * Example practice (Harbor Skin Co.) is made up. The 15 weeks / 70 days line is Preston's; needs sign-off (Open Questions #40). */

const BEATS: { at: number; cur: number; k: string; note: string; ms?: [string, string] }[] = [
  { at: 0, cur: 0, k: 'Intro call', note: 'Great talking today. Your portal is live, and it’s yours from here. Next is a mutual NDA.' },
  { at: 10, cur: 1, k: 'NDA', note: 'NDA signed. Your financials checklist is open.' },
  { at: 20, cur: 2, k: 'Financials', note: 'Six reports. Every one has steps if you’ve never pulled it, and a person reviews each file.' },
  { at: 40, cur: 3, k: 'Milestone 1', note: '', ms: ['Your financials are in.', 'All six approved. Preston starts your pro forma next.'] },
  { at: 47, cur: 3, k: 'Pro forma call', note: 'Bring your questions. We walk the model line by line and change it live, on the call.' },
  { at: 56, cur: 4, k: 'Valuation', note: 'While leadership reviews the model, I set up a call with a partner who’s been through all of this. Ask them anything.' },
  { at: 67, cur: 5, k: 'Offer', note: 'I’ll call you and we’ll go through the offer together.' },
  { at: 74, cur: 6, k: 'Milestone 2', note: '', ms: ['Letter of intent signed.', 'Diligence starts now.'] },
  { at: 80, cur: 6, k: 'Diligence', note: 'Our advisors and yours. Every workstream is tracked right here.' },
  { at: 90, cur: 7, k: 'Close', note: 'Integrations has been with you since the LOI. They take it from here.' },
]

function PortalPath() {
  const [sec, p] = useScrollProgress(112, 3)
  const b = BEATS.filter((x) => p >= x.at).pop() || BEATS[0]
  const st = STAGES[b.cur]
  const fin = Math.max(0, Math.min(1, (p - 20) / 19)) // financials progress across the six reports
  const rep = (i: number) => { const x = fin * 6 * 2 - i * 2; return x >= 2 ? 'ok' : x >= 1 ? 'rev' : 'todo' }
  const LAB: Record<string, string> = { ok: 'Approved', rev: 'In review', todo: 'To do' }
  const fill = Math.min(100, ((b.cur + (b.cur === 2 ? fin * 0.9 : 0.5)) / (STAGES.length - 1)) * 100)
  const end = p >= 95

  return (
    <section className="sg sg_np" ref={sec}>
      <div className="sg_nppin">
        <div className="wrap sg_npin">
          <div className="sg_npcopy">
            <p className="eyebrow">Working with New Partnerships</p>
            <h2 className="display h2 sg_h">Your path, in your portal.</h2>
            <p className="sg_lede">From the intro call on, you have a private portal. Where you are, what’s next and who’s guiding you, with nothing to chase by email.</p>
            <div className="sg_npnow"><span className="mono">Stage {String(b.cur + 1).padStart(2, '0')} / {String(STAGES.length).padStart(2, '0')}</span><b>{b.ms ? b.ms[0] : st.t}</b></div>
            <p className={'sg_npstat' + (end ? ' is-on' : '')}>Most partnerships take about 15 weeks. The fastest took 70 days.</p>
            <p className="mono sg_icnote">Example portal. Harbor Skin Co. is made up.</p>
          </div>
          <div className="sg_br" role="img" aria-label={'Example partner portal at stage ' + (b.cur + 1) + ', ' + st.t}>
            <div className="sg_brbar"><i /><i /><i /><span className="mono">partnerwithalpha.com/portal</span></div>
            <div className="sg_pt">
              <div className="sg_pthead"><span className="sg_ptav">HS</span><span><b>Harbor Skin Co.</b><em className="mono">Jordan Ellis</em></span><span className="mono sg_ptnav">Overview · {b.cur >= 2 ? 'Financials · ' : ''}Profile</span></div>
              <div className="sg_trk">
                <span className="sg_trkfill" style={{ width: fill + '%' }} />
                {STAGES.map((s, i) => (
                  <div key={s.key} className={'sg_trkst' + (i < b.cur ? ' is-done' : i === b.cur ? ' is-cur' : '')} style={{ left: (i / (STAGES.length - 1)) * 100 + '%' }}>
                    <i /><span className="mono">{s.t}</span>
                  </div>
                ))}
              </div>
              <div className="sg_ptbody">
                <div className="sg_ptcard">
                  <span className="mono">Stage {b.cur + 1}</span>
                  <b>{st.t}</b>
                  {b.cur === 2 ? (
                    <ul className="sg_reps">{REPORTS.map((r, i) => { const v = rep(i); return <li key={r.key} className={'is-' + v}><span>{r.t}</span><em className="mono">{LAB[v]}</em></li> })}</ul>
                  ) : <p>{st.d}</p>}
                </div>
                <div className="sg_ptguide">
                  <span className="sg_ptgav">{b.cur === 3 ? 'PR' : 'TY'}</span>
                  <div><b>{b.cur === 3 ? 'Preston' : 'Tyler'}</b><span className="mono">{b.cur === 3 ? 'Finance' : 'New Partnerships'} · your guide</span><p>{b.note}</p></div>
                </div>
              </div>
              {b.ms ? (
                <div className="sg_ms" key={b.k}>
                  <div className="sg_msrays">{Array.from({ length: 24 }, (_, i) => <span key={i} style={{ transform: `rotate(${i * 15}deg)`, animationDelay: (i % 6) * 45 + 'ms' }} />)}</div>
                  <span className="mono">{b.k}</span><b>{b.ms[0]}</b><p>{b.ms[1]}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- New Partnerships: who we partner with, and how we treat a deal ----------
 * DRAFT for Tyler and Andrew (Open Questions #41). The fit list is Kevin's direction, not a published screen.
 * Deal lines follow the portal's own copy (lib/portal.ts: pro forma, valuation, offer).
 * Quotes: Becky McDonald, Privé interview, verbatim with the leading word trimmed (pk 00:29:23 "But…", pk 00:30:27 "So…"). */

// From the Dec 2 2026 call with Andrew Goldfein (lines marked Andrew are his words)
const FIT = [
  { t: 'Selling in, not selling out.', d: 'You bring as much to Alpha as Alpha brings to you, and everyone grows because of it.' }, // Andrew
  { t: 'Ambitious, and still building.', d: 'A new location, a bigger one, or new service lines. We’re not partnering with practices to stand still.' }, // Andrew
  { t: 'A practice running well.', d: 'Great clinical outcomes, a patient experience people come back for, and a healthy business underneath.' }, // Andrew: "Great clinical outcomes", "patient experience", "good margin"
  { t: 'Ready to raise the standard.', d: 'You want to make a positive impact on the specialty, alongside like-minded peers.' }, // Andrew
]
const HOW = [
  { k: 'We get to know you first', t: 'Owners tell us everyone else asks for numbers right away. We start with how your practice runs and what you want from the next chapter. Some practices aren’t a fit, and we’ll say so early.' }, // Andrew
  { k: 'The numbers, explained', t: 'Your pro forma is built with you, line by line, and leadership reviews it with care. We walk you through the offer together, on a call.' },
  { k: 'The relationship comes first', t: 'You’ll talk to partners who’ve been through it. Every deal we close becomes someone we work with for years, so we treat it that way.' },
]

function PartnerFit() {
  return (
    <section className="sg sg_fit">
      <div className="wrap">
        <div className="sg_fith">
          <p className="eyebrow">Who we partner with</p>
          <h2 className="display h2">Finding the right fit, for both of us.</h2>
          <p className="sg_lede">New Partnerships is the first part of Alpha you meet, and they treat it that way. The goal isn’t more practices. It’s the right ones.</p>
        </div>
        <ol className="sg_fitl">
          {FIT.map((f, i) => (
            <li key={f.t}><span className="mono">{String(i + 1).padStart(2, '0')}</span><b>{f.t}</b><p>{f.d}</p></li>
          ))}
        </ol>
        <div className="sg_how">
          <div className="sg_howl">
            <h3 className="h3">How we handle a deal.</h3>
            {HOW.map((h) => <div key={h.k} className="sg_howr"><span className="mono">{h.k}</span><p>{h.t}</p></div>)}
          </div>
          <figure className="sg_fq">
            <blockquote>“It turned out that it wasn’t smoke and mirrors.”</blockquote>
            <blockquote>“I like it that they’re straight shooters.”</blockquote>
            <figcaption className="mono">Becky McDonald / Co-founder, Privé</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}

/* ---------- Marketing: the pull of a great brand (PLACEHOLDER until the CMO interview) ----------
 * Each department owns a direction around the same building: Ops runs through it, HR holds it up, Finance lights it
 * from above. Marketing works on everything around it: gravity. The practice starts weightless on a flat grid; the
 * rebrand gives it weight and the ground dips into a well (name stays: logo, color, type, in-house shoot, illustration,
 * site, launch). Paid widens the pull, email keeps regulars in orbit, reactivation pulls back the ones who drifted.
 * Channels and copy are drafts; patients are made up. */

const MK_BEATS: { at: number; mode: 'plain' | 'brand' | 'paid' | 'email' | 'react' | 'end'; k: string; t: string }[] = [
  { at: 0, mode: 'plain', k: 'One more spa on the street.', t: 'Great work inside. From the curb, you look like everyone else, and people walk right past.' },
  { at: 14, mode: 'brand', k: 'A brand with weight.', t: 'Your name stays. We rebuild everything around it: logo, color, type, an in-house photo and video shoot, illustration, a new site and a launch.' },
  { at: 30, mode: 'paid', k: 'New patients, from further out.', t: 'Paid search and social widen your pull, so people who’ve never heard of you start heading your way.' },
  { at: 46, mode: 'email', k: 'Your regulars, coming back around.', t: 'Email keeps the people who already love you in orbit, and back on your books.' },
  { at: 62, mode: 'react', k: 'The ones who drifted.', t: 'Reactivation reaches patients you haven’t seen in a while and pulls them home.' },
  { at: 80, mode: 'end', k: 'Every month', t: '' },
]
const MK_ORDER = ['plain', 'brand', 'paid', 'email', 'react', 'end']
const MK_WELL = [[0, 10], [9, 10], [11, 14], [11, 14], [12, 17], [12, 17]] // depth, reach per beat
const ease3 = (k: number) => k * k * (3 - 2 * k)

function OnTheMap({ hero }: { hero?: SigHero } = {}) {
  const [sec, p] = useScrollProgress(112, 3)
  const vw = useView({ ox: 830, oy: 360, s: 9.5 }, { ox: 600, oy: 470, s: 5.2 })
  const [ang, stage] = useTurn(-0.6)
  const ci = Math.max(0, MK_BEATS.filter((b) => p >= b.at).length - 1), cur = MK_BEATS[ci]
  const lvl = MK_ORDER.indexOf(cur.mode), brand = lvl >= 1
  // the well eases toward its depth and reach for this beat
  const well = useRef([0, 8])
  const [tA, tR] = MK_WELL[lvl]
  well.current = [well.current[0] + (tA - well.current[0]) * 0.05, well.current[1] + (tR - well.current[1]) * 0.05]
  const [A, R] = well.current
  const zf = (x: number, y: number) => -A / (1 + (Math.hypot(x - C[0], y - C[1]) / R) ** 2)
  const tilt = 0.95, cam = camera(ang, tilt, vw)
  const sink = zf(C[0], C[1])
  const camB = camera(ang, tilt, { ...vw, oy: vw.oy - sink * Math.sin(tilt) * vw.s }) // the practice sits at the bottom of its well
  const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0
  const at = (r: number, th: number, lift = 0.5): [number, number] => { const x = C[0] + Math.cos(th) * r, y = C[1] + Math.sin(th) * r; return cam.P([x, y, zf(x, y) + lift]) }

  // the ground: a fine grid, bent by the well
  const grid: string[] = []
  for (let o = -60; o <= 60; o += 5) {
    const a: V3[] = [], b: V3[] = []
    for (let s = -60; s <= 60; s += 2.5) {
      const x1 = C[0] + o, y1 = C[1] + s, x2 = C[0] + s, y2 = C[1] + o
      a.push([x1, y1, zf(x1, y1)]); b.push([x2, y2, zf(x2, y2)])
    }
    grid.push(cam.line(a), cam.line(b))
  }
  // neighbours sit on the bent ground; the practice's own faces use the sunk camera
  const extra: Face[] = []
  NEIGHBORS.forEach(([x, y, w, h, hz]) => {
    if (Math.hypot(x + w / 2 - C[0], y + h / 2 - C[1]) < 30) return // the well clears its own space
    const z0 = zf(x + w / 2, y + h / 2), c: [number, number][] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
    c.forEach((q, i) => { const r = c[(i + 1) % 4], f: V3[] = [[q[0], q[1], z0], [r[0], r[1], z0], [r[0], r[1], z0 + hz], [q[0], q[1], z0 + hz]]; extra.push({ d: cam.depth(f), pts: cam.pts(f), cls: 'sg_blk' }) })
    const top: V3[] = c.map(([px, py]) => [px, py, z0 + hz]); extra.push({ d: cam.depth(top) + 0.01, pts: cam.pts(top), cls: 'sg_blk top' })
  })
  let wi = 0
  const faces = solids(camB, { neighbors: false, extra }).map((f) => f.cls.startsWith('sg_wall') ? { ...f, cls: f.cls + (brand ? ' sg_mkbrand' : ' sg_mkplain'), i: wi++ } : { ...f, i: -1 })

  // patients. Passers-by drift straight past until there's a pull; paid falls in from far; email orbits; reactivation drifts back.
  const dots: { x: number; y: number; o: number; cls: string }[] = []
  const push = (xy: [number, number], o: number, cls = '') => dots.push({ x: xy[0], y: xy[1], o, cls })
  for (let k = 0; k < 6; k++) { // passers-by, on the street
    const u = ((now / 14 + k / 6) % 1), x = C[0] - 60 + u * 120, y = C[1] - 14.5 + (k % 2) * 30
    if (lvl < 2) push(cam.P([x, y, zf(x, y) + 0.5]), Math.min(1, u * 6, (1 - u) * 6) * 0.55, ' is-past')
  }
  if (lvl >= 2) for (let k = 0; k < 10; k++) { // paid: spiralling in from the edges
    const u = (now / 7 + k / 10) % 1, r = 62 * (1 - ease3(u)) + 5, th = k * 2.4 + 2.2 * u * u
    push(at(r, th), Math.min(1, u * 5, (1 - u) * 8))
  }
  if (lvl >= 3) for (let k = 0; k < 7; k++) { // email: regulars in orbit, coming back to the door each pass
    const u = (now / 9 + k / 7) % 1, r0 = 13 + (k % 3) * 4, r = r0 * (1 - 0.6 * ease3(Math.max(0, (u - 0.75) / 0.25))), th = k * 0.9 + u * Math.PI * 3
    push(at(r, th), Math.min(1, u * 8, (1 - u) * 8), ' is-orbit')
  }
  for (let k = 0; k < 5; k++) { // reactivation: faint at the far edge until it's their turn
    const th0 = k * 1.26 + 0.4
    if (lvl < 4) { push(at(58, th0 + now * 0.01), 0.45, ' is-lapsed'); continue }
    const u = (now / 11 + k / 5) % 1, r = 58 * (1 - ease3(u)) + 5, th = th0 + 1.6 * u
    push(at(r, th), Math.min(1, (1 - u) * 8), ' is-back')
  }
  const tag = (txt: string, r: number, th: number, on: boolean) => { const [x, y] = at(r, th, 2.5); return <text key={txt} className={'sg_tag' + (on ? ' is-new' : '')} x={x} y={y} textAnchor="middle">{txt}</text> }
  const [rx, ry] = camB.P([C[0], C[1], 6.4])
  return (
    <section className={'sg sg_fl sg_mk' + heroCls(hero, p)} ref={sec}>
      <div className="sg_bgw"><div className="sg_bg" ref={stage} aria-hidden="true">
        <svg className="sg_svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="sg_mkfade" gradientUnits="userSpaceOnUse" cx={vw.ox} cy={vw.oy} r={vw.s * 62}><stop offset="35%" stopColor="#151513" stopOpacity="0" /><stop offset="100%" stopColor="#151513" stopOpacity="1" /></radialGradient>
          </defs>
          {grid.map((d, i) => <path key={i} className={'sg_mkgrid' + (brand ? ' is-pull' : '')} d={d} />)}
          <polygon className="sg_floor" points={camB.pts(L_SHAPE.map(([x, y]) => [x, y, 0] as V3))} />
          {faces.map((f, i) => <polygon key={f.k || i} className={f.cls} style={f.i >= 0 ? { transitionDelay: `${(f.i % 12) * 0.06}s` } : undefined} points={f.pts} />)}
          {brand ? <polygon className="sg_mkroof" points={camB.pts(L_SHAPE.map(([x, y]) => [x, y, 4.2] as V3))} /> : null}
          {dots.map((d, i) => <g key={i} style={{ opacity: d.o }} className={'sg_mkp' + d.cls}><circle className="sg_mkhalo" cx={d.x} cy={d.y} r={7} /><circle className="sg_mkdot" cx={d.x} cy={d.y} r={3} /></g>)}
          <rect x="0" y="0" width="1200" height="700" fill="url(#sg_mkfade)" />
          {cur.mode === 'brand' ? <text key="brand" className="sg_tag is-new" x={rx} y={ry} textAnchor="middle">Same name. New brand.</text> : null}
          {lvl >= 2 ? tag('Paid search and social', 28, -0.9, cur.mode === 'paid') : null}
          {lvl >= 3 ? tag('Email', 17, 2.3, cur.mode === 'email') : null}
          {lvl >= 4 ? tag('Reactivation', 30, 1.9, cur.mode === 'react') : null}
        </svg>
        <div className="sg_grad" />
{hero ? <HeroFoot hero={hero} /> : null}
        <p className="mono sg_now"><span>{String(Math.min(ci, MK_BEATS.length - 2) + 1).padStart(2, '0')} / {String(MK_BEATS.length - 1).padStart(2, '0')}</span><span>{cur.mode === 'end' ? 'Your monthly readout' : cur.k}</span></p>
      </div></div>
      <div className="sg_flfg"><div className="wrap">
        <div className="sg_flcopy">
          <p className="eyebrow">{hero ? hero.name : 'Working with Marketing'}</p>
          {hero ? <h1 className="display h2 sg_h sg_h1">Make them come to you.</h1> : <h2 className="display h2 sg_h">Make them come to you.</h2>}
          <p className="sg_lede">A brand with weight pulls people in. Marketing builds it, then widens the pull: new patients, regulars, and the ones who drifted away.</p>
          {hero ? <HeroCta name={hero.name} /> : null}
          {cur.mode === 'end' ? (
            <div className="sg_flend">
              <div className="sg_flread">
                <span className="mono">Your monthly readout / Example</span>
                {[['New patients', 72], ['Returning', 88], ['Reactivated', 46]].map(([l, a]) => (
                  <div key={l as string} className="sg_flrow"><span className="mono">{l}</span><div><i className="is-now" style={{ width: a + '%' }} /></div></div>
                ))}
                <p className="mono">Where they came from, what they booked, what we’re changing next.</p>
              </div>
            </div>
          ) : (
            <div className="sg_flnow sg_step is-on" key={cur.at}>
              <span className="mono sg_n">{String(ci + 1).padStart(2, '0')}</span>
              <b>{cur.k}</b>
              <p>{cur.t}</p>
            </div>
          )}
          <p className="mono sg_icnote">Example practice. The patients are made up.</p>
        </div>
      </div></div>
    </section>
  )
}

/* ---------- New Partnerships: selling in (Andrew Goldfein, Dec 2 2026) ----------
 * "Selling in, not selling out... bringing as much to Alpha as Alpha brings to you." The practice starts on its own,
 * inside a ring of partner practices that already work together. Each step of the path lights from its door outward;
 * partner calls reach across the ring; at close the practice is linked to every partner, and support runs both ways.
 * Steps and who leads them are from Andrew's call. The practice and the ring are illustrations. */

const NP_RING = 9, NP_R = 34
const NP_PARTNERS: [number, number, number][] = Array.from({ length: NP_RING }, (_, k) => {
  const a = (k / NP_RING) * Math.PI * 2 + 0.3
  return [C[0] + Math.cos(a) * NP_R, C[1] + Math.sin(a) * NP_R, 3 + ((k * 7) % 4)]
})
const NP_STEPS = ['Intro call', 'NDA', 'Financials', 'Pro forma call', 'Partner calls', 'Offer and LOI', 'Diligence', 'Contract negotiation', 'Integration planning', 'Close']
const NP_BEATS: { at: number; lit: number; k: string; t: string; calls?: boolean; joined?: boolean; end?: boolean }[] = [
  { at: 0, lit: -1, k: 'You’ve likely never done this before.', t: 'Most owners have never sold a business. You won’t be figuring it out alone.' }, // Andrew
  { at: 11, lit: 1, k: 'A first call, then a mutual NDA.', t: 'You’ll hear from Tyler within a day. Your portal opens right after the intro call.' },
  { at: 23, lit: 3, k: 'Your numbers, explained.', t: 'Six reports, then Preston builds your pro forma with you, live on the call.' },
  { at: 35, lit: 4, calls: true, k: 'Meet the people.', t: 'Talk to partners who’ve been through it, and to the Alpha team. Ask them anything.' },
  { at: 46, lit: 5, calls: true, k: 'An offer, walked through together.', t: 'We go through it on a call. If it works, you sign the letter of intent in your portal.' },
  { at: 57, lit: 7, k: 'Andrew and Preston take it from here.', t: 'Diligence, then the contract, worked through together until both sides are ready to sign.' },
  { at: 68, lit: 8, k: 'Meet your next team.', t: 'Before you close, Integrations plans your first weeks with Alpha.' },
  { at: 79, lit: 9, joined: true, k: 'You’re officially a partner.', t: 'Selling in, not selling out. You bring as much to Alpha as Alpha brings to you.' }, // Andrew
  { at: 91, lit: 9, joined: true, end: true, k: '', t: '' },
]

function SellingIn({ hero }: { hero?: SigHero } = {}) {
  const [sec, p] = useScrollProgress(112, 3)
  const vw = useView({ ox: 840, oy: 360, s: 8.6 }, { ox: 600, oy: 470, s: 4.6 })
  const [ang, stage] = useTurn(-0.6)
  const cam = camera(ang, 0.95, vw)
  const ci = Math.max(0, NP_BEATS.filter((b) => p >= b.at).length - 1), cur = NP_BEATS[ci]
  // the partners: their own blocks, on the same ground
  const extra: Face[] = []
  NP_PARTNERS.forEach(([x, y, h], k) => {
    const c: [number, number][] = [[x - 3.5, y - 3.5], [x + 3.5, y - 3.5], [x + 3.5, y + 3.5], [x - 3.5, y + 3.5]]
    const cls = 'sg_nppt' + (cur.joined ? ' is-on' : '') + (cur.calls && k % 3 === 0 ? ' is-call' : '')
    c.forEach((q, i) => { const r = c[(i + 1) % 4], f: V3[] = [[q[0], q[1], 0], [r[0], r[1], 0], [r[0], r[1], h], [q[0], q[1], h]]; extra.push({ d: cam.depth(f), pts: cam.pts(f), cls }) })
    const top: V3[] = c.map(([px, py]) => [px, py, h]); extra.push({ d: cam.depth(top) + 0.01, pts: cam.pts(top), cls: cls + ' top' })
  })
  let wi = 0
  const faces = solids(cam, { neighbors: false, extra }).map((f) => f.cls.startsWith('sg_wall') ? { ...f, cls: f.cls + (cur.joined ? ' sg_mkbrand' : ' sg_mkplain'), i: wi++ } : { ...f, i: -1 })
  // the ring: partners already linked to each other
  const ring = NP_PARTNERS.map((a, k) => { const b = NP_PARTNERS[(k + 1) % NP_RING], c2 = NP_PARTNERS[(k + 3) % NP_RING]; return [cam.line([[a[0], a[1], 0.3], [b[0], b[1], 0.3]]), cam.line([[a[0], a[1], 0.3], [c2[0], c2[1], 0.3]])] }).flat()
  // the path: from the practice's door, one stop per step, out to the ring
  const a0 = 0.3 + Math.PI / NP_RING
  const stops: V3[] = NP_STEPS.map((_, i) => { const r = 12 + (i * (NP_R - 16)) / (NP_STEPS.length - 1), a = a0 - 0.5 + i * 0.12; return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, 0.4] })
  const lit = cur.lit
  const now = cur.lit >= 0 ? cam.P(stops[cur.lit]) : null
  const spokes = NP_PARTNERS.map(([x, y]) => cam.line([[C[0], C[1], 0.5], [x, y, 0.5]]))
  return (
    <section className={'sg sg_fl sg_npx' + (cur.joined ? ' is-joined' : '') + (hero ? ' is-hero' + (p < 4 ? ' is-lead' : '') : '')} ref={sec}>
      <div className="sg_bgw"><div className="sg_bg" ref={stage} aria-hidden="true">
        <svg className="sg_svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="sg_npfade" gradientUnits="userSpaceOnUse" cx={vw.ox} cy={vw.oy} r={vw.s * 66}><stop offset="45%" stopColor="#151513" stopOpacity="0" /><stop offset="100%" stopColor="#151513" stopOpacity="1" /></radialGradient>
          </defs>
          <polygon className="sg_road" points={cam.pts([[C[0] - 60, C[1] - 60, 0], [C[0] + 60, C[1] - 60, 0], [C[0] + 60, C[1] + 60, 0], [C[0] - 60, C[1] + 60, 0]])} style={{ opacity: 0.35 }} />
          {ring.map((d, i) => <path key={'r' + i} className="sg_npring" d={d} />)}
          {cur.calls ? NP_PARTNERS.map((_, k) => k % 3 === 0 ? <path key={'c' + k} className="sg_npcall" d={spokes[k]} pathLength={1} /> : null) : null}
          {cur.joined ? spokes.map((d, k) => <g key={'s' + k}><path className="sg_npspoke" d={d} /><path className="sg_npflow" d={d} pathLength={100} style={{ animationDelay: `${-k * 0.35}s` }} /><path className="sg_npflow is-back" d={d} pathLength={100} style={{ animationDelay: `${-k * 0.5}s` }} /></g>) : null}
          <path className="sg_nppath" d={cam.line(stops)} />
          {lit >= 0 ? <path className="sg_nppath is-lit" d={cam.line(stops.slice(0, lit + 1))} /> : null}
          <polygon className="sg_floor" points={cam.pts(L_SHAPE.map(([x, y]) => [x, y, 0] as V3))} />
          {faces.map((f, i) => <polygon key={f.k || i} className={f.cls} style={f.i >= 0 ? { transitionDelay: `${(f.i % 12) * 0.05}s` } : undefined} points={f.pts} />)}
          {stops.map((s, i) => { const [x, y] = cam.P(s); return <circle key={'n' + i} className={'sg_npstop' + (i <= lit ? ' is-on' : '') + (i === lit ? ' is-now' : '')} cx={x} cy={y} r={i === lit ? 5 : 3.2} /> })}
          <rect x="0" y="0" width="1200" height="700" fill="url(#sg_npfade)" />
          {now && !cur.joined ? <text key={'t' + lit} className="sg_tag is-new" x={now[0]} y={now[1] - 14} textAnchor="middle">{String(lit + 1).padStart(2, '0')} / {NP_STEPS[lit]}</text> : null}
        </svg>
        <div className="sg_grad" />
        {hero ? <HeroFoot hero={hero} /> : null}
        <p className="mono sg_now"><span>{String(Math.min(ci, NP_BEATS.length - 2) + 1).padStart(2, '0')} / {String(NP_BEATS.length - 1).padStart(2, '0')}</span><span>{cur.end ? 'Officially a partner' : cur.k}</span></p>
      </div></div>
      <div className="sg_flfg"><div className="wrap">
        <div className="sg_flcopy">
          <p className="eyebrow">{hero ? hero.name : 'Working with New Partnerships'}</p>
          {hero ? <h1 className="display h2 sg_h sg_h1">Upholding the standard of Alpha partnership.</h1> : <h2 className="display h2 sg_h">Selling in, not selling out.</h2>}
          <p className="sg_lede">{hero ? 'Selling in, not selling out. Your guide from the first call until you’re officially a partner, in a group of practices that make each other better.' : 'Your guide from the first call until you’re officially a partner, in a group of practices that make each other better.'}</p>
          {hero ? <HeroCta name={hero.name} /> : null}
          {cur.end ? (
            <blockquote className="sg_flq">“Partnership is something we do together. It’s not something done to you.”<span className="mono">Andrew Goldfein / New Partnerships</span></blockquote>
          ) : (
            <div className="sg_flnow sg_step is-on" key={cur.at}>
              <span className="mono sg_n">{String(ci + 1).padStart(2, '0')}</span>
              <b>{cur.k}</b>
              <p>{cur.t}</p>
            </div>
          )}
          <p className="mono sg_icnote">Example practice. The partners shown are illustrations.</p>
        </div>
      </div></div>
    </section>
  )
}

/* ---------- shared: pinned full-bleed building with copy on top, driven by scroll ---------- */

/** Convex hull, for light cones from a point onto a room. */
function hull(ps: [number, number][]) {
  const s = ps.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo: [number, number][] = [], up: [number, number][] = []
  for (const p of s) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p) }
  for (const p of s.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p) }
  return lo.slice(0, -1).concat(up.slice(0, -1)).map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')
}

/* ---------- Finance: bringing to light what matters (Henry Neely, Dec 1 2026) ----------
 * His two images, read together: the flashlight (on your own you see one spot; Alpha brings light everywhere) and the pilot
 * (reading everything, then calling out where to steer). So: one flashlight, then the whole practice lit, then one spotlight
 * on what matters this month. Findings are his own examples, labelled as illustrations. Readout shape is his. */

/** Eases a point toward its target, so the spotlight travels between findings instead of jumping. */
function useGlide(x: number, y: number, ms = 900) {
  const [cur, setCur] = useState<[number, number]>([x, y])
  const from = useRef(cur)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setCur([x, y]); return }
    const a = from.current, t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3)
      const v: [number, number] = [a[0] + (x - a[0]) * e, a[1] + (y - a[1]) * e]
      from.current = v; setCur(v)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [x, y, ms])
  return cur
}
const FL_BEATS: { at: number; mode: 'one' | 'all' | 'focus' | 'end'; room?: string; tag?: string; k: string; t: string }[] = [
  { at: 0, mode: 'one', k: 'On your own', t: 'One flashlight. You see what’s right in front of you.' },
  { at: 12, mode: 'all', k: 'The full picture', t: 'Fast, accurate books first, so every number in the practice can be trusted.' },
  { at: 24, mode: 'focus', room: 'tx1', tag: 'Discounts running high', k: 'Discounts running high at this location', t: 'Here’s what’s driving it, and how to change it.' },
  { at: 35, mode: 'focus', room: 'brk', tag: 'Labor up this month', k: 'Labor costs up this month', t: 'New hires and more hours. We show you the detail behind the number.' },
  { at: 46, mode: 'focus', room: 'back', tag: 'Cash tighter than last year', k: 'Cash tighter than this time last year', t: 'Day-to-day cash managed, and a forecast so the next few months don’t surprise you.' },
  { at: 57, mode: 'focus', room: 'tx2', tag: 'Thinking about a new laser', k: 'Thinking about a new laser', t: 'Bring it to us. We’ll find the best, easiest, most efficient way to put the money to work.' },
  { at: 68, mode: 'focus', room: 'desk', tag: 'Marketing below peers your size', k: 'Marketing spend below peers your size', t: '“Should we bump that up? How many times are you going to hear a CFO say that?”' },
  { at: 82, mode: 'end', k: 'Every month', t: '' },
]
const FL_N = FL_BEATS.length - 1

function Flashlights({ hero }: { hero?: SigHero } = {}) {
  const [sec, p] = useScrollProgress(112, 3)
  const vw = useView({ ox: 810, oy: 430, s: 14 }, { ox: 600, oy: 480, s: 6.8 })
  const [ang, stage] = useTurn(-0.55)
  const cam = camera(ang, 0.95, vw)
  const faces = solids(cam)
  const ci = Math.max(0, FL_BEATS.filter((b) => p >= b.at).length - 1), cur = FL_BEATS[ci]
  const owner = cam.P([3, 3, 2.2])
  // the spotlight: a soft beam from the top of the frame onto a pool of light on the floor. It glides in floor space,
  // so it stays on its room while the practice turns.
  const [gx, gy] = useGlide(...(roomMid(cur.room || 'tx1', 0).slice(0, 2) as [number, number]))
  const [bx, by] = cam.P([gx, gy, 0])
  const prx = vw.s * 5.4, pry = prx * Math.cos(0.95)
  const rm = (k: string) => cur.mode === 'one' ? (k === 'desk' ? ' is-on' : '') : cur.mode === 'focus' ? (k === cur.room ? ' is-focus' : ' is-low') : ' is-all'
  return (
    <section className={'sg sg_fl' + (hero ? ' is-hero' + (p < 4 ? ' is-lead' : '') : '')} ref={sec}>
      <div className="sg_bgw"><div className="sg_bg" ref={stage} aria-hidden="true">
        <svg className="sg_svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="sg_flfade" gradientUnits="userSpaceOnUse" cx={vw.ox} cy={vw.oy} r={vw.s * 44}><stop offset="40%" stopColor="#151513" stopOpacity="0" /><stop offset="100%" stopColor="#151513" stopOpacity="1" /></radialGradient>
            <linearGradient id="sg_beamg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E8E4DA" stopOpacity="0" /><stop offset="80%" stopColor="#E8E4DA" stopOpacity=".2" /><stop offset="100%" stopColor="#E8E4DA" stopOpacity=".06" /></linearGradient>
            <radialGradient id="sg_poolg"><stop offset="0%" stopColor="#E8E4DA" stopOpacity=".55" /><stop offset="70%" stopColor="#E8E4DA" stopOpacity=".18" /><stop offset="100%" stopColor="#E8E4DA" stopOpacity="0" /></radialGradient>
          </defs>
          {ROADS.map((r, i) => <polygon key={i} className="sg_road" points={cam.pts(r)} />)}
          <polygon className="sg_floor is-dark" points={cam.pts(L_SHAPE.map(([x, y]) => [x, y, 0] as V3))} />
          {Object.keys(ROOMS).map((k) => <polygon key={k} className={'sg_flrm' + rm(k)} points={cam.pts(roomQuad(k))} />)}
          {cur.mode === 'one' ? <polygon className="sg_cone is-owner" points={hull([owner, ...([[1, 1, 0], [9, 1, 0], [9, 7, 0], [1, 7, 0]] as V3[]).map((q) => cam.P(q))])} /> : null}
          {faces.map((f, i) => <polygon key={f.k || i} className={f.cls + ' is-dim'} points={f.pts} />)}
          <rect x="0" y="0" width="1200" height="700" fill="url(#sg_flfade)" />
          {cur.mode === 'focus' ? (
            <g className="sg_beam">
              <path d={`M${bx - 34},-40 L${bx - prx},${by} A${prx},${pry} 0 0 0 ${bx + prx},${by} L${bx + 34},-40 Z`} fill="url(#sg_beamg)" />
              <ellipse cx={bx} cy={by} rx={prx * 1.4} ry={pry * 1.4} fill="url(#sg_poolg)" />
            </g>
          ) : null}
          {cur.mode === 'focus' ? <text key={cur.at} className="sg_tag is-new" x={bx} y={by - vw.s * 4.2} textAnchor="middle">{cur.tag}</text> : null}
        </svg>
        <div className="sg_grad" />
        {hero ? <HeroFoot hero={hero} /> : null}
        <p className="mono sg_now"><span>{String(Math.min(ci, FL_N - 1) + 1).padStart(2, '0')} / {String(FL_N).padStart(2, '0')}</span><span>{cur.mode === 'end' ? 'Your monthly readout' : cur.k}</span></p>
      </div></div>
      <div className="sg_flfg"><div className="wrap">
        <div className="sg_flcopy">
          <p className="eyebrow">{hero ? hero.name : 'Working with Finance'}</p>
          {hero ? <h1 className="display h2 sg_h sg_h1">Bringing to light what matters.</h1> : <h2 className="display h2 sg_h">Bringing to light what matters.</h2>}
          <p className="sg_lede">On your own, you see where your one flashlight points. Finance lights up the whole practice, then points you at what matters most and helps you change course.</p>
          {hero ? <HeroCta name={hero.name} /> : null}
          {cur.mode === 'end' ? (
            <div className="sg_flend">
              <div className="sg_flread">
                <span className="mono">Your monthly readout / Example</span>
                {[['Month to date', 86, 80], ['Quarter to date', 78, 74], ['Year to date', 64, 66]].map(([l, a, b]) => (
                  <div key={l as string} className="sg_flrow"><span className="mono">{l}</span><div><i style={{ width: b + '%' }} /><i className="is-now" style={{ width: a + '%' }} /></div></div>
                ))}
                <p className="mono">Against budget and last year. Ask about any number.</p>
              </div>
              <blockquote className="sg_flq">“In God we trust. All others bring numbers.”<span className="mono">Henry Neely / CFO, his favorite line</span></blockquote>
            </div>
          ) : (
            <div className="sg_flnow sg_step is-on" key={cur.at}>
              <span className="mono sg_n">{String(ci + 1).padStart(2, '0')}</span>
              <b>{cur.k}</b>
              <p>{cur.t}</p>
            </div>
          )}
          <p className="mono sg_icnote">Example practice. The findings are illustrations.</p>
        </div>
      </div></div>
    </section>
  )
}

/* ---------- HR: the foundation (Karin Durham, Dec 1 2026) ----------
 * "If the clinic is kind of the building, we are a foundational component that keeps the building up."
 * People first. Then, one at a time, someone in the practice has a need, and a course of the foundation answers it.
 * Every answer is from Karin's call: named contacts before close, pay as is, Paylocity and timekeeping training,
 * benefits within 30 days (medical, dental, vision, 401(k) with match, Headspace day one), hiring from Paylocity,
 * employee relations, traditions continue. People and practice are made up. */

const PEOPLE: [number, number][] = [[3, 3], [6.5, 5], [4, 7.5], [12.5, 3], [14.5, 6.5], [19.5, 4], [21.5, 7], [3, 12], [6, 13.5], [8, 11.5], [3.5, 18.5], [7, 20], [13, 8], [20, 2.5]]
const NEEDS: { who: number; role: string; q: string; course: string; a: string }[] = [
  { who: 0, role: 'Front desk', q: 'What happens to us?', course: 'A person to ask', a: 'Before close we learn what matters to your team, and everyone gets a real person to ask.' },
  { who: 4, role: 'Injector', q: 'Will my pay change?', course: 'Payroll', a: 'No. Pay comes in as is, and payroll runs on Paylocity from your first pay period with us.' },
  { who: 7, role: 'Esthetician', q: 'How do I clock in now?', course: 'Systems and timekeeping', a: 'We set your team up on Paylocity and train them on timekeeping before the first payroll.' },
  { who: 10, role: 'Nurse', q: 'Can I add my family to my insurance?', course: 'Benefits', a: 'Within 30 days: medical and prescription, dental, vision, and a 401(k) with a company match.' },
  { who: 3, role: 'Aesthetician', q: 'Is there anything for stress?', course: 'Health and wellbeing', a: 'Headspace starts on day one, for everyone on your team.' },
  { who: 11, role: 'Practice manager', q: 'We need another injector.', course: 'Hiring', a: 'Your openings post from Paylocity across the Alpha site, by location, and we help you hire.' },
  { who: 8, role: 'Team member', q: 'I need help with something hard.', course: 'Employee relations', a: 'A real person on our team, for the hard conversations and the everyday questions.' },
  { who: 13, role: 'Owner', q: 'We close the week of Christmas. Can we keep that?', course: 'Your culture', a: 'Yes. The things you do for your team continue.' },
]
const FD_AT = [0, 9, 18, 27, 36, 45, 54, 63, 72, 82, 93] // the team, one need each, everything running, the quote

function Foundation({ hero }: { hero?: SigHero } = {}) {
  const [sec, p] = useScrollProgress(112, 3)
  const vw = useView({ ox: 820, oy: 290, s: 13 }, { ox: 600, oy: 420, s: 6.6 })
  const [ang, stage] = useTurn(-0.5, 0.00007)
  const cam = camera(ang, 1.12, vw)
  const step = FD_AT.filter((b) => p >= b).length - 1 // 0 team, 1..n needs, n+1 running, n+2 quote
  const n = NEEDS.length, courses = Math.max(0, Math.min(n, step))
  const need = step >= 1 && step <= n ? NEEDS[step - 1] : null, running = step > n
  const H = 0.9, top = -0.25
  const fd: Face[] = []
  for (let i = 0; i < n; i++) {
    const z1 = top - i * H, z0 = z1 - H + 0.16
    L_SHAPE.forEach((a, j) => {
      const b = L_SHAPE[(j + 1) % L_SHAPE.length]
      const q: V3[] = [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]]
      fd.push({ d: cam.depth(q), pts: cam.pts(q), cls: 'sg_fd' + (i < courses ? ' is-on' : '') + (i === courses - 1 && need ? ' is-new' : '') })
    })
  }
  // the ground, cut open: its near faces are translucent so the courses glow through
  const E: [number, number][] = [[-8, -8], [32, -8], [32, 30], [-8, 30]], ez = top - n * H - 0.8
  E.forEach((a, j) => {
    const b = E[(j + 1) % 4], q: V3[] = [[a[0], a[1], ez], [b[0], b[1], ez], [b[0], b[1], 0], [a[0], a[1], 0]]
    fd.push({ d: cam.depth(q) + 4, pts: cam.pts(q), cls: 'sg_earth' })
  })
  fd.forEach((f, i) => { f.k = 'd' + i })
  fd.sort((a, b) => a.d - b.d)
  const faces = solids(cam, { neighbors: false })
  const near = L_SHAPE.reduce((m, c) => (cam.P([c[0], c[1], 0])[0] > cam.P([m[0], m[1], 0])[0] ? c : m), L_SHAPE[0]) // right-most corner, clear of the copy
  return (
    <section className={'sg sg_fd0' + heroCls(hero, p)} ref={sec}>
      <div className="sg_bgw"><div className="sg_bg" ref={stage} aria-hidden="true">
        <svg className="sg_svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="sg_fdfade" gradientUnits="userSpaceOnUse" cx={vw.ox} cy={vw.oy + vw.s * 6} r={vw.s * 40}><stop offset="45%" stopColor="#151513" stopOpacity="0" /><stop offset="100%" stopColor="#151513" stopOpacity="1" /></radialGradient>
          </defs>
          <polygon className="sg_grade" points={cam.pts([[-8, -8, 0], [32, -8, 0], [32, 30, 0], [-8, 30, 0]])} />
          {fd.map((f, i) => <polygon key={f.k || i} className={f.cls} points={f.pts} />)}
          {NEEDS.map((x, i) => i < courses ? (
            <polygon key={'r' + i} pathLength={100} className={'sg_run' + (running ? ' is-all' : '')} style={{ animationDelay: `${-i * 0.7}s` }}
              points={cam.pts(L_SHAPE.map(([lx, ly]) => [lx, ly, top - i * H - H / 2] as V3))} />
          ) : null)}
          <polygon className="sg_floor" points={cam.pts(L_SHAPE.map(([x, y]) => [x, y, 0] as V3))} />
          {faces.map((f, i) => <polygon key={f.k || i} className={f.cls} points={f.pts} />)}
          {PEOPLE.map(([x, y], i) => {
            const [bx, by] = cam.P([x, y, 0.35]), [sx, sy] = cam.P([x, y, 1.45]), [hx, hy] = cam.P([x, y, 2.05])
            const ask = need?.who === i
            return <g key={i} className={'sg_pp' + (ask ? ' is-mia' : '') + (need && !ask ? ' is-dim' : '')}>
              <line x1={bx} y1={by} x2={sx} y2={sy} /><circle cx={hx} cy={hy} r={ask ? 3.6 : 3} />
            </g>
          })}
          {need ? (() => {
            const [mx, my] = PEOPLE[need.who], i = courses - 1
            const a = cam.P([mx, my, 0]), b = cam.P([mx, my, top - i * H - H / 2]), [hx, hy] = cam.P([mx, my, 2.05])
            return <g key={step} className="sg_tie">
              <text className="sg_ask" x={hx} y={hy - 14} textAnchor="middle">{need.q}</text>
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} /><circle cx={b[0]} cy={b[1]} r={4} />
            </g>
          })() : null}
          {NEEDS.map((x, i) => {
            if (i >= courses) return null
            const [lx, ly] = cam.P([near[0], near[1], top - i * H - H / 2])
            return <text key={x.course} className={'sg_fdl' + ((i === courses - 1 && need) || running ? ' is-new' : '')} x={lx + 18} y={ly + 4} textAnchor="start">{x.course}</text>
          })}
          <rect x="0" y="0" width="1200" height="700" fill="url(#sg_fdfade)" />
        </svg>
        <div className="sg_grad" />
{hero ? <HeroFoot hero={hero} /> : null}
        <p className="mono sg_now"><span>{String(Math.min(step, n + 1) + 1).padStart(2, '0')} / {String(n + 2).padStart(2, '0')}</span><span>{running || step > n ? 'Running under your team' : need ? need.course : 'Your team'}</span></p>
      </div></div>
      <div className="sg_flfg"><div className="wrap">
        <div className="sg_flcopy">
          <p className="eyebrow">{hero ? hero.name : 'Working with HR'}</p>
          {hero ? <h1 className="display h2 sg_h sg_h1">The foundation under your team.</h1> : <h2 className="display h2 sg_h">The foundation under your team.</h2>}
          <p className="sg_lede">Your people stay the story. Payroll, benefits and wellbeing run underneath every day, and every question your people have lands on something solid.</p>
          {hero ? <HeroCta name={hero.name} /> : null}
          {step > n + 1 ? (
            <blockquote className="sg_flq">“We don’t want HR to be the story. We want the employee to be the story.”<span className="mono">Karin Durham / CHRO</span></blockquote>
          ) : running ? (
            <div className="sg_fdnote sg_step is-on" key="run">
              <span className="mono sg_n">{String(n + 2).padStart(2, '0')} · Every pay period</span>
              <b>None of it waits for a question.</b>
              <p>Payroll, benefits, wellbeing, timekeeping, hiring and employee relations, handled every day so your people can stay on patients.</p>
            </div>
          ) : need ? (
            <div className="sg_fdnote sg_step is-on" key={step}>
              <span className="mono sg_n">{String(step + 1).padStart(2, '0')} · {need.role} asks</span>
              <b>“{need.q}”</b>
              <p>{need.a}</p>
            </div>
          ) : (
            <div className="sg_fdnote sg_step is-on" key="team">
              <span className="mono sg_n">01 · Close</span>
              <b>Your team, the day they hear.</b>
              <p>Before anyone has to ask, we’re learning what matters to them.</p>
            </div>
          )}
          <p className="mono sg_icnote">Example practice. The people are made up.</p>
        </div>
      </div></div>
    </section>
  )
}
