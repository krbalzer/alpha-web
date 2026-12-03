'use client'
/* ---------- HR: pick someone on your team (Dec 2026) ----------
 * The benefits overview (Karlee, Dec 3 2026) turned into one person at a time: tap a role, see what they get and when.
 * What's offered only, no amounts (the overview is marked confidential; Open Questions #48).
 * Eligibility: medical is full-time only (30+ hours a week), per the overview. The overview doesn't say whether part-timers
 * get dental, vision, the 401(k) or voluntary coverage; shown as available pending Karlee (Open Questions #50).
 * Roles and hours are an example team. */
import React, { useState } from 'react'
import './benefits.css'

type Item = { t: string; d: string; ft?: boolean }
const GROUPS: { k: string; h: string; items: Item[] }[] = [
  { k: 'Day one', h: 'Nothing they have goes away.', items: [
    { t: 'Their pay, as is', d: 'Nothing changes on day one.' },
    { t: 'Their time off, as is', d: 'Your practice’s time-off policy stays.' },
    { t: 'A named person in HR', d: 'Someone real to ask, from before close.' },
    { t: 'Headspace', d: 'Mental health support at no cost.' },
  ] },
  { k: 'Within 30 days', h: 'Enrollment opens.', items: [
    { t: 'Medical and prescription', d: 'Full-time, 30 hours a week or more.', ft: true },
    { t: 'Dental', d: 'Preventive and restorative, for them and their family.' },
    { t: 'Vision', d: 'Exams, glasses and contacts.' },
    { t: '401(k) with a company match', d: 'Tax-advantaged, with Alpha matching what they put in.' },
    { t: 'HSA and FSA', d: 'Pre-tax accounts for health, dental, vision and dependent care.' },
  ] },
  { k: 'If they choose', h: 'Extra cover, their call.', items: [
    { t: 'Life insurance', d: 'For the people who depend on them.' },
    { t: 'Short-term disability', d: 'Replaces part of their pay if they can’t work.' },
    { t: 'Accident, critical illness and hospital', d: 'Cash benefits paid straight to them.' },
  ] },
]

const ROLES = [
  { id: 'inj', t: 'Injector', hrs: 38, ini: 'IN' },
  { id: 'desk', t: 'Front desk', hrs: 40, ini: 'FD' },
  { id: 'est', t: 'Esthetician', hrs: 24, ini: 'ES' },
  { id: 'mgr', t: 'Practice manager', hrs: 40, ini: 'PM' },
]

export function TeamBenefits() {
  const [ri, setRi] = useState(0)
  const r = ROLES[ri], full = r.hrs >= 30
  const all = GROUPS.flatMap((g) => g.items), have = all.filter((it) => !it.ft || full).length
  return (
    <section className="sg sg_tb" aria-labelledby="tb_h">
      <div className="wrap sg_tbg">
        <div className="sg_tbl">
          <p className="eyebrow">Benefits</p>
          <h2 id="tb_h" className="display h2">Pick someone on your team.</h2>
          <p className="sg_lede">Here’s what they get, and when. Everyone comes in as is, then enrollment opens within 30 days.</p>
          <div className="sg_tbroles" role="group" aria-label="Pick a role">
            {ROLES.map((x, i) => (
              <button key={x.id} className={'sg_tbr' + (i === ri ? ' is-on' : '')} aria-pressed={i === ri} onClick={() => setRi(i)}>
                <span className="sg_tbav" aria-hidden="true">{x.ini}</span>
                <span><b>{x.t}</b><span className="mono">{x.hrs} hrs a week</span></span>
              </button>
            ))}
          </div>
          <p className="mono sg_icnote">Example team. Roles and hours are illustrations.</p>
        </div>
        <div className="sg_tbcard" key={r.id} aria-live="polite">
          <div className="sg_tbtop">
            <span className="sg_tbav sg_tbav_lg" aria-hidden="true">{r.ini}</span>
            <span><b>{r.t}</b><span className="mono">{r.hrs} hrs a week · {full ? 'Full-time' : 'Part-time'}</span></span>
            <span className="sg_tbn" aria-label={`${have} of ${all.length} benefits`}><b>{have}</b><span className="mono">of {all.length}</span></span>
          </div>
          {GROUPS.map((g, gi) => (
            <div key={g.k} className="sg_tbgrp">
              <p className="mono sg_tbk"><span>{g.k}</span><span>{g.h}</span></p>
              <ul>
                {g.items.map((it, ii) => {
                  const off = it.ft && !full
                  return (
                    <li key={it.t} className={off ? 'is-off' : ''} style={{ animationDelay: `${(gi * 4 + ii) * 45}ms` } as React.CSSProperties}>
                      <i aria-hidden="true">{off ? '–' : '✓'}</i>
                      <span><b>{it.t}</b><span>{off ? 'Medical is for team members working 30 hours a week or more.' : it.d}</span></span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
