'use client'
import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SERVICES, cleanProfile, profileChecks, type Profile } from '@/lib/profile'

const QS: [keyof Profile, string][] = [
  ['why', 'Why did you start the practice?'],
  ['proud', "What do patients say about you that you're proudest of?"],
  ['whyAlpha', 'Why Alpha, and why now?'],
]

function ago(iso?: string) {
  if (!iso) return ''
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return Math.round(s / 60) + ' min ago'
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

/** Portal profile: controlled fields, live preview, saved as they type (/portal/[token]/profile). */
export function ProfileEditor({ token, profile, fallback }: { token: string; profile: unknown; fallback: { practice: string; name: string } }) {
  const router = useRouter()
  const [p, setP] = useState<Profile>(() => {
    const c = cleanProfile(profile)
    return { ...c, practice: c.practice || (fallback.practice === 'Your practice' ? '' : fallback.practice), founder: c.founder || fallback.name }
  })
  const [st, setSt] = useState<{ k: 'idle' | 'dirty' | 'saving' | 'saved' | 'err'; at?: string }>({ k: 'idle', at: p.savedAt })
  const [, tick] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latest = useRef(p)
  const dirty = useRef(false)

  const save = async () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null }
    if (!dirty.current) return
    dirty.current = false
    setSt((x) => ({ ...x, k: 'saving' }))
    try {
      const r = await fetch('/portal/' + token + '/profile', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(latest.current) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || !j.ok) throw new Error(j.error || '')
      setSt({ k: dirty.current ? 'dirty' : 'saved', at: j.savedAt })
      router.refresh() // overview card and nav pick up the new name and progress
    } catch {
      dirty.current = true
      setSt((x) => ({ ...x, k: 'err' }))
    }
  }

  const edit = (patch: Partial<Profile>) => {
    setP((cur) => { const next = { ...cur, ...patch }; latest.current = next; return next })
    dirty.current = true
    setSt((x) => ({ ...x, k: 'dirty' }))
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(save, 900)
  }

  // last edits go out if they leave mid-sentence
  useEffect(() => {
    const flush = () => { if (dirty.current) navigator.sendBeacon?.('/portal/' + token + '/profile', JSON.stringify(latest.current)) }
    const vis = () => { if (document.visibilityState === 'hidden') flush() }
    window.addEventListener('pagehide', flush); document.addEventListener('visibilitychange', vis)
    const t = setInterval(() => tick((n) => n + 1), 30000)
    return () => { window.removeEventListener('pagehide', flush); document.removeEventListener('visibilitychange', vis); clearInterval(t); if (timer.current) clearTimeout(timer.current); flush(); dirty.current = false }
  }, [token])

  const txt = (k: keyof Profile) => ({ value: p[k] as string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => edit({ [k]: e.target.value } as Partial<Profile>), onBlur: save })
  const toggle = (s: string) => edit({ services: p.services.includes(s) ? p.services.filter((x) => x !== s) : [...p.services, s] })
  const setLoc = (i: number, k: 'name' | 'address', v: string) => edit({ locations: p.locations.map((l, j) => (j === i ? { ...l, [k]: v } : l)) })
  const checks = profileChecks(p)
  const who = [p.founder, p.credentials].filter(Boolean).join(', ')
  const meta = [who, p.services.join(' ')].filter(Boolean).join(' / ') || 'Founder / Services'
  const story = p.why.trim()
  const status = st.k === 'saving' ? 'Saving...' : st.k === 'dirty' ? 'Editing...' : st.k === 'err' ? "Couldn't save. Check your connection; it retries as you type." : st.at ? 'Saved as you type. Last saved ' + ago(st.at) + '.' : 'Saved as you type.'

  return (
    <section className="dsec flush"><div className="wrap pf_grid">
      <div className="pf">
        <div className="pf_s"><p className="pf_h"><span>01</span>Practice</p><div className="fields">
          <div className="field"><label htmlFor="p1">Practice name</label><input id="p1" type="text" maxLength={120} {...txt('practice')} /></div>
          <div className="field"><label htmlFor="p2">Opened</label><input id="p2" type="text" inputMode="numeric" maxLength={12} placeholder="Year" {...txt('opened')} /></div>
          <div className="field" style={{ gridColumn: '1 / -1' }}><label>Services</label><div className="chips">{SERVICES.map((c) => (
            <button key={c} type="button" className={p.services.includes(c) ? 'is-on' : ''} aria-pressed={p.services.includes(c)} onClick={() => toggle(c)}>{c}</button>
          ))}</div></div>
        </div></div>
        <div className="pf_s"><p className="pf_h"><span>02</span>Founder</p><div className="pf_founder">
          <div className="drop is-soon" aria-disabled="true"><b>Headshot</b><span>Photo upload opens here soon.</span></div>
          <div className="fields" style={{ gridTemplateColumns: '1fr' }}>
            <div className="field"><label htmlFor="p3">Name</label><input id="p3" type="text" maxLength={120} {...txt('founder')} /></div>
            <div className="field"><label htmlFor="p4">Credentials</label><input id="p4" type="text" maxLength={120} placeholder="MD, NP-C, PA-C..." {...txt('credentials')} /></div>
          </div>
        </div></div>
        <div className="pf_s"><p className="pf_h"><span>03</span>In your words</p><div className="fields" style={{ gridTemplateColumns: '1fr' }}>
          {QS.map(([k, q], i) => (<div className="field" key={k}><label htmlFor={'p' + (5 + i)}>{q}</label><textarea id={'p' + (5 + i)} maxLength={2000} {...txt(k)} /></div>))}
        </div></div>
        <div className="pf_s"><p className="pf_h"><span>04</span>Locations</p><div className="pf_locs">
          {p.locations.map((l, i) => (
            <div className="pf_loc" key={i}>
              <input aria-label="Location name" placeholder="Name or neighborhood" maxLength={80} value={l.name} onChange={(e) => setLoc(i, 'name', e.target.value)} onBlur={save} />
              <input aria-label="Address" placeholder="Street, city, state" maxLength={200} value={l.address} onChange={(e) => setLoc(i, 'address', e.target.value)} onBlur={save} />
              <button type="button" className="pf_rm" onClick={() => edit({ locations: p.locations.filter((_, j) => j !== i) })}>Remove</button>
            </div>
          ))}
          {p.locations.length < 20 ? <button type="button" className="pf_add" onClick={() => edit({ locations: [...p.locations, { name: '', address: '' }] })}>+ Add a location</button> : null}
        </div></div>
      </div>
      <aside className="pf_prev">
        <p className="eyebrow">Preview</p>
        <div className="pmini pmini_lg">
          <div className="pmini_hero"><span className="pmini_pill">{p.opened.trim() ? 'Since ' + p.opened.trim() : 'Draft'}</span><b>{p.practice.trim() || 'Your practice'}</b><span className="pmini_meta">{meta}</span></div>
          <div className="pmini_body"><span className="pmini_k">The practice</span><p className={story ? 'pf_story' : ''}>{story || 'Your story goes here, in your words.'}</p></div>
          <div className="pmini_rows">{checks.map((c) => (<React.Fragment key={c.t}><span>{c.t}</span><em className={c.ok ? '' : 'is-miss'}>{c.ok ? 'Done' : 'To do'}</em></React.Fragment>))}</div>
        </div>
        <p className="st_note" aria-live="polite">{status} Nothing publishes until you and Alpha approve it.</p>
      </aside>
    </div></section>
  )
}
