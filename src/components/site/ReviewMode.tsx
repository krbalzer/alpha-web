'use client'
import { usePathname } from 'next/navigation'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import './review.css'

/**
 * Site review mode. A reviewer opens their private link (/?review=<token>); from then on every page shows a Review bar.
 * Tap "Comment", tap anything on the page, say what to change. Notes go to /review/api, private to each reviewer.
 */
type Page = { path: string; label: string; notes: number; approved: boolean }
type Note = { id: number; kind: string; quote: string; note: string; suggestion: string; status: string; response: string }
type Me = { name: string; everything: boolean; pages: Page[]; here: Note[]; addressed: number; total: number }
const STATUS: Record<string, string> = { new: 'Received', accepted: 'On our list', conflict: 'On our list', done: 'Done', declined: 'Not changing' }
type Draft = { quote: string; selector: string; x: number; y: number; general?: boolean }

const KEY = 'alpha-review'
const KINDS: [string, string][] = [['wording', 'Wording'], ['fact', 'Wrong fact'], ['missing', 'Missing'], ['remove', 'Remove'], ['design', 'Design']]
const KIND_LABEL: Record<string, string> = { wording: 'Wording', fact: 'Wrong fact', missing: 'Missing', remove: 'Remove', design: 'Design', general: 'Page note' }
// Pages still being finished: reviewers see this so they don't spend notes on placeholders
const IN_PROGRESS: Record<string, string> = {
  '/': 'Our new Chief Medical Officer is being added to this page.',
  '/training': 'Our new Chief Medical Officer is being added to this page.',
  '/team/marketing': 'The timeline lines under "When you’ll work with Marketing" are a draft.',
}
const isFounder = (p: string) => p.startsWith('/founders/')

const read = () => { try { return localStorage.getItem(KEY) || '' } catch { return '' } }
const save = (t: string) => { try { if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY) } catch {} }
const device = () => (typeof window !== 'undefined' && window.innerWidth < 720 ? 'phone' : 'desktop')

/** A short path back to the element: ids win, else tag + position, up to five levels. */
function selectorOf(el: Element) {
  const out: string[] = []
  let e: Element | null = el
  while (e && e !== document.body && out.length < 5) {
    if (e.id) { out.unshift('#' + e.id); break }
    const parent: Element | null = e.parentElement
    const same = parent ? Array.from(parent.children).filter((c) => c.tagName === e!.tagName) : []
    out.unshift(e.tagName.toLowerCase() + (same.length > 1 ? `:nth-of-type(${same.indexOf(e) + 1})` : ''))
    e = parent
  }
  return out.join(' > ')
}
const quoteOf = (el: Element) => {
  if (el instanceof HTMLImageElement) return el.alt ? `Image: ${el.alt}` : 'Image'
  const img = el.querySelector?.('img')
  const t = (el.textContent || '') /* as written, not as CSS uppercases it */.replace(/\s+/g, ' ').trim()
  return (t || (img ? `Image${(img as HTMLImageElement).alt ? ': ' + (img as HTMLImageElement).alt : ''}` : '')).slice(0, 240)
}
/** The thing they meant: skip wrappers that cover most of the screen. */
const pick = (el: Element | null): Element | null => {
  let e = el
  while (e && e !== document.body) {
    const r = e.getBoundingClientRect()
    if (r.width * r.height < window.innerWidth * window.innerHeight * 0.55) return e
    e = e.parentElement
  }
  return null
}

