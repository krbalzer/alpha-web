'use client'
/* About: "In their words". Founders on why they partnered, verbatim (src/lib/content/voices.ts). Shared Chips and Face. */
import { useState } from 'react'
import { Chips } from '@/components/site/ui/Chips'
import { Face } from '@/components/site/ui/Face'
import { REASONS } from '@/lib/content/voices'

type V = { slug: string; name: string; cred: string; img: string; brand: string; since: string; href: string; reason: string; text: string }
const first = (n: string) => n.replace(/^Dr\.\s+/, '').split(' ')[0]

export function Voices({ voices }: { voices: V[] }) {
  const [flt, setFlt] = useState<string>('all')
  const [cur, setCur] = useState(0)
  if (!voices.length) return null
  const shown = voices.filter((v) => flt === 'all' || v.reason === flt), v = voices[cur]
  const reason = REASONS.find((r) => r.key === v.reason)?.label || ''
  const pickFilter = (k: string) => { setFlt(k); const i = voices.findIndex((x) => k === 'all' || x.reason === k); if (i >= 0 && k !== 'all' && voices[cur].reason !== k) setCur(i) }
  return (
    <section className="ab_vo">
      <div className="wrap">
        <div className="ab_vo_head">
          <div><p className="eyebrow">In their words</p><h2 className="display h2">Owners who<br />made the call</h2></div>
          <Chips label="Why they partnered" items={[{ key: 'all', label: 'All' }, ...REASONS]} value={flt} onChange={pickFilter} />
        </div>
        <div className="ab_vo_main">
          <div className="ab_vo_ph"><img src={v.img} alt={v.name} loading="lazy" />{reason ? <span className="ab_vo_tag mono">{reason}</span> : null}</div>
          <div>
            <blockquote className={'ab_vo_q' + (v.text.length > 110 ? ' is-long' : '')}>“{v.text}”</blockquote>
            <div className="ab_vo_by">
              <div><b>{v.name}</b><span className="mono">{[v.cred, v.brand, v.since ? 'Partner since ' + v.since : ''].filter(Boolean).join(' · ')}</span></div>
              <a className="mono ab_vo_go" href={v.href}>Read {first(v.name)}’s story →</a>
            </div>
            <div className="ab_vo_rail">
              {voices.map((x, i) => (
                <div key={x.slug} className="ab_vo_th">
                  <Face img={x.img} size={52} on={i === cur} off={flt !== 'all' && x.reason !== flt} label={x.name} onClick={() => setCur(i)} />
                  <span className="mono">{first(x.name)}</span>
                </div>
              ))}
            </div>
            <p className="mono ab_vo_n">{String(shown.indexOf(v) + 1 || cur + 1).padStart(2, '0')} / {String(flt === 'all' ? voices.length : shown.length).padStart(2, '0')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
