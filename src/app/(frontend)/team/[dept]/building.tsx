'use client'
import { useEffect, useRef, useState } from 'react'

/**
 * The practice every department page looks at: one L-shaped clinic in the site's dark map style.
 * Ops sees its nervous system, Finance lights it up, HR is the foundation under it.
 * Plain SVG with our own projection; no WebGL, no libraries.
 */

export type V3 = [number, number, number]
export type View = { ox: number; oy: number; s: number }
export const C: V3 = [12, 11, 0] // centre of the practice footprint
export const ROOMS: Record<string, { t: string; x: number; y: number; w: number; h: number }> = {
  desk: { t: 'Front desk', x: 0, y: 0, w: 10, h: 10 }, tx1: { t: 'Treatment', x: 10, y: 0, w: 7, h: 10 }, tx2: { t: 'Treatment', x: 17, y: 0, w: 7, h: 10 },
  brk: { t: 'Break room', x: 0, y: 10, w: 10, h: 6 }, back: { t: 'Back office', x: 0, y: 16, w: 10, h: 6 },
}
export const L_SHAPE: [number, number][] = [[0, 0], [24, 0], [24, 10], [10, 10], [10, 22], [0, 22]]
export const INNER: [number, number, number, number][] = [[10, 0, 10, 10], [17, 0, 17, 10], [0, 10, 10, 10], [0, 16, 10, 16]]
export const NEIGHBORS: [number, number, number, number, number][] = [[29, -4, 8, 8, 5], [-17, 1, 8, 12, 4], [28, 14, 9, 9, 6], [1, 30, 12, 6, 4], [-16, 22, 9, 8, 5], [15, 30, 8, 7, 7], [12, -14, 10, 6, 4],
  [40, -16, 10, 8, 4], [44, 4, 7, 12, 5], [-32, -12, 9, 9, 3], [-30, 12, 7, 8, 6], [-2, -20, 9, 5, 3], [30, 34, 10, 8, 4], [-14, 38, 11, 7, 5], [46, 24, 8, 9, 3], [-34, 30, 9, 9, 4], [26, -24, 8, 6, 5]]
export const ROADS: V3[][] = [
  [[-90, -5, 0], [110, -5, 0], [110, -2, 0], [-90, -2, 0]],
  [[-6, -90, 0], [-3, -90, 0], [-3, 110, 0], [-6, 110, 0]],
  [[-90, 26, 0], [110, 26, 0], [110, 28, 0], [-90, 28, 0]],
]
export const roomQuad = (k: string, z = 0): V3[] => { const r = ROOMS[k]; return [[r.x, r.y, z], [r.x + r.w, r.y, z], [r.x + r.w, r.y + r.h, z], [r.x, r.y + r.h, z]] }
export const roomMid = (k: string, z = 0): V3 => { const r = ROOMS[k]; return [r.x + r.w / 2, r.y + r.h / 2, z] }

/** Camera: turn angle, tilt from straight down, and where the centre lands in the frame. */
export function camera(ang: number, tilt: number, vw: View) {
  const cos = Math.cos(ang), sin = Math.sin(ang), ct = Math.cos(tilt), st = Math.sin(tilt)
  const rot = (p: V3) => { const x = p[0] - C[0], y = p[1] - C[1]; return [x * cos - y * sin, x * sin + y * cos, p[2]] as V3 }
  const P = (p: V3) => { const [x, y, z] = rot(p); return [vw.ox + x * vw.s, vw.oy + (y * ct - z * st) * vw.s] as [number, number] }
  const pts = (ps: V3[]) => ps.map((p) => P(p).map((n) => n.toFixed(1)).join(',')).join(' ')
  const depth = (ps: V3[]) => ps.reduce((a, p) => a + rot(p)[1], 0) / ps.length
  const line = (ps: V3[]) => ps.map((p, i) => (i ? 'L' : 'M') + P(p).map((n) => n.toFixed(1)).join(' ')).join(' ')
  return { rot, P, pts, depth, line }
}
export type Cam = ReturnType<typeof camera>

/** `k` is a stable key: faces are re-sorted every frame as the practice turns, so React must not match them by position. */
export type Face = { d: number; pts: string; cls: string; k?: string }
/** Walls, neighbour blocks and roofs, painted far to near. `extra` lets a page add its own solids into the same sort. */
export function solids(cam: Cam, o: { wall?: number; inner?: number; neighbors?: boolean; extra?: Face[] } = {}) {
  const faces: Face[] = [...(o.extra || [])]
  const wall = (x1: number, y1: number, x2: number, y2: number, h: number, cls: string, z0 = 0) => {
    const q: V3[] = [[x1, y1, z0], [x2, y2, z0], [x2, y2, z0 + h], [x1, y1, z0 + h]]
    faces.push({ d: cam.depth(q), pts: cam.pts(q), cls })
  }
  L_SHAPE.forEach((a, i) => { const b = L_SHAPE[(i + 1) % L_SHAPE.length]; wall(a[0], a[1], b[0], b[1], o.wall ?? 4.2, 'sg_wall') })
  INNER.forEach(([x1, y1, x2, y2]) => wall(x1, y1, x2, y2, o.inner ?? 3, 'sg_wall in'))
  if (o.neighbors !== false) NEIGHBORS.forEach(([x, y, w, h, z]) => {
    const c: [number, number][] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
    c.forEach((a, i) => { const b = c[(i + 1) % 4]; wall(a[0], a[1], b[0], b[1], z, 'sg_blk') })
    const top: V3[] = c.map(([px, py]) => [px, py, z])
    faces.push({ d: cam.depth(top) + 0.01, pts: cam.pts(top), cls: 'sg_blk top' })
  })
  faces.forEach((f, i) => { if (!f.k) f.k = 'f' + i })
  return faces.sort((a, b) => a.d - b.d)
}

/** Desktop and phone framing for a 1200 x 700 full-bleed frame. */
export function useView(desk: View, phone: View) {
  const [vw, setVw] = useState(desk)
  useEffect(() => { const m = window.matchMedia('(max-width: 860px)'); const f = () => setVw(m.matches ? phone : desk); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return vw
}

/** A slow turn, only while the drawing is on screen; still for reduced motion. */
export function useTurn(start: number, speed = 0.00011) {
  const [ang, setAng] = useState(start)
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0, last = 0, vis = false
    const tick = (now: number) => {
      if (!vis) { raf = 0; last = 0; return }
      const dt = last ? Math.min(now - last, 50) : 16
      last = now
      setAng((a) => a + dt * speed)
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(tick) })
    io.observe(ref.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [speed])
  return [ang, ref] as const
}
