'use client'
/* Hand-built from design/boards/Resources.dc.html (Dec 2026): the gate is real now, so this page is no longer ported. Same markup and classes as the board. */
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Nav } from '@/components/site/Nav'
import { QUALIFIER } from '@/lib/qualifier'
import './page.css'

type Item = { slug: string; access: string; cat: string; t: string; type: string; fmt: string; d: string; href: string; has: boolean; feat: boolean; img: string }
const CATS = ['All', 'M&A', 'Marketing', 'Growth', 'Operations']
const BG: Record<string, string> = { 'M&A': '#2E2A25', Marketing: '#56646E', Growth: '#7B3C26', Operations: '#4C5949' }
const IC: Record<string, string> = { 'M&A': '$', Marketing: '@', Growth: '↗', Operations: '#' }
const LEVEL: Record<string, number> = { open: 0, email: 1, qualified: 2, portal: 3 }

export default function ResourcesView({ items = [] }: { items?: Item[] }) {
  const [f, setF] = useState('All')
  const [level, setLevel] = useState(0)
  const [links, setLinks] = useState<Record<string, string>>({})
  const [gate, setGate] = useState<{ tier: 'email' | 'qualified'; item: Item } | null>(null)
  const [form, setForm] = useState({ name: '', practice: '', email: '', hp: '' })
  const [ans, setAns] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState<Item | null>(null)
  const opened = useRef(0)

  const load = () => fetch('/resources/links', { cache: 'no-store' }).then((r) => r.json()).then((d) => { setLevel(d.level || 0); setLinks(d.links || {}) }).catch(() => {})
  useEffect(() => { load() }, [])

  const feat = items.find((x) => x.feat) || null
  const list = items.filter((x) => !x.feat && (f === 'All' || x.cat === f))
  const count = useMemo(() => Object.fromEntries(CATS.map((c) => [c, items.filter((x) => !x.feat && x.cat === c).length])), [items])
  const hrefOf = (x: Item) => x.href || links[x.slug] || ''
  const open = (x: Item) => { setErr(''); setDone(null); opened.current = Date.now(); setGate({ tier: x.access === 'qualified' ? 'qualified' : 'email', item: x }) }

  const submit = async () => {
    if (!gate) return
    setErr('')
    if (!/.+@.+\..+/.test(form.email)) return setErr('Add a work email.')
    if (gate.tier === 'qualified' && QUALIFIER.some((q) => !ans[q.key])) return setErr('Answer each question, please.')
    setBusy(true)
    const r = await fetch('/resources/unlock', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tier: gate.tier, ...form, answers: ans, t: Date.now() - opened.current }) }).catch(() => null)
    setBusy(false)
    if (!r || !r.ok) return setErr(r?.status === 429 ? 'Too many tries. Give it a few minutes.' : 'That didn’t go through. Try again?')
    await load()
    setDone(gate.item)
  }

  const card = (x: Item) => {
    const need = LEVEL[x.access] ?? 1, href = hrefOf(x)
    let cta: React.ReactNode
    if (x.access === 'portal') cta = <a className="rs_btn" href="/how-it-works">In the portal</a>
    else if (href) cta = <a className="rs_btn" href={href} target="_blank" rel="noopener">{x.fmt === 'PDF' ? 'Download' : 'Open'}</a>
    else if (!x.has) cta = <a className="rs_btn" href="/talk">Ask us</a>
    else cta = <button onClick={() => open(x)}>{need >= 2 ? 'Five questions' : 'Get it'}</button>
    return (
      <div className="rs" key={x.slug}>
        <div className="rs_top" style={{ background: BG[x.cat] }}><span className="rs_type">{x.type}</span><span className="rs_icon">{IC[x.cat]}</span></div>
        <div className="rs_b">
          <span className="k">{x.cat}</span><b>{x.t}</b><p>{x.d}</p>
          <div className="rs_go"><span>{x.access === 'portal' ? 'Partner portal' : x.fmt}</span>{cta}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="pg-resources">
      <Nav></Nav>
      <section className="pg_h">
        <div className="wrap pg_grid">
          <div><p className="eyebrow">Free resources</p><h1 className="display">Get the goods</h1></div>
          <p className="lede">The playbooks, templates and trainings partners use. A few are open, the growth tools take an email, and the M&amp;A guides take five quick questions.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 'clamp(90px, 10vw, 150px)' }}>
        <div className="wrap">
          {feat ? (
            <div className="rs_feat">
              <div className="rs_feat_v ph" style={{ color: 'rgba(232,228,218,.6)' }}>{feat.img ? <img className="ph_img" src={feat.img} alt="" loading="lazy" /> : null}</div>
              <div>
                <span className="k" style={{ color: '#9B978E' }}>{feat.type}{feat.access === 'portal' ? ' · In the partner portal' : ''}</span>
                <h2>{feat.t}</h2><p>{feat.d}</p>
                {feat.access === 'portal'
                  ? <a className="btn" href="/how-it-works" style={{ color: '#E8E4DA' }}>How partnership works</a>
                  : hrefOf(feat) ? <a className="btn" href={hrefOf(feat)} target="_blank" rel="noopener" style={{ color: '#E8E4DA' }}>Start the course</a>
                  : <button className="btn" onClick={() => open(feat)} style={{ color: '#E8E4DA' }}>Start the course</button>}
              </div>
            </div>
          ) : null}
          <div className="split_head" style={{ marginBottom: 14 }}>
            <div className="chiprow">{CATS.map((t) => <button key={t} className={'chipb' + (f === t ? ' is-on' : '')} onClick={() => setF(t)}>{t}<span>{t === 'All' ? '' : count[t]}</span></button>)}</div>
            {level ? <div className="ok_bar"><i></i>{level >= 2 ? 'Everything unlocked' : 'Growth tools unlocked'}</div> : null}
          </div>
          <div className="rs_grid">{list.map(card)}</div>
        </div>
      </section>
      {gate ? (
        <div className="gate_bg" onClick={() => setGate(null)}>
          <div className="gate" role="dialog" aria-modal="true" aria-label="Unlock resources" onClick={(e) => e.stopPropagation()}>
            {done ? (<>
              <span className="k">Unlocked</span>
              <h3>{done.t}</h3>
              <p>{gate.tier === 'qualified' ? 'The M&A guides and the growth tools are open for you now.' : 'The growth tools are open for you now.'}{gate.tier === 'qualified' ? ' Tyler on our New Partnerships team may reach out.' : ''}</p>
              <div className="gate_nav">
                <button className="lnk k" onClick={() => setGate(null)}>Close</button>
                {hrefOf(done) ? <a className="btn btn-fill" href={hrefOf(done)} target="_blank" rel="noopener">Open it</a> : null}
              </div>
            </>) : (<>
              <span className="k">{gate.tier === 'qualified' ? 'The M&A guides' : 'The growth tools'}</span>
              <h3>{gate.item.t}</h3>
              <p>{gate.tier === 'qualified' ? 'Five quick questions, then every M&A guide opens. Your answers stay with our New Partnerships team.' : 'One email opens every growth tool on this page.'}</p>
              <div className="fields">
                <div className="field"><label htmlFor="g-n">Name</label><input id="g-n" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="field"><label htmlFor="g-p">Practice</label><input id="g-p" autoComplete="organization" value={form.practice} onChange={(e) => setForm({ ...form, practice: e.target.value })} /></div>
                <div className="field" style={{ gridColumn: '1 / -1' }}><label htmlFor="g-e">Work email</label><input id="g-e" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                {gate.tier === 'qualified' ? QUALIFIER.map((q) => (
                  <div className="field" key={q.key} style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor={'g-' + q.key}>{q.title}</label>
                    {q.text
                      ? <input id={'g-' + q.key} placeholder={q.ph} value={ans[q.key] || ''} onChange={(e) => setAns({ ...ans, [q.key]: e.target.value })} />
                      : <select id={'g-' + q.key} className="g_sel" value={ans[q.key] || ''} onChange={(e) => setAns({ ...ans, [q.key]: e.target.value })}><option value="">Choose one</option>{(q.opts || []).map((o) => <option key={o}>{o}</option>)}</select>}
                  </div>
                )) : null}
                <input className="g_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.hp} onChange={(e) => setForm({ ...form, hp: e.target.value })} />
              </div>
              {err ? <p className="g_err">{err}</p> : null}
              <div className="gate_nav">
                <button className="lnk k" onClick={() => setGate(null)}>Not now</button>
                <button className="btn btn-fill" onClick={submit} disabled={busy}>{busy ? 'Unlocking…' : 'Unlock'}</button>
              </div>
            </>)}
          </div>
        </div>
      ) : null}
    </div>
  )
}
