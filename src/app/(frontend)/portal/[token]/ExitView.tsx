'use client'
import React, { useState } from 'react'
import { EXIT_REASONS } from '@/lib/portal'
import './page.css'
import './exit.css'

/**
 * The portal after a lead ends. A closed note by default. When the guide ticks "Ask them for feedback" (usually after a
 * call), four short questions instead; answers go to the lead and #np-pipeline. The guide's own debrief is the main record.
 */
const REASONS = EXIT_REASONS

type D = { token: string; practice: string; name: string; guide: string; mode: 'ask' | 'closed'; done: boolean }

export default function ExitView({ d }: { d: D }) {
  const [why, setWhy] = useState<string[]>([])
  const [helped, setHelped] = useState('')
  const [unclear, setUnclear] = useState('')
  const [back, setBack] = useState<'' | 'yes' | 'no'>('')
  const [state, setState] = useState<'form' | 'busy' | 'sent' | 'err'>(d.done ? 'sent' : 'form')
  const first = d.name.trim().split(/\s+/)[0]
  const toggle = (r: string) => setWhy((w) => (w.includes(r) ? w.filter((x) => x !== r) : [...w, r]))
  const send = async () => {
    setState('busy')
    const r = await fetch(`/portal/${d.token}/exit`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reasons: why, helped, unclear, checkBack: back }) }).catch(() => null)
    setState(r && r.ok ? 'sent' : 'err')
  }

  return (
    <div className="pg-portal">
      <section className="ex">
        <div className="ex_in">
          <p className="eyebrow">{d.practice}</p>
          {d.mode === 'closed' ? (
            <>
              <h1 className="ex_h">Thank you for the time you spent with us.</h1>
              <p className="ex_p">This portal is closed now. If anything changes on your side, {d.guide} would be glad to hear from you.</p>
            </>
          ) : state === 'sent' ? (
            <>
              <h1 className="ex_h">Thank you{first ? `, ${first}` : ''}.</h1>
              <p className="ex_p">{d.guide} reads every answer personally. It helps us do better for the next owner who goes through this.</p>
            </>
          ) : (
            <>
              <h1 className="ex_h">Thank you for considering Alpha.</h1>
              <p className="ex_p">You’ve decided not to move forward right now, and that’s okay. Four quick questions before you go help us do better for the next owner. It takes about a minute.</p>

              <div className="ex_q">
                <p className="ex_l">What made you step back? <span>Pick any</span></p>
                <div className="ex_chips">{REASONS.map((r) => <button key={r} type="button" className={'ex_chip' + (why.includes(r) ? ' is-on' : '')} aria-pressed={why.includes(r)} onClick={() => toggle(r)}>{r}</button>)}</div>
              </div>
              <div className="ex_q">
                <label className="ex_l" htmlFor="ex-helped">What would have helped?</label>
                <textarea id="ex-helped" rows={3} value={helped} onChange={(e) => setHelped(e.target.value)} placeholder="A conversation, a number, a person to talk to, more time…" />
              </div>
              <div className="ex_q">
                <label className="ex_l" htmlFor="ex-unclear">Was there anything we didn’t explain well? <span>Optional</span></label>
                <textarea id="ex-unclear" rows={2} value={unclear} onChange={(e) => setUnclear(e.target.value)} />
              </div>
              <div className="ex_q">
                <p className="ex_l">Can we check back in six months?</p>
                <div className="ex_chips">
                  <button type="button" className={'ex_chip' + (back === 'yes' ? ' is-on' : '')} onClick={() => setBack('yes')}>Yes, please</button>
                  <button type="button" className={'ex_chip' + (back === 'no' ? ' is-on' : '')} onClick={() => setBack('no')}>No, thank you</button>
                </div>
              </div>
              <div className="ex_go">
                <button type="button" className="btn btn-fill" disabled={state === 'busy' || (!why.length && !helped.trim() && !unclear.trim() && !back)} onClick={send}>{state === 'busy' ? 'Sending…' : `Send to ${d.guide}`}</button>
                {state === 'err' ? <span className="ex_err">That didn’t send. Please try again.</span> : null}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
