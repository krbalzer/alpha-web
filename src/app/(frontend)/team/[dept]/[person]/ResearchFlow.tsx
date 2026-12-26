'use client'
/**
 * "From his research to your providers" (Sebastian Cotofana, Dec 2026): the building's exploded-floor look, but the
 * stack is his published research. A line rises from him through Training and Clinical standards and lights every
 * practice on the roof. It takes the building's place on his profile. Tied to scroll the same way: it arrives stacked
 * and turned away, the floors part as it swings round, then the line runs. Plain SVG, no library; captions are real text.
 */
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import type { ProfileExtra } from '@/lib/content/profile-extras'

const NS = 'http://www.w3.org/2000/svg', W = 760, D = 300, R = 40, EDGE = '#E8E4DA'
const RX = (60 * Math.PI) / 180, cx = Math.cos(RX), sx = Math.sin(RX)
const START = -66, REST = -32 // degrees: turned away and stacked when it enters, then it swings round as the floors part
const TURN: Record<string, number> = { training: -12, standards: 12, research: -5, providers: 5 } // and leans toward the step you pick
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const faint = (o: number) => `rgba(232,228,218,${o})`
type Lv = 'top' | 'mid' | 'roof' | number // a floor, or a sheet number in the stack of papers
type Pt = [x: number, y: number, floor: Lv, up?: number]
type Attrs = Record<string, string | number>

