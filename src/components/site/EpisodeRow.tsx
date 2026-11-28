'use client'
import { useSite, type Ep } from './SiteProvider'
import { QueueBtn } from './QueueBtn'
import './episode-row.css'

export type EpRowTag = { t: string; href?: string; go?: () => void; on?: boolean; cls?: string }
export type EpRowData = {
  title: string; href: string; meta: string; len: string
  art?: string; bg?: string; fg?: string; short?: string
  ep?: Ep | null
  people?: { name: string; img?: string; init?: string; go?: () => void }[]
  tags?: EpRowTag[]
}

const initials = (n: string) => n.replace(/^Dr\.?\s+/i, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('')

/**
 * The one way an episode is listed anywhere on the site.
 * Full: cover (play/pause) · title + "Show · EP 052 · Nov 26, 2026" · guest faces · topics · + Queue · length, on a fixed grid so columns line up.
 * Compact ("More from" lists): cover · title + "EP 052 · date" · + Queue · length.
 * Topics link to /podcasts filtered by that topic, or filter in place when the row passes `go` (the /podcasts list).
 */
export function EpisodeRow({ e, size = 'full' }: { e: EpRowData; size?: 'full' | 'compact' }) {
  const s = useSite()
  const now = !!e.ep && s.ep?.id === e.ep.id
  const playing = now && s.playing
  const full = size === 'full'
  const people: NonNullable<EpRowData['people']> = full ? (e.people || (e.ep?.speakers || []).map((x) => ({ name: x.name, img: x.img, init: x.initials }))).slice(0, 3) : []
  const tags = full ? (e.tags || []).slice(0, 2) : []
  return (
    <div className={`er er-${size}${now ? ' is-now' : ''}`}>
      <button type="button" className="er_art" aria-label={`${playing ? 'Pause' : 'Play'} ${e.title}`} style={{ background: e.bg || '#1D1B1A', color: e.fg || '#fff' }}
        onClick={() => e.ep && s.play(e.ep)} disabled={!e.ep?.audio}>
        {e.art ? <img src={e.art} alt="" loading="lazy" /> : <span className="er_short">{e.short}</span>}
        <i className="er_pi" aria-hidden="true">{playing ? '❚❚' : '▶'}</i>
      </button>
      <a className="er_main" href={e.href}><b>{e.title}</b><span className="er_meta">{e.meta}</span></a>
      {full ? (
        <span className="er_spk">{people.map((p, i) => {
          const face = p.img ? <img src={p.img} alt="" loading="lazy" /> : (p.init || initials(p.name))
          return p.go
            ? <button key={i} type="button" className="er_face" title={p.name} onClick={p.go}>{face}</button>
            : <span key={i} className="er_face" title={p.name}>{face}</span>
        })}</span>
      ) : null}
      {full ? (
        <span className="er_tags">{tags.map((t, i) => {
          const cls = 'er_tag' + (t.on || (t.cls || '').includes('is-on') ? ' is-on' : '')
          return t.go
            ? <button key={i} type="button" className={cls} onClick={t.go}>{t.t}</button>
            : <a key={i} className={cls} href={t.href || `/podcasts?topics=${encodeURIComponent(t.t)}`}>{t.t}</a>
        })}</span>
      ) : null}
      <span className="er_end"><QueueBtn ep={e.ep} /><span className="er_len">{e.len}</span></span>
    </div>
  )
}
