'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import type { ProfileExtra } from '@/lib/content/profile-extras'
import { isBook, monogram, recordCover, recordLogo } from '@/lib/record-logos'
import './extras.css'

/** The editorial sections of a leader's profile (lib/content/profile-extras.ts). Used by ProfileView at fixed points. */

export function XIntro({ x, bioHtml }: { x: ProfileExtra; bioHtml: string }) {
  return (
    <div className="body px_bio">
      {x.intro.map((t) => <p key={t}>{t}</p>)}
      {bioHtml ? <div dangerouslySetInnerHTML={{ __html: bioHtml }} /> : null}
    </div>
  )
}

export function XPortrait({ x, quote, first }: { x: ProfileExtra; quote: string; first: string }) {
  return (
    <section className={x.portrait.phone ? 'px_full has-phone' : 'px_full'}>
      <picture>{x.portrait.phone ? <source media="(max-width:640px)" srcSet={x.portrait.phone} /> : null}<img src={x.portrait.src} alt={x.portrait.alt} width={x.portrait.w} height={x.portrait.h} loading="lazy" /></picture>
      {quote ? <figure><blockquote>“{quote}”</blockquote><figcaption className="mono">In {first}’s words</figcaption></figure> : null}
    </section>
  )
}

const TABS = ['All', 'Studies', 'Books', 'Press and stages', 'Posts'] as const

export function XRecord({ x, posts }: { x: ProfileExtra; posts: { y: string; role: string; org: string }[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('All')
  return (
    <section className="sec" id="record">
      <div className="wrap">
        <p className="eyebrow">02 / On the record</p>
        <div className="split_head"><h2 className="display h2">Studies, books,<br />stages and press</h2>
          <div className="filters">{TABS.filter((t) => t !== 'Posts' || posts.length).map((t) => <button key={t} className={'flt' + (t === tab ? ' is-on' : '')} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
        </div>
        <div className="px_list">
          {x.record.map((r) => {
            const cover = recordCover(r.org, r.title, r.kind), logo = recordLogo(r.org, r.title), book = isBook(r.title)
            return (
              <a key={r.url} className="px_led" href={r.url} target="_blank" rel="noopener" hidden={tab !== 'All' && tab !== r.group}>
                <span className={'px_i' + (cover ? (book ? ' has-book' : ' has-cover') : logo ? ' has-logo' : '')} aria-hidden="true">{cover || logo ? <img src={cover || logo} alt="" loading="lazy" /> : <i>{monogram(r.org, r.title)}</i>}</span>
                <span className="mono">{r.year}</span><span className="mono">{r.kind}</span>
                <span className="px_t"><b>{r.title}</b><small>{r.note}</small></span><span className="mono px_o">{r.org} ↗</span>
              </a>
            )
          })}
          {posts.map((b) => {
            const logo = recordLogo(b.org), cover = recordCover(b.org, b.role, 'Post')
            return (
            <div key={b.role + b.org} className="px_led" hidden={tab !== 'Posts'}>
              <span className={'px_i' + (cover ? ' has-cover' : logo ? ' has-logo' : '')} aria-hidden="true">{cover || logo ? <img src={cover || logo} alt="" loading="lazy" /> : <i>{monogram(b.org || b.role)}</i>}</span><span className="mono">{b.y}</span><span className="mono">Post</span><span className="px_t"><b>{b.role}</b></span><span className="mono px_o">{b.org}</span>
            </div>
            )
          })}
        </div>
        {x.recordAll ? <a className="ulink px_all" href={x.recordAll.url} target="_blank" rel="noopener">{x.recordAll.label} ↗</a> : null}
      </div>
    </section>
  )
}

export function XAnswers({ x }: { x: ProfileExtra }) {
  return (
    <>
      <section className="sec">
        <div className="wrap px_qa">
          <h2 className="display h2">Asked and<br />answered</h2>
          <div>{x.qa.map((r) => <div key={r.q} className="px_q"><h3>{r.q}</h3><p>{r.a}</p></div>)}</div>
        </div>
      </section>
      <section className="px_own">
        <div className="wrap"><p className="lead">{x.prompt.line}<br />{x.prompt.sub}</p>
          <div className="px_btns"><Link className="btn is-ink" href="/how-it-works">See how partnership works</Link><Link className="btn" href="/talk">Let’s talk</Link></div></div>
      </section>
    </>
  )
}
