'use client'
import React, { useEffect, useRef, useState } from 'react'
import './signature.css'

/**
 * Signature module: one visual per department showing what working with that team is like.
 * Sits right after the timeline. Marketing's is the rebrand grid further down; Operations is below.
 */
export function Signature({ slug }: { slug: string }) {
  if (slug === 'operations') return <OpsNetwork />
  return null
}

/* ---------- Operations: one request moving through the network ----------
 * A pitched 3D view of one L-shaped practice, styled like the site map, turning slowly.
 * Plain SVG with our own projection (no WebGL, no libraries); it only animates while on screen. */

type V3 = [number, number, number]
const C: V3 = [12, 11, 0] // centre of the practice footprint
const TILT = 1.0 // radians from straight down
const VIEW = { desk: { ox: 820, oy: 380, s: 14 }, phone: { ox: 600, oy: 270, s: 6.6 } } // centre and px per unit, in a 1200 x 700 full-bleed frame
const ROOMS: Record<string, { t: string; x: number; y: number; w: number; h: number }> = {
  desk: { t: 'Front desk', x: 0, y: 0, w: 10, h: 10 }, tx1: { t: 'Treatment', x: 10, y: 0, w: 7, h: 10 }, tx2: { t: 'Treatment', x: 17, y: 0, w: 7, h: 10 },
  brk: { t: 'Break room', x: 0, y: 10, w: 10, h: 6 }, back: { t: 'Back office', x: 0, y: 16, w: 10, h: 6 },
}
const L_SHAPE: [number, number][] = [[0, 0], [24, 0], [24, 10], [10, 10], [10, 22], [0, 22]]
const INNER: [number, number, number, number][] = [[10, 0, 10, 10], [17, 0, 17, 10], [0, 10, 10, 10], [0, 16, 10, 16]]
const NEIGHBORS: [number, number, number, number, number][] = [[29, -4, 8, 8, 5], [-17, 1, 8, 12, 4], [28, 14, 9, 9, 6], [1, 30, 12, 6, 4], [-16, 22, 9, 8, 5], [15, 30, 8, 7, 7], [12, -14, 10, 6, 4],
  [40, -16, 10, 8, 4], [44, 4, 7, 12, 5], [-32, -12, 9, 9, 3], [-30, 12, 7, 8, 6], [-2, -20, 9, 5, 3], [30, 34, 10, 8, 4], [-14, 38, 11, 7, 5], [46, 24, 8, 9, 3], [-34, 30, 9, 9, 4], [26, -24, 8, 6, 5]]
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

