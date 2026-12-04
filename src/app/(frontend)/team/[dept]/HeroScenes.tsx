'use client'
import React, { useEffect, useRef, useState } from 'react'
import { HeroCta } from './HeroCta'
import { L_SHAPE, ROADS, ROOMS, camera, roomMid, solids, useTurn, useView, type Face, type V3 } from './building'

/* Hero scenes for IT and Integrations (Dec 2026): the same practice as every other department, so the five
 * building heroes read as one world. The departures board and the Slack channel move further down their pages. */

export type HeroData = { name: string; proof: { n: string; l: string } | null; faces: { img: string; t: string; name: string }[] }

function useScrollProgress(gain = 110, lead = 2) {
  const sec = useRef<HTMLElement | null>(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    const el = sec.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setP(100); return }
    let raf = 0
    const read = () => { raf = 0; const r = el.getBoundingClientRect(), run = r.height - window.innerHeight; setP(Math.max(0, Math.min(100, (-r.top / Math.max(run, 1)) * gain - lead))) }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [gain, lead])
  return [sec, p] as const
}
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x) }
const heroCls = (hero: HeroData | undefined, p: number) => (hero ? ' is-hero' + (p < 4 ? ' is-lead' : '') : '')

function Foot({ hero }: { hero: HeroData }) {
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

/* ---------- IT: switched on ----------
 * Everything that runs the practice, as points in its rooms. 30 days out they're planned (hollow); then the clock runs
 * hour 0 to 72 and each one switches on and wires into one line out to Alpha. The front desk keeps booking throughout.
 * Systems and hours are the departures board's (PLACEHOLDER until IT confirms, Open Questions #39). */

const SYSTEMS: { t: string; h: number; room: string; dx: number; dy: number }[] = [
  { t: 'Accounts and email', h: 4, room: 'back', dx: -2, dy: 0 },
  { t: 'Devices', h: 12, room: 'tx1', dx: 0, dy: -1 },
  { t: 'Network and Wi-Fi', h: 20, room: 'brk', dx: 0, dy: 0 },
  { t: 'Security', h: 28, room: 'back', dx: 2.4, dy: 1.5 },
  { t: 'Phones', h: 40, room: 'desk', dx: 2.5, dy: -2 },
  { t: 'Practice software', h: 56, room: 'desk', dx: -2, dy: 2 },
]
const IT_PRE = 14, IT_END = 86 // p: planning before, everything live after
const UPLINK: V3 = [-60, 70, 0] // where the line leaves the practice for Alpha (off the frame)

export function SwitchedOn({ hero }: { hero?: HeroData }) {
  const [sec, p] = useScrollProgress(112, 3)
  const vw = useView({ ox: 830, oy: 330, s: 15 }, { ox: 600, oy: 430, s: 7.2 })
  const [ang, stage] = useTurn(-0.6, 0.00007)
  const cam = camera(ang, 1.05, vw)
  const pre = p < IT_PRE, done = p >= IT_END
  const hour = pre ? 0 : Math.min(72, Math.round(((p - IT_PRE) / (IT_END - IT_PRE)) * 72))
  const st = (h: number) => (pre ? 'planned' : hour >= h + 6 ? 'live' : hour >= h ? 'switching' : 'planned')
  const live = SYSTEMS.filter((s) => st(s.h) === 'live').length
  const cur = [...SYSTEMS].reverse().find((s) => !pre && hour >= s.h) || null
  const faces = solids(cam, { neighbors: true })
  const lit = done ? ' sg_itlit' : ''
  const pt = (s: (typeof SYSTEMS)[number]) => { const m = roomMid(s.room); return [m[0] + s.dx, m[1] + s.dy, 1.4] as V3 }
  const bone = (q: V3[]) => cam.line(q)
  // the backbone: back office out to Alpha, then a short drop to each live system
  const hub: V3 = [5, 19, 0.2]
  return (
    <section className={'sg sg_itb' + heroCls(hero, p)} ref={sec}>
      <div className="sg_bgw"><div className="sg_bg" ref={stage} aria-hidden="true">
        <svg className="sg_svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
          {ROADS.map((r, i) => <polygon key={'rd' + i} className="sg_road" points={cam.pts(r)} />)}
          <polygon className={'sg_floor' + (done ? ' sg_itfl' : '')} points={cam.pts(L_SHAPE.map(([x, y]) => [x, y, 0] as V3))} />
          {pre ? <polygon className="sg_itplan" points={cam.pts(L_SHAPE.map(([x, y]) => [x, y, 0.05] as V3))} /> : null}
                    {faces.map((f) => <polygon key={f.k} className={f.cls + (f.cls.startsWith('sg_wall') ? lit : '')} points={f.pts} />)}
          {live ? <><path className="sg_itwire" d={bone([hub, [hub[0], 27, 0.2], UPLINK])} /><path className="sg_itbone" d={bone([hub, [hub[0], 27, 0.2], UPLINK])} pathLength={100} /></> : null}
          {SYSTEMS.map((s) => {
            const v = st(s.h), q = pt(s), [x, y] = cam.P(q), [bx, by] = cam.P([q[0], q[1], 0.2]), [hx, hy] = cam.P(hub)
            return <g key={s.t} className={'sg_itsys is-' + v}>
              {v === 'live' ? <polyline className="sg_itdrop" points={`${x},${y} ${bx},${by} ${hx},${hy}`} /> : null}
              {v === 'switching' ? <circle className="sg_itring" cx={x} cy={y} r={14} /> : null}
              <rect x={x - 6.5} y={y - 6.5} width={13} height={13} transform={`rotate(45 ${x} ${y})`} />
              {(v === 'switching' || (cur && cur.t === s.t)) ? <text className="sg_tag is-new" x={x} y={y - 18} textAnchor="middle">{s.t}</text> : null}
            </g>
          })}
          {(() => { const [x, y] = cam.P([5, 3, 1.4]); return <g className="sg_itdesk"><circle cx={x} cy={y} r={4} /><circle className="sg_itbeat" cx={x} cy={y} r={4} /></g> })()}
          {live ? (() => { const [x, y] = cam.P([hub[0] - 9, 36, 0.2]); return <text className="sg_tag is-new" x={x} y={y + 20} textAnchor="middle">To Alpha</text> })() : null}
        </svg>
        <div className="sg_grad" />
        {hero ? <Foot hero={hero} /> : null}
      </div></div>
      <div className="sg_flfg"><div className="wrap">
        <div className="sg_flcopy">
          <p className="eyebrow">{hero ? hero.name : 'Working with IT'}</p>
          {hero ? <h1 className="display h2 sg_h sg_h1">Switched over in 72 hours.</h1> : <h2 className="display h2 sg_h">Switched over in 72 hours.</h2>}
          <p className="sg_lede">IT configures, engineers and deploys every system across the network, security included. You don’t source anything or chase a vendor.</p>
          {hero ? <HeroCta name={hero.name} /> : null}
          {pre ? (
            <div className="sg_fdnote sg_step is-on" key="pre">
              <span className="mono sg_n">About 30 days out</span>
              <b>Planned, not switched.</b>
              <p>We plan your switchover with Integrations. Nothing changes for your team yet.</p>
            </div>
          ) : done ? (
            <div className="sg_fdnote sg_step is-on" key="done">
              <span className="mono sg_n">Hour 72 · {live} / {SYSTEMS.length} live</span>
              <b>Everything’s live.</b>
              <p>Your team learns the new systems. We own them from here.</p>
            </div>
          ) : (
            <div className="sg_fdnote sg_step is-on" key={cur ? cur.t : 'h0'}>
              <span className="mono sg_n">Hour {String(hour).padStart(2, '0')} / 72 · {live} / {SYSTEMS.length} live</span>
              <b>{cur ? cur.t + (st(cur.h) === 'live' ? ', live.' : ', switching.') : 'The clock starts.'}</b>
              <p>Your systems switch over one at a time, configured and deployed by us. The front desk keeps booking.</p>
            </div>
          )}
          <p className="mono sg_icnote">Example practice. Systems and hours are illustrative.</p>
        </div>
      </div></div>
    </section>
  )
}

/* ---------- Integrations: joining the network ----------
 * Your practice at the edge; the network lit and tied together beyond it. One lane builds per workstream (the
 * channel's own first-weeks plan), then your practice lights and ties into the mesh, like the end of About.
 * Workstream lines are the Slack channel example's (PLACEHOLDER until Integrations confirms, Open Questions #38). */

const LANES: { k: string; t: string; d: string }[] = [
  { k: 'IT', t: 'Systems switch over', d: 'Switchover is tonight. Your team will have new logins by morning.' },
  { k: 'Ops', t: 'Payroll and bills move over', d: 'Payroll and bills move over to Alpha, on the plan pinned in your channel.' },
  { k: 'HR', t: 'Team intro', d: 'Your team meets HR, and the people they’ll call with questions.' },
  { k: 'Alpha University', t: 'Training kickoff', d: 'Training kickoff with Alpha University, on the calendar.' },
  { k: 'Marketing', t: 'Brand and site audit', d: 'Your brand and site audit with Marketing, on the calendar.' },
]
const NET: [number, number, number, number, number][] = [ // x, y, w, d, h: partner practices beyond the edge
  [36, -28, 8, 7, 5], [49, -22, 7, 8, 4], [39, -14, 7, 6, 6], [58, -33, 7, 7, 3.5], [61, -12, 8, 7, 5], [71, -25, 7, 7, 4.5], [49, -4, 7, 6, 3.5], [72, -7, 7, 7, 5.5], [28, -40, 7, 6, 4], [44, -45, 7, 7, 4.5],
]
const IN_AT = [0, 10, 22, 34, 46, 58, 70, 84] // lead, close day, five lanes, integrated

export function JoiningNetwork({ hero }: { hero?: HeroData }) {
  const [sec, p] = useScrollProgress(112, 3)
  const vw0 = useView({ ox: 800, oy: 380, s: 8.4 }, { ox: 600, oy: 470, s: 3.6 })
  const [ang, stage] = useTurn(-0.2, 0.00004)
  // frame the pair (your practice and the network) rather than the practice alone
  const span = (s: number) => { const c = camera(ang, 1.05, { ox: 0, oy: 0, s }); return [[0, 0, 0], [0, 22, 0], [24, 0, 0], ...NET.flatMap(([x, y, w, d]) => [[x, y, 0], [x + w, y + d, 0]])].map((q) => c.P(q as V3)) }
  // phones show only the middle ~320 units of the 1200-wide frame: scale the pair to fit it
  const w1 = (() => { const q = span(1); return Math.max(...q.map((v) => v[0])) - Math.min(...q.map((v) => v[0])) })()
  const s = vw0.s < 5 ? Math.min(vw0.s, 300 / w1) : vw0.s
  const pts0 = span(s)
  const cx = (Math.min(...pts0.map((q) => q[0])) + Math.max(...pts0.map((q) => q[0]))) / 2, cy = (Math.min(...pts0.map((q) => q[1])) + Math.max(...pts0.map((q) => q[1]))) / 2
  const vw = { ox: vw0.ox - cx, oy: vw0.oy - cy, s }
  const cam = camera(ang, 1.05, vw)
  const step = IN_AT.filter((b) => p >= b).length - 1
  const lanes = Math.max(0, Math.min(LANES.length, step - 1)), done = step >= 2 + LANES.length
  const lane = step >= 2 && step <= 1 + LANES.length ? LANES[step - 2] : null
  const extra: Face[] = []
  NET.forEach(([x, y, w, d, h], i) => {
    const c: [number, number][] = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]
    c.forEach((a, j) => { const b = c[(j + 1) % 4], q: V3[] = [[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], h], [a[0], a[1], h]]; extra.push({ d: cam.depth(q), pts: cam.pts(q), cls: 'sg_blk sg_abp is-lit', k: 'n' + i + j }) })
    const t: V3[] = c.map(([px, py]) => [px, py, h]); extra.push({ d: cam.depth(t) + 0.01, pts: cam.pts(t), cls: 'sg_blk top sg_abp is-lit', k: 'nt' + i })
  })
  const faces = solids(cam, { neighbors: false, extra })
  const roofs: V3[] = NET.map(([x, y, w, d, h]) => [x + w / 2, y + d / 2, h])
  const us: V3 = [12, 11, 4.2]
  const arc = (a: V3, b: V3, lift = 0.25) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * lift; return cam.line(Array.from({ length: 15 }, (_, k) => { const s = k / 14; return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s + Math.sin(Math.PI * s) * L] as V3 })) }
  // the network's own mesh: each partner to its two nearest
  const mesh: [number, number][] = []
  roofs.forEach((r, i) => roofs.map((q, j) => [j, Math.hypot(q[0] - r[0], q[1] - r[1])] as [number, number]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([j]) => { if (!mesh.some(([u, v]) => (u === i && v === j) || (u === j && v === i))) mesh.push([i, j]) }))
  // the lanes: five parallel bridges from our east wall to the network's near edge
  const laneEnds = LANES.map((_, i) => { const off = (i - 2) * 2.4; return [[17 + off, 0, 1.2], [38 + off * 1.2, -9, 1.2]] as [V3, V3] })
  const near = [...roofs.keys()].sort((a, b) => Math.hypot(roofs[a][0] - us[0], roofs[a][1] - us[1]) - Math.hypot(roofs[b][0] - us[0], roofs[b][1] - us[1])).slice(0, 3)
  return (
    <section className={'sg sg_inb' + heroCls(hero, p)} ref={sec}>
      <div className="sg_bgw"><div className="sg_bg" ref={stage} aria-hidden="true">
        <svg className="sg_svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
          {ROADS.map((r, i) => <polygon key={'rd' + i} className="sg_road" points={cam.pts(r)} />)}
          <polygon className="sg_floor" points={cam.pts(L_SHAPE.map(([x, y]) => [x, y, 0] as V3))} />
          <g className="sg_abown">{mesh.map(([i, j], k) => <path key={'m' + k} d={arc(roofs[i], roofs[j])} style={{ opacity: 0.35 }} />)}</g>
          {faces.map((f) => <polygon key={f.k} className={f.cls + (f.cls.startsWith('sg_wall') && done ? ' sg_itlit' : '')} points={f.pts} />)}
          {laneEnds.map(([a, b], i) => i < lanes ? (
            <g key={'l' + i} className={'sg_inlane' + (lane && i === lanes - 1 ? ' is-new' : '')}>
              <path d={cam.line([a, b])} pathLength={100} />
              {lane && i === lanes - 1 ? (() => { const m = cam.P([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2.4]); return <text className="sg_tag is-new" x={m[0]} y={m[1] - 6} textAnchor="middle">{LANES[i].k}</text> })() : null}
            </g>
          ) : null)}
          {done ? <g className="sg_abown">{near.map((j, k) => <path key={'u' + k} d={arc(us, roofs[j], 0.3)} pathLength={100} />)}{near.map((j, k) => <path key={'q' + k} className="sg_abpulse" d={arc(us, roofs[j], 0.3)} pathLength={100} style={{ animationDelay: `${-k * 0.8}s` }} />)}</g> : null}
          {step >= 1 && !done ? (() => { const [x, y] = cam.P([12, 11, 7]); return <text className="sg_tag is-new" x={x} y={y} textAnchor="middle">Your practice</text> })() : null}
        </svg>
        <div className="sg_grad" />
        {hero ? <Foot hero={hero} /> : null}
      </div></div>
      <div className="sg_flfg"><div className="wrap">
        <div className="sg_flcopy">
          <p className="eyebrow">{hero ? hero.name : 'Working with Integrations'}</p>
          {hero ? <h1 className="display h2 sg_h sg_h1">One channel. Every next step.</h1> : <h2 className="display h2 sg_h">One channel. Every next step.</h2>}
          <p className="sg_lede">After you close, Integrations runs your onboarding in a shared Slack channel. The plan, the to-dos and every Alpha team you need, in one place, until you’re fully part of the network.</p>
          {hero ? <HeroCta name={hero.name} /> : null}
          {done ? (
            <div className="sg_fdnote sg_step is-on" key="done">
              <span className="mono sg_n">Integrated</span>
              <b>That’s the plan, finished.</b>
              <p>You’re fully integrated. Ops has the day to day from here.</p>
            </div>
          ) : lane ? (
            <div className="sg_fdnote sg_step is-on" key={lane.t}>
              <span className="mono sg_n">{String(lanes).padStart(2, '0')} / {String(LANES.length).padStart(2, '0')} · {lane.k}</span>
              <b>{lane.t}.</b>
              <p>{lane.d}</p>
            </div>
          ) : (
            <div className="sg_fdnote sg_step is-on" key="close">
              <span className="mono sg_n">Close day</span>
              <b>Welcome to Alpha.</b>
              <p>Your channel opens with the full plan pinned. Here’s how the first weeks go.</p>
            </div>
          )}
          <p className="mono sg_icnote">Example plan. Workstreams are illustrative.</p>
        </div>
      </div></div>
    </section>
  )
}