export function ReviewMode() {
  const path = usePathname() || '/'
  const [token, setToken] = useState('')
  const [me, setMe] = useState<Me | null>(null)
  const [picking, setPicking] = useState(false)
  const [box, setBox] = useState<DOMRect | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [kind, setKind] = useState('wording')
  const [note, setNote] = useState('')
  const [sugg, setSugg] = useState('')
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [busy, setBusy] = useState(false)
  const hover = useRef<Element | null>(null)

  // the token arrives once in the link, then rides along in this browser
  useEffect(() => {
    const u = new URL(window.location.href), t = u.searchParams.get('review')
    if (t) { save(t); u.searchParams.delete('review'); window.history.replaceState(null, '', u.pathname + u.search + u.hash) }
    setToken(t || read())
  }, [])

  const load = useCallback(async () => {
    if (!token) return
    const r = await fetch(`/review/api?t=${encodeURIComponent(token)}&path=${encodeURIComponent(path)}`, { cache: 'no-store' }).catch(() => null)
    if (!r || !r.ok) { if (r && r.status === 404) { save(''); setToken('') } return }
    setMe(await r.json())
  }, [token, path])
  useEffect(() => { load() }, [load])

  const flash = (t: string) => { setToast(t); window.setTimeout(() => setToast(''), 2200) }

  // pick mode: outline what's under the pointer, take the next tap as the target
  useEffect(() => {
    if (!picking) return
    const over = (e: MouseEvent) => {
      const t = e.target as Element
      if (t.closest('.rv')) { setBox(null); hover.current = null; return }
      const el = pick(t); hover.current = el; setBox(el ? el.getBoundingClientRect() : null)
    }
    const click = (e: MouseEvent) => {
      const t = e.target as Element
      if (t.closest('.rv')) return
      e.preventDefault(); e.stopPropagation()
      const el = pick(t)
      if (!el) return
      setPicking(false); setBox(null)
      setDraft({ quote: quoteOf(el), selector: selectorOf(el), x: e.clientX, y: e.clientY })
      setKind('wording'); setNote(''); setSugg('')
    }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setPicking(false); setBox(null) } }
    window.addEventListener('mouseover', over, true)
    window.addEventListener('click', click, true)
    window.addEventListener('keydown', key)
    document.documentElement.classList.add('rv-picking')
    return () => {
      window.removeEventListener('mouseover', over, true); window.removeEventListener('click', click, true); window.removeEventListener('keydown', key)
      document.documentElement.classList.remove('rv-picking')
    }
  }, [picking])

  const send = async (body: Record<string, unknown>) => {
    setBusy(true)
    const r = await fetch('/review/api', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ t: token, path, device: device(), ...body }) }).catch(() => null)
    setBusy(false)
    if (!r || !r.ok) { flash('That didn’t save. Try again.'); return null }
    return r.json()
  }
  const submit = async () => {
    if (!draft || (!note.trim() && !sugg.trim())) return
    const ok = await send({ kind: draft.general ? 'general' : kind, quote: draft.quote, selector: draft.selector, note, suggestion: sugg })
    if (ok) { setDraft(null); flash('Saved. Thank you.'); load() }
  }
  const approve = async () => { const j = await send({ kind: 'approve' }); if (j) { flash(j.approved ? 'Marked as looks good' : 'Sign-off removed'); load() } }
  const remove = async (id: number) => {
    await fetch('/review/api', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ t: token, id }) }).catch(() => null)
    load()
  }

  if (!token || !me) return null
  const page = me.pages.find((x) => x.path === path)
  const done = me.pages.filter((x) => x.approved || x.notes > 0).length
  const wip = IN_PROGRESS[path] || (isFounder(path) ? 'Founder timelines and credentials are still coming in from each founder.' : '')
  const notesHere = me.here.filter((n) => n.kind !== 'approve')
  const approvedHere = me.here.some((n) => n.kind === 'approve')
  const pop = draft ? { left: Math.max(12, Math.min(draft.x - 160, window.innerWidth - 340)), top: Math.max(12, Math.min(draft.y + 14, window.innerHeight - 380)) } : null

  return (
    <div className="rv">
      {box ? <div className="rv_box" style={{ left: box.left - 4, top: box.top - 4, width: box.width + 8, height: box.height + 8 }} /> : null}
      {picking ? <div className="rv_hint">Tap the part you want to comment on <button onClick={() => { setPicking(false); setBox(null) }}>Cancel</button></div> : null}

      {draft && pop ? (
        <div className="rv_pop" style={pop} role="dialog" aria-label="Leave a note">
          {draft.general ? <p className="rv_q rv_q-general">A note about this whole page</p> : <p className="rv_q">“{draft.quote || 'This part of the page'}”</p>}
          {draft.general ? null : (
            <div className="rv_kinds">{KINDS.map(([k, t]) => <button key={k} className={'rv_chip' + (kind === k ? ' is-on' : '')} onClick={() => setKind(k)}>{t}</button>)}</div>
          )}
          <textarea autoFocus placeholder={draft.general ? 'What would you change about this page?' : 'What should change?'} value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
          {!draft.general && (kind === 'wording' || kind === 'fact') ? <textarea placeholder="Suggested wording (optional)" value={sugg} onChange={(e) => setSugg(e.target.value)} rows={2} /> : null}
          <div className="rv_row">
            <button className="rv_btn rv_btn-quiet" onClick={() => setDraft(null)}>Cancel</button>
            <button className="rv_btn" disabled={busy || (!note.trim() && !sugg.trim())} onClick={submit}>Save note</button>
          </div>
        </div>
      ) : null}

      {open ? (
        <div className="rv_panel">
          <div className="rv_ph"><b>Hi {me.name}</b><button className="rv_x" aria-label="Close" onClick={() => setOpen(false)}>×</button></div>
          {wip ? <p className="rv_wip">In progress: {wip}</p> : null}
          <p className="rv_lbl">Your pages</p>
          <ul className="rv_pages">
            {me.pages.map((x) => <li key={x.path} className={x.path === path ? 'is-here' : ''}><a href={x.path}>{x.label}</a><span>{x.approved ? 'Looks good' : x.notes ? `${x.notes} note${x.notes > 1 ? 's' : ''}` : ''}</span></li>)}
          </ul>
          {me.everything ? <p className="rv_small">You can also comment on any other page.</p> : null}
          {me.total ? <p className="rv_small">{me.addressed} of your {me.total} notes addressed so far.</p> : null}
          <p className="rv_lbl">Your notes on this page</p>
          <p className="rv_small">Each note records whether you were on a phone or a computer.</p>
          {notesHere.length ? (
            <ul className="rv_notes">{notesHere.map((n) => <li key={n.id}><span className="rv_k">{KIND_LABEL[n.kind] || n.kind}</span>{n.quote ? <q>{n.quote.slice(0, 80)}</q> : null}<p>{n.note}</p>{n.suggestion ? <p className="rv_s">Suggested: {n.suggestion}</p> : null}<p className={'rv_st is-' + n.status}>{STATUS[n.status] || 'Received'}{n.response ? `: ${n.response}` : ''}</p>{n.status === 'new' ? <button onClick={() => remove(n.id)}>Delete</button> : null}</li>)}</ul>
          ) : <p className="rv_small">None yet.</p>}
          <button className="rv_exit" onClick={() => { save(''); setToken(''); setMe(null) }}>Leave review mode on this browser</button>
        </div>
      ) : null}

      <div className="rv_bar">
        <button className="rv_btn" onClick={() => { setOpen(false); setDraft(null); setPicking(true) }}>Comment</button>
        <button className="rv_btn rv_btn-quiet" onClick={() => { setOpen(false); setDraft({ quote: '', selector: '', x: window.innerWidth - 40, y: window.innerHeight - 420, general: true }); setNote(''); setSugg('') }}>Page note</button>
        <button className={'rv_btn rv_btn-quiet' + (approvedHere ? ' is-ok' : '')} onClick={approve}>{approvedHere ? 'Looks good ✓' : 'Looks good'}</button>
        <button className="rv_meta" onClick={() => setOpen(!open)}>{page ? `${done} of ${me.pages.length} pages` : 'Review'}{notesHere.length ? <span className="rv_here">{` · ${notesHere.length} here`}</span> : null}</button>
      </div>
      {toast ? <div className="rv_toast">{toast}</div> : null}
    </div>
  )
}