function buildScene(svg: SVGSVGElement, face: string, partners: number) {
  let cz = 1, sz = 0, ex = 0
  const zOf = (f: Lv) => { const sheet = 3 + 4 * ex, top = 11 * sheet; return f === 'top' ? top : f === 'mid' ? top + 12 + 161 * ex : f === 'roof' ? top + 24 + 329 * ex : f * sheet }
  const project = ([x, y, f, up = 0]: Pt): [number, number] => { const a = x - W / 2, b = y - D / 2; return [a * cz - b * sz, (a * sz + b * cz) * cx - (zOf(f) + up - zOf('roof') / 2) * sx] }
  const redraw: (() => void)[] = []
  const el = <K extends keyof SVGElementTagNameMap>(t: K, a: Attrs, p: SVGElement = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, String(a[k])); p.appendChild(e); return e }
  const shape = (t: 'polygon' | 'polyline', q: Pt[], a: Attrs, p?: SVGElement) => { const e = el(t, a, p); redraw.push(() => e.setAttribute('points', q.map((v) => project(v).map((n) => n.toFixed(1)).join()).join(' '))); return e }
  const plane = (x0: number, x1: number, f: Lv, a: Attrs, p?: SVGElement, dx = 0, dy = 0) => shape('polygon', [[x0 + dx, dy, f], [x1 + dx, dy, f], [x1 + dx, D + dy, f], [x0 + dx, D + dy, f]], a, p)
  const text = (t: string, x: number, y: number, f: Lv, p: SVGElement) => { const e = el('text', {}, p); e.textContent = t; redraw.push(() => { const o = project([x, y, f]); e.setAttribute('transform', `matrix(${cz},${sz * cx},${-sz},${cz * cx},${o[0]},${o[1]})`) }) }
  const line = (q: Pt[]) => shape('polyline', q, { class: 'rf_ln', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 })
  const me = [380, 150], at = { t: [182, 150], s: [578, 150] } as const
  // his papers
  const base = el('g', { class: 'rf_pl' })
  for (let i = 0; i < 12; i++) { const top = i === 11; plane(0, W, i, { fill: top ? '#1D1B19' : '#131211', stroke: top ? EDGE : faint(0.42), 'stroke-width': top ? 1.2 : 0.9 }, base, top ? 0 : Math.sin(i * 2.7) * 9, top ? 0 : Math.cos(i * 3.9) * 8) }
  for (let c = 0; c < 4; c++) for (let i = 0; i < 9; i++) { const x = 34 + c * 180, y = 36 + i * 22, w = [150, 140, 150, 96, 150, 144, 150, 132, 70][(i + c * 2) % 9]; shape('polyline', [[x, y, 'top'], [x + w, y, 'top']], { stroke: faint(0.2), 'stroke-width': 3 }, base) }
  text('His research', 22, D - 20, 'top', base)
  const rise = { t: line([[me[0], me[1], 'top'], [at.t[0], me[1], 'top'], [at.t[0], at.t[1], 'mid']]), s: line([[me[0], me[1], 'top'], [at.s[0], me[1], 'top'], [at.s[0], at.s[1], 'mid']]) }
  const mid = (k: 't' | 's', name: string, a: number, b: number) => {
    const g = el('g', { class: 'rf_pl' }); plane(a, b, 'mid', { fill: 'rgba(38,37,34,.86)', stroke: EDGE, 'stroke-width': 1.2 }, g); text(name, a + 20, D - 20, 'mid', g)
    const dot = el('circle', { r: 6, fill: '#fff' }, g); redraw.push(() => { const o = project([at[k][0], at[k][1], 'mid']); dot.setAttribute('cx', String(o[0])); dot.setAttribute('cy', String(o[1])) }); return g
  }
  const mids = { t: mid('t', 'Training', 0, 364), s: mid('s', 'Clinical standards', 396, W) }
  // him, on top of the stack
  const him = el('g', {}), cy = -18 - R
  el('line', { x1: 0, y1: 0, x2: 0, y2: -18, stroke: '#fff', 'stroke-width': 2 }, him)
  el('circle', { cx: 0, cy, r: R }, el('clipPath', { id: 'rf_face' }, him))
  if (face) el('image', { href: face, x: -R, y: cy - R, width: 2 * R, height: 2 * R, 'clip-path': 'url(#rf_face)', preserveAspectRatio: 'xMidYMin slice' }, him)
  el('circle', { cx: 0, cy, r: R, fill: 'none', stroke: '#fff', 'stroke-width': 2.5 }, him)
  redraw.push(() => { const o = project([me[0], me[1], 'top']), k = clamp((ex - 0.35) / 0.5); him.setAttribute('transform', `translate(${o[0]},${o[1]}) scale(${0.3 + 0.7 * k})`); him.style.opacity = String(k) })
  const up = { t: line([[at.t[0], at.t[1], 'mid'], [at.t[0], at.t[1], 'roof']]), s: line([[at.s[0], at.s[1], 'mid'], [at.s[0], at.s[1], 'roof']]) }
  // the roof: one building per practice, seeded so it looks the same every time
  const roof = el('g', { class: 'rf_pl' })
  plane(0, W, 'roof', { fill: 'rgba(24,23,21,.9)', stroke: EDGE, 'stroke-width': 1.2 }, roof); text('Providers at every partner', 22, D - 14, 'roof', roof)
  const N = Math.max(1, partners), rows = 3, cols = Math.ceil(N / rows), cw = (W - 40) / cols, cd = (D - 60) / rows
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const B = Array.from({ length: N }, (_, i) => { const c = i % cols, r = (i / cols) | 0, w = cw * (0.5 + rnd() * 0.22), d = cd * (0.5 + rnd() * 0.2), hh = 20 + rnd() * 40; return { c, r, w, d, hh, x: 20 + c * cw + (cw - w) / 2, y: 14 + r * cd + (cd - d) / 2 } })
  const fan = (o: readonly [number, number]) => B.map((b) => { const lane = 14 + b.r * cd + cd - 3; return line([[o[0], o[1], 'roof'], [o[0], lane, 'roof'], [b.x + b.w / 2, lane, 'roof'], [b.x + b.w / 2, b.y + b.d, 'roof']]) })
  const fans = { t: fan(at.t), s: fan(at.s) }
  const boxes = [...B].sort((a, b) => a.r - b.r || b.c - a.c).map(({ x, y, w, d, hh }) => {
    const q = el('g', { class: 'rf_box' }), a = (k: string) => ({ class: k, stroke: EDGE, 'stroke-width': 1, 'stroke-linejoin': 'round' })
    shape('polygon', [[x, y, 'roof'], [x, y + d, 'roof'], [x, y + d, 'roof', hh], [x, y, 'roof', hh]], a('w1'), q)
    shape('polygon', [[x, y + d, 'roof'], [x + w, y + d, 'roof'], [x + w, y + d, 'roof', hh], [x, y + d, 'roof', hh]], a('w2'), q)
    shape('polygon', [[x, y, 'roof', hh], [x + w, y, 'roof', hh], [x + w, y + d, 'roof', hh], [x, y + d, 'roof', hh]], a('w3'), q)
    return q
  })
  /** open: 0 stacked to 1 floors apart. deg: which way it faces. run: 0 to 1, the line from him to the last practice. */
  const draw = (open: number, deg: number, run: number, mode: string) => {
    const r = (deg * Math.PI) / 180; cz = Math.cos(r); sz = Math.sin(r); ex = open
    redraw.forEach((f) => f())
    const all = mode === '' || mode === 'providers', go = mode === 'research' ? 0 : run
    base.style.opacity = mode === 'training' || mode === 'standards' ? '.55' : '1'; roof.style.opacity = mode === 'research' ? '.4' : '1'
    for (const [k, name] of [['t', 'training'], ['s', 'standards']] as const) {
      const on = all || mode === name, set = (e: SVGElement, v: number) => { e.setAttribute('stroke-dashoffset', String(1 - v)); e.style.opacity = v > 0.002 ? '1' : '0' }
      mids[k].style.opacity = on ? '1' : '.28'
      set(rise[k], on ? clamp(go / 0.38) : 0); set(up[k], on ? clamp((go - 0.38) / 0.17) : 0); fans[k].forEach((e) => set(e, on ? clamp((go - 0.55) / 0.27) : 0))
    }
    const lit = clamp((go - 0.78) / 0.2) * N
    boxes.forEach((q, i) => q.classList.toggle('is-lit', i < lit))
  }
  // frame it for the open, resting view, with room for the lean either way
  draw(1, REST, 0, ''); const bb = svg.getBBox(); svg.setAttribute('viewBox', `${bb.x - 22} ${bb.y - 26} ${bb.width + 44} ${bb.height + 52}`)
  return draw
}

