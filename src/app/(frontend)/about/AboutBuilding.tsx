'use client'
/* About: the building. Every SSO member on their team's floor; follow anyone up to the practices. Shared FitBuilding and Face. */
import { useState } from 'react'
import { FitBuilding, type FitPerson } from '@/components/site/FitBuilding'
import { Face } from '@/components/site/ui/Face'

type P = FitPerson & { title: string }
const WORDS: Record<number, string> = { 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten', 11: 'Eleven', 12: 'Twelve' }
export function AboutBuilding({ people, floors, partners }: { people: P[]; floors: [string, string][]; partners: number }) {
  // nobody is followed until someone is picked (Dec 2026): the select reads "Select", then the line plays out
  const [focus, setFocus] = useState('')
  const p = people.find((x) => x.slug === focus)
  if (!people.length) return null
  const first = p ? p.name.split(' ')[0] : ''
  return (
    <section className="ab_bld on-dark">
      <div className="wrap ab_bld_grid">
        <div className="ab_bld_copy">
          <p className="eyebrow">Who&#39;s behind it</p>
          <h2 className="display h2">{WORDS[floors.length] || floors.length} teams.<br />One building.</h2>
          <p className="lede">{people.length} people, every one of them working for the practices on the roof. Click anyone to follow them up.</p>
          {p ? (
            <div className="ab_bld_who">
              <Face img={p.img} init={p.init} size={56} on label={p.name} />
              <div><b>{p.name}</b><span className="mono">{p.title}</span><a className="mono ab_bld_go" href={p.href}>See {first}’s profile →</a></div>
            </div>
          ) : null}
          <label className="ab_bld_pick"><span className="mono">Follow</span>
            <select value={focus} onChange={(e) => setFocus(e.target.value)}>
              <option value="">Select</option>
              {floors.map(([d, label]) => { const ps = people.filter((x) => x.dept === d); return ps.length ? <optgroup key={d} label={label}>{ps.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</optgroup> : null })}
            </select>
          </label>
        </div>
        <div className="ab_bld_fig"><FitBuilding b={{ people, focus, floors, partners }} onPick={setFocus} still /></div>
      </div>
    </section>
  )
}
