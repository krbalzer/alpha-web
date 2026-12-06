'use client'
import { useState } from 'react'

/** "Get The Standard". One field, one button; the fine print is one plain line. */
export function Subscribe({ source, note = 'Once a month. Unsubscribe anytime.' }: { source: string; note?: string }) {
  const [email, setEmail] = useState('')
  const [st, setSt] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const go = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (st === 'sending') return
    setSt('sending')
    const company = (new FormData(e.currentTarget).get('company') as string) || ''
    try {
      const r = await fetch('/news/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, source, company }) })
      setSt(r.ok ? 'done' : 'error')
    } catch { setSt('error') }
  }
  if (st === 'done') return <p className="nw_subok">You’re on the list for The Standard.</p>
  return (
    <form className="nw_sub" onSubmit={go}>
      <div className="nw_subrow">
        <input type="email" required placeholder="Email address" aria-label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <button type="submit" disabled={st === 'sending'}>{st === 'sending' ? 'Sending…' : 'Get The Standard'}</button>
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="nw_hp" />
      <p className="nw_fine">{st === 'error' ? 'That didn’t go through. Check the address and try again.' : note}</p>
    </form>
  )
}
