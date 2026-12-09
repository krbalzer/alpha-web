'use client'
/**
 * The Alpha building on each SSO profile (Where they fit, Dec 2026): the practices on the roof, every SSO team a
 * floor underneath, the exec team as the foundation. Tied to scroll: as the panel comes up the page the floors separate,
 * then a line rises from this person to the roof. Plain CSS 3D, no library; built once, then only transforms change.
 * Everyone else is small and faded; click a face to open that profile.
 */
import { useEffect, useRef } from 'react'
import './fit-building.css'

export type FitPerson = { slug: string; name: string; img: string; init: string; dept: string; href: string }
export type FitB = { people: FitPerson[]; focus: string; floors: [string, string][]; partners: number }

const W = 760, D = 300, RZ = -34, RX = 60, GAP = 104
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

/** onPick: a click on a face follows that person here instead of opening their profile (About). */
/** still: not tied to scroll (About). The floors sit open, nobody followed until someone is picked; then the line plays out on its own. */
export function FitBuilding({ b, onPick, still }: { b: FitB; onPick?: (slug: string) => void; still?: boolean }) {
  const pick = useRef(onPick); pick.current = onPick
  const cam = useRef<HTMLDivElement>(null), tip = useRef<HTMLSpanElement>(null)
  const api = useRef<{ focus: (slug: string) => void } | null>(null)
  const key = b.people.map((p) => p.slug + p.dept).join() + b.partners

  useEffect(() => {
    const root = cam.current
    if (!root) return
    const world = document.createElement('div'); world.className = 'fb_world'; root.appendChild(world)
    const floors = [['roof', `Partners · ${b.partners} practices`] as [string, string]].concat(b.floors)
    const n = floors.length, at: Record<string, { x: number; y: number; fi: number }> = {}
    const els = floors.map(([d, label], fi) => {
      const el = document.createElement('div'); el.className = 'fb_floor' + (d === 'roof' ? ' is-roof' : '')
      Object.assign(el.style, { width: W + 'px', height: D + 'px', left: -W / 2 + 'px', top: -D / 2 + 'px' })
      const lab = document.createElement('span'); lab.className = 'fb_lab'
      const ps = b.people.filter((p) => p.dept === d)
      lab.textContent = d === 'roof' ? label : `${label} · ${ps.length}`
      el.appendChild(lab)
      if (d === 'roof') {
        // one building per practice, seeded so the skyline is the same on every page
        let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
        const N = Math.max(1, b.partners), cols = Math.ceil(Math.sqrt((N * W) / D)), rows = Math.ceil(N / cols), cw = (W - 60) / cols, cd = (D - 70) / rows
        for (let i = 0; i < N; i++) {
          const c = i % cols, r = (i / cols) | 0, w = cw * (0.5 + rnd() * 0.3), dd = cd * (0.45 + rnd() * 0.3), h = 14 + rnd() * 34
          const x = 30 + c * cw + (cw - w) * rnd(), y = 24 + r * cd + (cd - dd) * rnd()
          const bx = document.createElement('div'); bx.className = 'fb_bx'; bx.style.transform = `translate(${x}px,${y}px)`
          bx.innerHTML = `<i class="t" style="width:${w}px;height:${dd}px;transform:translateZ(${h}px)"></i><i class="s1" style="top:${dd}px;width:${w}px;height:${h}px;transform-origin:0 0;transform:rotateX(90deg)"></i><i class="s1" style="width:${w}px;height:${h}px;transform-origin:0 0;transform:rotateX(90deg)"></i><i class="s2" style="left:${w}px;width:${h}px;height:${dd}px;transform-origin:0 0;transform:rotateY(-90deg)"></i><i class="s2" style="width:${h}px;height:${dd}px;transform-origin:0 0;transform:rotateY(-90deg)"></i>`
          el.appendChild(bx)
        }
      }
      ps.forEach((p, k) => {
        const sp = Math.min(W / (ps.length + 1), 110), x = Math.round(W * 0.44 + (k - (ps.length - 1) / 2) * sp), y = Math.round(D * 0.6 + (k % 2 ? 28 : -28))
        at[p.slug] = { x, y, fi }
        const pin = document.createElement('div'); pin.className = 'fb_pin'; pin.style.left = x + 'px'; pin.style.top = y + 'px'
        const a = document.createElement('a'); a.className = 'fb_bb'; a.href = p.href; a.dataset.slug = p.slug; a.dataset.n = p.name; a.setAttribute('aria-label', p.name)
        if (p.img) { const im = document.createElement('img'); im.src = p.img; im.alt = ''; im.loading = 'lazy'; a.appendChild(im) } else { const sp = document.createElement('span'); sp.textContent = p.init; a.appendChild(sp) }
        pin.appendChild(a); el.appendChild(pin)
      })
      world.appendChild(el)
      return el
    })
    const segs = floors.map(() => { const g = document.createElement('div'); g.className = 'fb_pin'; g.innerHTML = '<i class="fb_riser"></i>'; world.appendChild(g); return g })
    const faces = Array.from(world.querySelectorAll<HTMLAnchorElement>('.fb_bb'))
    const onOver = (e: Event) => { const a = (e.target as HTMLElement).closest<HTMLElement>('.fb_bb'); if (a && tip.current) { tip.current.textContent = a.dataset.n || ''; tip.current.classList.add('on') } }
    const onOut = () => tip.current?.classList.remove('on')
    const onMove = (e: PointerEvent) => { if (!tip.current) return; const r = root.getBoundingClientRect(); tip.current.style.left = e.clientX - r.left + 12 + 'px'; tip.current.style.top = e.clientY - r.top - 30 + 'px' }
    const onClick = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest<HTMLElement>('.fb_bb'); if (a && pick.current) { e.preventDefault(); pick.current(a.dataset.slug || '') } }
    root.addEventListener('click', onClick)
    root.addEventListener('pointerover', onOver); root.addEventListener('pointerout', onOut); root.addEventListener('pointermove', onMove)

    let focus = b.focus, ex = 0, fo = 0, raf = 0
    const draw = () => {
      const f = at[focus] || { x: W / 2, y: D / 2, fi: n - 1 }, gap = 14 + ex * (GAP - 14)
      const sc = Math.min(root.clientWidth / 860, root.clientHeight / (230 + GAP * n * 0.9 + 60), 1)
      const zOf = (i: number) => (n - 1 - i) * gap, zMid = zOf(0) / 2, rz = RZ + fo * 8
      world.style.transform = `scale(${sc}) rotateX(${RX}deg) rotateZ(${rz}deg) translateZ(${-zMid}px)`
      els.forEach((el, i) => { el.style.transform = `translateZ(${zOf(i)}px)`; el.classList.toggle('is-hit', fo > 0.05 && i === f.fi) })
      const room = clamp((gap - 20) / 60), meS = 1 + fo * 0.8
      faces.forEach((a) => {
        const me = a.dataset.slug === focus
        a.classList.toggle('is-me', me && fo > 0.05)
        a.style.transform = `rotateZ(${-rz}deg) rotateX(${-RX}deg) scale(${(me ? meS : 1 - fo * 0.45) * (0.3 + room * 0.7)})`
        a.style.opacity = String((me ? 1 : 1 - fo * 0.72) * room)
        a.style.pointerEvents = room > 0.5 ? 'auto' : 'none'
      })
      const grow = clamp((fo - 0.25) / 0.75)
      segs.forEach((g, j) => {
        const on = j < f.fi, from = f.fi - 1 - j, fill = on ? clamp(grow * f.fi - from) : 0, lift = j === f.fi - 1 ? 44 * meS + 12 : 1
        g.style.transform = `translate3d(${f.x - W / 2}px,${f.y - D / 2}px,${zOf(j + 1) + lift}px)`
        const r = g.firstChild as HTMLElement; r.style.height = Math.max(0, gap - lift - 1) + 'px'; r.style.transform = `rotateX(90deg) scaleY(${fill})`; r.style.opacity = on && fo > 0.05 ? '1' : '0'
      })
      els[0].querySelectorAll('.fb_bx').forEach((t, i, all) => t.classList.toggle('is-lit', grow > 0.98 || (grow > 0.6 && i / all.length < (grow - 0.6) / 0.4)))
    }
    // scroll drives it: 0 as the panel's top enters the screen, 1 once its middle reaches the middle of the screen
    let swap = 0 // 0..1 while the line moves to a new person (profile arrows), after the scroll story has finished
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = root.getBoundingClientRect(), vh = window.innerHeight
        const p = reduce ? 1 : clamp((vh - r.top) / (vh * 0.5 + r.height * 0.5))
        ex = ease(clamp(p / 0.5)); fo = ease(clamp((p - 0.45) / 0.55)) * (swap || 1)
        draw()
      })
    }
    const replay = () => {
      const t0 = performance.now()
      const tick = (now: number) => { swap = Math.max(0.001, ease(clamp((now - t0) / 1100))); onScroll(); if (swap < 1) requestAnimationFrame(tick); else swap = 0 }
      requestAnimationFrame(tick)
    }
    if (still) {
      // About: open floors, no scroll. Picking someone plays their line to the roof; picking nobody lets it go.
      ex = 1
      let tw = 0
      const tween = (to: number) => {
        cancelAnimationFrame(tw)
        if (reduce) { fo = to; draw(); return }
        const from = fo, t0 = performance.now(), ms = to ? 1400 : 500
        const tick = (now: number) => { const k = clamp((now - t0) / ms); fo = from + (to - from) * ease(k); draw(); if (k < 1) tw = requestAnimationFrame(tick) }
        tw = requestAnimationFrame(tick)
      }
      draw()
      const ro = new ResizeObserver(() => draw()); ro.observe(root)
      if (focus) tween(1)
      api.current = { focus: (slug) => { if (slug === focus) return; focus = slug; if (slug) { fo = 0; tween(1) } else tween(0) } }
      return () => { cancelAnimationFrame(tw); ro.disconnect(); root.removeEventListener('click', onClick); root.removeEventListener('pointerover', onOver); root.removeEventListener('pointerout', onOut); root.removeEventListener('pointermove', onMove); world.remove(); api.current = null }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(onScroll); ro.observe(root)
    api.current = { focus: (slug) => { if (slug === focus) return; focus = slug; if (fo > 0.99 && !reduce) replay(); else onScroll() } }
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); ro.disconnect(); root.removeEventListener('click', onClick); root.removeEventListener('pointerover', onOver); root.removeEventListener('pointerout', onOut); root.removeEventListener('pointermove', onMove); world.remove(); api.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => { api.current?.focus(b.focus) }, [b.focus])

  return (
    <div className="fb" ref={cam} role="img" aria-label="The Alpha building: the partner practices on the roof, each SSO team a floor underneath">
      <span className="fb_tip" ref={tip} aria-hidden="true" />
    </div>
  )
}
