'use client'
import { useEffect, useRef, useState } from 'react'

export type ReelSrc = { av1?: string; h264: string; poster: string; label?: string; pos?: string }

/**
 * Home "Network reel": muted autoplay loop, desktop (16:9) or mobile (9:16) cut chosen by screen width.
 * Plays only while on screen; "Sound on" pauses the persistent podcast player. Reduced motion: poster until tapped.
 */
export function HomeReel({ desktop, mobile }: { desktop?: ReelSrc | null; mobile?: ReelSrc | null }) {
  const vid = useRef<HTMLVideoElement | null>(null)
  const [src, setSrc] = useState<ReelSrc | null>(null)
  const [muted, setMuted] = useState(true)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)')
    const pick = () => setSrc((mq.matches ? mobile : desktop) || desktop || mobile || null)
    pick()
    mq.addEventListener('change', pick)
    return () => mq.removeEventListener('change', pick)
  }, [desktop, mobile])

  useEffect(() => {
    const v = vid.current
    if (!v || !src) return
    v.load()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.25 })
    io.observe(v)
    return () => io.disconnect()
  }, [src])

  const sound = () => {
    const v = vid.current
    if (!v) return
    const m = !muted
    v.muted = m
    setMuted(m)
    // sound on starts the film over from the top; sound off keeps it playing where it is, muted
    if (!m) { v.currentTime = 0; window.dispatchEvent(new CustomEvent('alpha:pause')); v.play().catch(() => {}) }
  }

  if (!desktop && !mobile) return null
  return (
    <section className={'reel reel_v' + (on ? ' is-on' : '')} aria-label={src?.label || 'Alpha 2025 in numbers'}>
      {src && (
        <video ref={vid} className="reel_video" style={src.pos ? { objectPosition: src.pos } : undefined} poster={src.poster} muted={muted} loop playsInline preload="metadata" onPlaying={() => setOn(true)} aria-hidden={muted}>
          {src.av1 && <source src={src.av1} type='video/mp4; codecs="av01.0.08M.08"' />}
          <source src={src.h264} type="video/mp4" />
        </video>
      )}
      <button className="reel_cue" onClick={sound}>
        <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true"><path d="M1 4.8h2.8L7.6 1.6v10.8L3.8 9.2H1z" fill="currentColor" />{muted
          ? <path d="M10.6 4.8l4.4 4.4M15 4.8l-4.4 4.4" stroke="currentColor" fill="none" strokeWidth="1.3" />
          : <path d="M10.2 4.7a3.3 3.3 0 010 4.6M12.4 2.7a6.1 6.1 0 010 8.6" stroke="currentColor" fill="none" strokeWidth="1.3" />}</svg>
        <span>{muted ? 'Sound on' : 'Sound off'}</span>
      </button>
    </section>
  )
}
