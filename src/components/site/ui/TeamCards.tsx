/* Shared UI (Dec 2026): the department cards (team faces, number, name, one-liner). Used by the department pages ("The rest of the Alpha team") and About. */
import React from 'react'
import './ui.css'

export type TeamCard = { k: string; name: string; line: string; href: string; faces?: { img?: string; t?: string; cls?: string }[] }

export function TeamCards({ items }: { items: TeamCard[] }) {
  return (
    <div className="ui-teams">
      {(items || []).map((o) => (
        <a key={o.href} className="ui-team" href={o.href}>
          <span className="ui-team_top">
            <span className="ui-team_avs" aria-hidden="true">
              {(o.faces || []).map((f, i) => (<i key={i} className={f.cls === 'more' ? 'ui-team_av is-more' : 'ui-team_av'}>{f.img ? <img src={f.img} alt="" loading="lazy" /> : null}{f.t}</i>))}
            </span>
            <span className="mono ui-team_n">{o.k}</span>
          </span>
          <b>{o.name}</b>
          <span className="ui-team_l">{o.line}</span>
          <span className="mono ui-team_go">Meet {o.name} →</span>
        </a>
      ))}
    </div>
  )
}
