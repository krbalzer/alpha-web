'use client'
import React, { useEffect, useRef, useState } from 'react'
import { L_SHAPE, camera, solids, useTurn, useView, type Face, type V3 } from '../team/[dept]/building'
import '../team/[dept]/signature.css'
import './network.css'

/* ---------- About: the wide shot ----------
 * Every department page zooms into one floor of one practice. This pulls back:
 * your practice, then the network rising around it, then the shared back office under all of it
 * (one floor per department), then a line from every practice up into one ring: owners of the whole.
 * Copy is the About page's own three pillars and each department's line, verbatim. */

export type NetDept = { slug: string; name: string; line: string; href: string }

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
const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) }

/** Lots around our practice, nearest first: each partner gets its own footprint and height, none alike. */
function lots(n: number) {
  const cells: [number, number][] = []
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (i || j) cells.push([i, j])
  const r = (c: [number, number]) => Math.hypot(c[0] * 1.1, c[1]) + rnd(c[0] * 9 + c[1], 7) * 0.9
  cells.sort((a, b) => r(a) - r(b))
  return cells.slice(0, n).map(([i, j], k) => {
    const w = 8 + Math.round(rnd(k, 1) * 9), d = 7 + Math.round(rnd(k, 2) * 8), h = 2.6 + rnd(k, 3) * 4.6
    const x = 12 + i * 34 - w / 2 + (rnd(k, 4) - 0.5) * 14, y = 11 + j * 30 - d / 2 + (rnd(k, 5) - 0.5) * 12
    const wing = rnd(k, 6) > 0.45 ? { w: 3 + rnd(k, 8) * (w - 4), d: 4 + rnd(k, 9) * 6, h: h * (0.55 + rnd(k, 10) * 0.35), side: rnd(k, 11) > 0.5 } : null // some practices have a second wing, so no two read alike
    return { x, y, w, d, h, k, wing }
  })
}

// p thresholds: lead, network, back office, six floors, owners
const AT = [0, 8, 20, 30, 38, 46, 54, 62, 70, 80]