function OpsNetwork() {
  const [on, setOn] = useState(0)
  const [ang, setAng] = useState(-0.7)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  const stage = useRef<HTMLDivElement | null>(null)
  const [vw, setVw] = useState(VIEW.desk)
  useEffect(() => { const m = window.matchMedia('(max-width: 860px)'); const f = () => setVw(m.matches ? VIEW.phone : VIEW.desk); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setOn(Number((e.target as HTMLElement).dataset.i)) })
    }, { rootMargin: window.matchMedia('(max-width: 860px)').matches ? '-72% 0px -18% 0px' : '-45% 0px -45% 0px' }) // on phones the drawing is pinned on top
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  // slow turn, only while the drawing is on screen
  useEffect(() => {
    if (!stage.current || typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0, last = 0, vis = false
    const tick = (now: number) => {
      if (!vis) { raf = 0; last = 0; return }
      const dt = last ? Math.min(now - last, 50) : 16
      last = now
      setAng((a) => a + dt * 0.00011)
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(tick) })
    io.observe(stage.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [])

  const cos = Math.cos(ang), sin = Math.sin(ang), ct = Math.cos(TILT), st = Math.sin(TILT)
  const rot = (p: V3) => { const x = p[0] - C[0], y = p[1] - C[1]; return [x * cos - y * sin, x * sin + y * cos, p[2]] as V3 }
  const P = (p: V3) => { const [x, y, z] = rot(p); return [vw.ox + x * vw.s, vw.oy + (y * ct - z * st) * vw.s] as [number, number] }
  const pts = (ps: V3[]) => ps.map((p) => P(p).map((n) => n.toFixed(1)).join(',')).join(' ')
  const depth = (ps: V3[]) => ps.reduce((a, p) => a + rot(p)[1], 0) / ps.length

  // every vertical face (walls, neighbour blocks) and roof, painted far to near
  type Face = { d: number; pts: string; cls: string }
  const faces: Face[] = []
  const wall = (x1: number, y1: number, x2: number, y2: number, h: number, cls: string) => {
    const q: V3[] = [[x1, y1, 0], [x2, y2, 0], [x2, y2, h], [x1, y1, h]]
    faces.push({ d: depth(q), pts: pts(q), cls })
  }
  L_SHAPE.forEach((a, i) => { const b = L_SHAPE[(i + 1) % L_SHAPE.length]; wall(a[0], a[1], b[0], b[1], 4.2, 'sg_wall') })
  INNER.forEach(([x1, y1, x2, y2]) => wall(x1, y1, x2, y2, 3, 'sg_wall in'))
  NEIGHBORS.forEach(([x, y, w, h, z]) => {
    const c: [number, number][] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
    c.forEach((a, i) => { const b = c[(i + 1) % 4]; wall(a[0], a[1], b[0], b[1], z, 'sg_blk') })
    const top: V3[] = c.map(([px, py]) => [px, py, z])
    faces.push({ d: depth(top) + 0.01, pts: pts(top), cls: 'sg_blk top' })
  })
  faces.sort((a, b) => a.d - b.d)

  const s = STEPS[on]
  const r = ROOMS[s.room], rc: V3 = [r.x + r.w / 2, r.y + r.h / 2, 0]
  const up: V3 = [rc[0], rc[1], 5]
  const line = (ps: V3[]) => ps.map((p, i) => (i ? 'L' : 'M') + P(p).map((n) => n.toFixed(1)).join(' ')).join(' ')
  const route = (k: string) => [rc, up, FIELD, TEAMS[k]].map((p, i) => (i ? 'L' : 'M') + P(p).map((n) => n.toFixed(1)).join(' ')).join(' ')
  const [fx, fy] = P(FIELD)
  const [px, py] = P(rc)

  return (
    <section className="sg sg_ops">
      <div className="sg_bgw"><div className="sg_bg" ref={stage} aria-hidden="true">
        <svg className="sg_svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label={s.t + ' ' + s.r}>
            <defs>
              <radialGradient id="sg_fade" gradientUnits="userSpaceOnUse" cx={vw.ox} cy={vw.oy} r={vw.s * 46}><stop offset="40%" stopColor="#151513" stopOpacity="0" /><stop offset="100%" stopColor="#151513" stopOpacity="1" /></radialGradient>
            </defs>
            {/* ground: roads and the practice floor */}
            <polygon className="sg_road" points={pts([[-90, -5, 0], [110, -5, 0], [110, -2, 0], [-90, -2, 0]])} />
            <polygon className="sg_road" points={pts([[-6, -90, 0], [-3, -90, 0], [-3, 110, 0], [-6, 110, 0]])} />
            <polygon className="sg_road" points={pts([[-90, 26, 0], [110, 26, 0], [110, 28, 0], [-90, 28, 0]])} />
            <polygon className="sg_floor" points={pts(L_SHAPE.map(([x, y]) => [x, y, 0] as V3))} />
            {Object.entries(ROOMS).map(([k, x]) => (
              <polygon key={k} className={'sg_rm' + (k === s.room ? ' is-on' : '')} points={pts([[x.x, x.y, 0], [x.x + x.w, x.y, 0], [x.x + x.w, x.y + x.h, 0], [x.x, x.y + x.h, 0]])} />
            ))}
            {faces.map((f, i) => <polygon key={i} className={f.cls} points={f.pts} />)}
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
        <p className="mono sg_now"><span>{String(on + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}</span><span>{s.t}</span></p>
      </div></div>
      <div className="wrap sg_fg">
        <div className="sg_copy">
          <p className="eyebrow">Working with Operations</p>
          <h2 className="display h2 sg_h">The nervous system of your practice.</h2>
          <p className="sg_lede">Ops connects your practice to everything Alpha has. When something comes up, it reaches the right team. When the numbers move, we bring it to you first.</p>
          <div className="sg_steps">
            {STEPS.map((x, i) => (
              <div key={i} data-i={i} ref={(el) => { refs.current[i] = el }} className={'sg_step' + (i === on ? ' is-on' : '')}>
                <span className="mono sg_n">{String(i + 1).padStart(2, '0')}</span>
                <b>{x.t}</b>
                <p>{x.r}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