export function ResearchFlow({ flow, face, partners }: { flow: NonNullable<ProfileExtra['flow']>; face: string; partners: number }) {
  const svg = useRef<SVGSVGElement>(null), api = useRef<((mode: string) => void) | null>(null)
  const [mode, setMode] = useState('')
  useEffect(() => {
    const el = svg.current
    if (!el) return
    const draw = buildScene(el, face, partners), still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let cur = '', turn = 0, swap = 1, raf = 0, tw = 0
    // scroll drives it, like the building: 0 as its top enters the screen, 1 once its middle reaches the middle
    const paint = () => { const r = el.getBoundingClientRect(), vh = window.innerHeight, p = still ? 1 : clamp((vh - r.top) / (vh * 0.5 + r.height * 0.5)); draw(ease(clamp(p / 0.6)), START + (REST - START) * ease(p) + turn, clamp((p - 0.5) / 0.5) * swap, cur) }
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint) }
    // picking a step turns the stack toward it while the line runs again
    api.current = (m) => {
      if (m === cur) return
      const from = turn, to = TURN[m] || 0, t0 = performance.now(); cur = m; cancelAnimationFrame(tw)
      if (still) { turn = to; paint(); return }
      const tick = (now: number) => { const t = now - t0; turn = from + (to - from) * ease(clamp(t / 1100)); swap = clamp((t - 250) / 2000); paint(); if (t < 2300) tw = requestAnimationFrame(tick) }
      tw = requestAnimationFrame(tick)
    }
    paint()
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(tw); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); el.replaceChildren(); api.current = null }
  }, [face, partners])
  useEffect(() => { api.current?.(mode) }, [mode])
  const step = flow.steps.find((s) => s.key === mode)
  return (
    <section className="rf_sec dark">
      <div className="wrap rf_grid">
        <div>
          <p className="eyebrow">{flow.eyebrow}</p>
          <h2 className="display h2">{flow.title}</h2>
          <div className="rf_steps">{flow.steps.map((s) => <button key={s.key} aria-pressed={s.key === mode} onClick={() => setMode(s.key === mode ? '' : s.key)}><b>{s.name}</b><span>{s.text}</span></button>)}</div>
          <p className="rf_go mono">{!step ? 'Pick a step to follow it' : /^https?:/.test(step.link.href) ? <a className="ulink" href={step.link.href} target="_blank" rel="noopener">{step.link.label} ↗</a> : step.link.href[0] === '#' ? <a className="ulink" href={step.link.href}>{step.link.label} ↑</a> : <Link className="ulink" href={step.link.href}>{step.link.label} →</Link>}</p>
        </div>
        <svg ref={svg} className="rf_svg" role="img" aria-label={flow.alt} />
      </div>
    </section>
  )
}