export function Network({ count, depts, h1, lede }: { count: number; depts: NetDept[]; h1: string; lede: string }) {
  const [sec, p] = useScrollProgress(112, 3)
  const [ang, stage] = useTurn(-0.55, 0.00005)
  const vw0 = useView({ ox: 960, oy: 410, s: 12 }, { ox: 600, oy: 430, s: 7.4 })
  const phone = vw0.s < 10
  const step = AT.filter((b) => p >= b).length - 1
  const nd = depts.length
  const floors = Math.max(0, Math.min(nd, step - 2)) // floors lit
  const dept = step >= 3 && step <= 2 + nd ? depts[step - 3] : null
  const owners = step >= 3 + nd

  // the camera pulls back as the network rises
  const zoom = ease((p - 6) / 16)
  const sFar = phone ? 2.3 : 3.3
  const vw = { ox: vw0.ox + (phone ? 0 : -100) * zoom, oy: vw0.oy + (phone ? 60 : 30) * zoom, s: vw0.s + (sFar - vw0.s) * zoom }
  const cam = camera(ang, 1.08, vw)

  const L = lots(count)
  const rise = (k: number) => ease((p - 9 - k * (10 / Math.max(count, 1))) / 3.5)
  const ext = L.reduce((m, b) => ({ x0: Math.min(m.x0, b.x), y0: Math.min(m.y0, b.y), x1: Math.max(m.x1, b.x + b.w), y1: Math.max(m.y1, b.y + b.d) }), { x0: -2, y0: -2, x1: 26, y1: 24 })
  const pad = 6, X0 = ext.x0 - pad, Y0 = ext.y0 - pad, X1 = ext.x1 + pad, Y1 = ext.y1 + pad
  const slabOn = ease((p - 20) / 6)

  // back office: one floor per department under the whole network
  const H = 4, top = -0.6
  const extra: Face[] = []
  const box = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, cls: string, key: string, dz = 0) => {
    const c: [number, number][] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
    c.forEach((a, j) => {
      const b = c[(j + 1) % 4], q: V3[] = [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]]
      extra.push({ d: cam.depth(q) + dz, pts: cam.pts(q), cls, k: key + j })
    })
    return c
  }
  const fl: Face[] = []
  if (slabOn > 0) for (let i = 0; i < nd; i++) {
    const z1 = top - i * H, z0 = z1 - H + 0.3
    const c: [number, number][] = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]
    c.forEach((a, j) => {
      const b = c[(j + 1) % 4], q: V3[] = [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]]
      fl.push({ d: cam.depth(q), pts: cam.pts(q), cls: 'sg_fd' + (i < floors || owners || step === 2 ? ' is-on' : '') + (dept && i === floors - 1 ? ' is-new' : ''), k: 'fl' + i + j })
    })
  }
  fl.sort((a, b) => a.d - b.d)

  // partner practices rise out of the ground, each its own shape
  L.forEach((b) => {
    const h = b.h * rise(b.k)
    if (h < 0.05) return
    box(b.x, b.y, b.x + b.w, b.y + b.d, 0, h, 'sg_blk sg_abp', 'p' + b.k)
    const t: V3[] = [[b.x, b.y, h], [b.x + b.w, b.y, h], [b.x + b.w, b.y + b.d, h], [b.x, b.y + b.d, h]]
    extra.push({ d: cam.depth(t) + 0.01, pts: cam.pts(t), cls: 'sg_blk top sg_abp', k: 'pt' + b.k })
    if (b.wing) {
      const g = b.wing, wh = g.h * rise(b.k), wx = g.side ? b.x + b.w : b.x - g.w * 0.6, wy = b.y + (b.d - g.d) / 2
      if (wh > 0.05) {
        box(wx, wy, wx + g.w * 0.6, wy + g.d, 0, wh, 'sg_blk sg_abp', 'w' + b.k)
        const u: V3[] = [[wx, wy, wh], [wx + g.w * 0.6, wy, wh], [wx + g.w * 0.6, wy + g.d, wh], [wx, wy + g.d, wh]]
        extra.push({ d: cam.depth(u) + 0.01, pts: cam.pts(u), cls: 'sg_blk top sg_abp', k: 'wt' + b.k })
      }
    }
  })
  const faces = solids(cam, { neighbors: false, extra })

  // one ring above the whole network: every partner an owner
  const RZ = 62, RR = Math.max(X1 - X0, Y1 - Y0) * 0.2, RC: V3 = [(X0 + X1) / 2, (Y0 + Y1) / 2, RZ]
  const ring = Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * Math.PI * 2; return [RC[0] + Math.cos(a) * RR, RC[1] + Math.sin(a) * RR, RZ] as V3 })
  const ownT = ease((p - 80) / 10)
  const roofs: V3[] = [[12, 11, 4.2], ...L.map((b) => [b.x + b.w / 2, b.y + b.d / 2, b.h] as V3)]

  const near = ([[X1, Y1], [X1, Y0], [X0, Y1], [X0, Y0]] as [number, number][]).reduce((m, c) => (cam.P([c[0], c[1], 0])[1] > cam.P([m[0], m[1], 0])[1] ? c : m)) // the lowest corner on screen

  const n = 3 + nd + 1
  const cls = 'sg sg_ab is-hero' + (p < 4 ? ' is-lead' : '')
  return (
    <section className={cls} ref={sec}>
      <div className="sg_bgw"><div className="sg_bg" ref={stage} aria-hidden="true">
        <svg className="sg_svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="sg_abfade" gradientUnits="userSpaceOnUse" cx={vw.ox} cy={vw.oy} r={Math.max(560, vw.s * 70)}><stop offset="55%" stopColor="#151513" stopOpacity="0" /><stop offset="100%" stopColor="#151513" stopOpacity="1" /></radialGradient>
          </defs>
          <g style={{ opacity: slabOn }}>
            {fl.map((f) => <polygon key={f.k} className={f.cls} points={f.pts} />)}
            {depts.map((x, i) => (i < floors || owners) ? (
              <polygon key={'r' + x.slug} pathLength={100} className={'sg_run' + (owners ? ' is-all' : '')} style={{ animationDelay: `${-i * 0.6}s` }}
                points={cam.pts([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]].map(([a, b]) => [a, b, top - i * H - H / 2] as V3))} />
            ) : null)}
          </g>
          <polygon className="sg_grade" points={cam.pts([[X0, Y0, 0], [X1, Y0, 0], [X1, Y1, 0], [X0, Y1, 0]])} style={{ opacity: slabOn }} />
          <polygon className="sg_floor sg_abus" points={cam.pts(L_SHAPE.map(([x, y]) => [x, y, 0] as V3))} />
          {faces.map((f) => <polygon key={f.k} className={f.cls + (f.cls.startsWith('sg_wall') ? ' sg_abus' : '')} points={f.pts} />)}
          {dept ? roofs.map((r, i) => {
            const a = cam.P([r[0], r[1], 0]), b = cam.P([r[0], r[1], top - (floors - 1) * H - H / 2])
            return <line key={step + '-' + i} className="sg_abtie" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} style={{ animationDelay: `${i * 25}ms` }} />
          }) : null}
          {owners ? (
            <g className="sg_abown" style={{ opacity: ownT }}>
              {roofs.map((r, i) => {
                const a = cam.P(r), t = i ? Math.atan2(r[1] - RC[1], r[0] - RC[0]) : -Math.PI / 2, e = cam.P([RC[0] + Math.cos(t) * RR, RC[1] + Math.sin(t) * RR, RZ]) // straight out to its own point on the ring, so no line crosses
                return <line key={i} x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} pathLength={100} style={{ strokeDashoffset: 100 - ownT * 100 }} />
              })}
              <polygon className="sg_abring" points={cam.pts(ring)} />
            </g>
          ) : null}
          {(!phone && slabOn > 0.5) ? depts.map((x, i) => {
            if (!(i < floors || owners)) return null
            const [lx, ly] = cam.P([near[0], near[1], top - i * H - H / 2])
            return <text key={x.slug} className={'sg_fdl' + ((dept && i === floors - 1) || owners ? ' is-new' : '')} x={lx + 16} y={ly + 4} textAnchor="start">{x.name}</text>
          }) : null}
          <rect x="0" y="0" width="1200" height="700" fill="url(#sg_abfade)" />
        </svg>
        <div className="sg_grad" />
        <p className="mono sg_now"><span>{String(Math.min(step, n - 1) + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span><span>{owners ? 'Owners of the whole' : dept ? dept.name : step >= 2 ? 'One back office' : step >= 1 ? 'The network' : 'Your practice'}</span></p>
      </div></div>
      <div className="sg_flfg"><div className="wrap">
        <div className="sg_flcopy">
          <p className="eyebrow">About Alpha</p>
          <h1 className="display h2 sg_h sg_h1">{h1}</h1>
          <p className="sg_lede">{lede}</p>
          {owners ? (
            <div className="sg_fdnote sg_step is-on" key="own">
              <span className="mono sg_n">03 · The upside</span>
              <b>Own a piece of all of it.</b>
              <p>Partners take cash up front and become owners in Alpha. Your single stock becomes a stake in the whole fund.</p>
              <ul className="sg_ablinks">{depts.map((x) => <li key={x.slug}><a className="mono" href={x.href}>{x.name}</a></li>)}</ul>
            </div>
          ) : dept ? (
            <div className="sg_fdnote sg_step is-on" key={dept.slug}>
              <span className="mono sg_n">02 · {dept.name}</span>
              <b>{dept.line}</b>
              <p><a className="mono sg_abmore" href={dept.href}>Meet {dept.name} →</a></p>
            </div>
          ) : step >= 2 ? (
            <div className="sg_fdnote sg_step is-on" key="office">
              <span className="mono sg_n">02 · The muscle</span>
              <b>Share the back office.</b>
              <p>Operations, finance, HR, IT, marketing and integrations, run by people who only do aesthetics. Volume pricing across the network.</p>
            </div>
          ) : (
            <div className="sg_fdnote sg_step is-on" key="brand">
              <span className="mono sg_n">01 · The model</span>
              <b>Keep your brand.</b>
              <p>Every partner keeps its name, its team and its clinical judgment. Alpha unites independent practices into one entity, not one look.</p>
            </div>
          )}
        </div>
      </div></div>
    </section>
  )
}
