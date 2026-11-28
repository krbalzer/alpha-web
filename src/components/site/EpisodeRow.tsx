'use client'
import type { ReactNode } from 'react'
import { useSite, type Ep } from './SiteProvider'
import { QueueBtn } from './QueueBtn'
import './episode-row.css'

export type EpRowData = {
  title: string; href: string; meta: string; len: string
  art?: string; bg?: string; fg?: string; short?: string
  ep?: Ep | null
  people?: { name: string; img?: string; init?: string }[]
}

/**
 * The one way an episode is listed anywhere on the site.
 * Cover (play/pause on hover) · title + one mono meta line (Show · EP 052 · Nov 26, 2026) · guest faces · + Queue · length.
 * The whole title links to the episode page. "compact" is the same row, smaller, without faces.
 */
export function EpisodeRow({ e, size = 'full', onFace, extra }: { e: EpRowData; size?: 'full' | 'compact'; onFace?: (i: number) => void; extra?: ReactNode }) {
  const s = useSite()
  const now = !!e.ep && s.ep?.id === e.ep.id
  const playing = now && s.playing
  const people = size === 'full' ? (e.people || (e.ep?.speakers || []).map((x) => ({ name: x.name, img: x.img, init: x.initials }))).slice(0, 3) : []
  return (
    <div className={`er er-${size}${now ? ' is-now' : ''}`}>
      <button type="button" className="er_art" aria-label={`${playing ? 'Pause' : 'Play'} ${e.title}`} style={{ background: e.bg || '#1D1B1A', color: e.fg || '#fff' }}
        onClick={() => e.ep && s.play(e.ep)} disabled={!e.ep?.audio}>
        {e.art ? <img src={e.art} alt="" loading="lazy" /> : <span className="er_short">{e.short}</span>}
        <i className="er_pi" aria-hidden="true">{playing ? '❚❚' : '▶'}</i>
      </button>
      <a className="er_main" href={e.href}><b>{e.title}</b><span className="mono">{e.meta}</span></a>
      {people.length ? (
        <span className="er_spk">{people.map((p, i) => {
          const face = <>{p.img ? <img src={p.img} alt="" loading="lazy" /> : (p.init || p.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join(''))}</>
          return onFace
            ? <button key={i} type="button" className="er_face" title={p.name} onClick={() => onFace(i)}>{face}</button>
            : <span key={i} className="er_face" title={p.name}>{face}</span>
        })}</span>
      ) : null}
      {extra}
      <span className="er_end"><QueueBtn ep={e.ep} /><span className="mono er_len">{e.len}</span></span>
    </div>
  )
}
