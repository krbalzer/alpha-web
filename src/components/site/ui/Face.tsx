import type { CSSProperties } from 'react'
import './ui.css'

/** A round headshot, initials when there is no photo. on: selected (ring). off: faded (not the one you are looking at). */
export function Face({ img, init, size = 44, on, off, onClick, label }: { img?: string; init?: string; size?: number; on?: boolean; off?: boolean; onClick?: () => void; label?: string }) {
  const cls = 'ui-face' + (on ? ' is-on' : '') + (off ? ' is-off' : ''), style = { '--s': size + 'px' } as CSSProperties
  const inner = img ? <img src={img} alt="" loading="lazy" /> : init || ''
  return onClick
    ? <button type="button" className={cls} style={style} onClick={onClick} aria-label={label} aria-pressed={!!on}>{inner}</button>
    : <span className={cls} style={style} title={label}>{inner}</span>
}
