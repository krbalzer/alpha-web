'use client'
import React, { useState } from 'react'

type D = { first: string; name: string; title: string; dept: string; done: boolean; v: Record<string, string>; ybPhoto: string; photo: string; linkedin?: string }

/** Phone photos run 3 to 8 MB; shrink to a 1600px JPEG in the browser so the upload stays small. */
async function shrink(f: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(f)
    const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s)
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
    return await new Promise((ok) => c.toBlob((b) => ok(b || f), 'image/jpeg', 0.86))
  } catch { return f }
}

function Photo({ name, label, hint, url }: { name: string; label: string; hint: string; url: string }) {
  const [src, setSrc] = useState(url)
  return (
    <label className="h_photo">
      <span className="h_ph">{src ? <img src={src} alt="" /> : <span>+ Add photo</span>}</span>
      <span><b>{label}</b><span className="h_hint">{hint}</span></span>
      <input type="file" name={name} accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setSrc(URL.createObjectURL(f)) }} />
    </label>
  )
}

export default function HelloForm({ token, d }: { token: string; d: D }) {
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>(d.done ? 'done' : 'idle')
  const [err, setErr] = useState('')
  const [again, setAgain] = useState(false)
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setState('saving'); setErr('')
    const fd = new FormData(e.currentTarget)
    for (const k of ['ybPhoto', 'photo']) { const f = fd.get(k); if (f instanceof File && f.size) fd.set(k, await shrink(f), `${k}.jpg`); else fd.delete(k) }
    const r = await fetch(`/team/hello/${token}/submit`, { method: 'POST', body: fd }).then((x) => x.json()).catch(() => ({ ok: false, error: 'Something went wrong. Try again?' }))
    if (r.ok) { setState('done'); setAgain(false); window.scrollTo(0, 0) } else { setState('error'); setErr(r.error || 'Something went wrong. Try again?') }
  }
  const f = (k: string) => d.v[k] || ''
  if (state === 'done' && !again) return (
    <div className="pg-hello"><main className="h_wrap">
      <p className="h_k">Alpha / Your profile</p>
      <h1 className="h_h1">Thanks, {d.first}.</h1>
      <p className="h_lede">That's everything. We'll put your profile together and let you know when it's live on the team page.</p>
      <button className="h_link" onClick={() => setAgain(true)}>Change an answer</button>
    </main></div>
  )
  return (
    <div className="pg-hello"><main className="h_wrap">
      <p className="h_k">Alpha / Your profile</p>
      <h1 className="h_h1">Hi {d.first}, welcome to the team page.</h1>
      <p className="h_lede">About five minutes. Everything but the photo can be skipped, and you can come back to this link any time.</p>
      <form onSubmit={submit}>
        <input type="text" name="company" tabIndex={-1} autoComplete="off" className="h_hp" aria-hidden="true" />
        <section className="h_sec">
          <p className="h_n">01 / You</p>
          <div className="h_me"><b>{d.name}</b><span>{d.dept}</span></div>
          <label className="h_f"><span>Your title, as it should read</span><input name="title" defaultValue={d.title} /></label>
          <Photo name="photo" label="A photo of you for now" hint="Your Slack photo or any recent one. We'll swap it for a studio headshot later." url={d.photo} />
        </section>
        <section className="h_sec">
          <p className="h_n">02 / Your work</p>
          <label className="h_f"><span>What do you do for our partners, in a sentence?</span><textarea name="what" rows={3} defaultValue={f('what')} /></label>
          <label className="h_f"><span>Where were you before Alpha?</span><textarea name="before" rows={2} defaultValue={f('before')} /></label>
          <label className="h_f"><span>What do people come to you for?</span><textarea name="askFor" rows={2} defaultValue={f('askFor')} /></label>
          <label className="h_f"><span>Your LinkedIn (optional)</span><input name="linkedin" type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" placeholder="linkedin.com/in/yourname" defaultValue={d.linkedin || ''} /></label>
        </section>
        <section className="h_sec">
          <p className="h_n">03 / Yearbook</p>
          <Photo name="ybPhoto" label="Your high school photo" hint="A phone photo of the yearbook page is perfect." url={d.ybPhoto} />
          <div className="h_row">
            <label className="h_f"><span>Class of</span><input name="classOf" inputMode="numeric" defaultValue={f('classOf')} /></label>
            <label className="h_f"><span>Hometown</span><input name="hometown" defaultValue={f('hometown')} /></label>
          </div>
          <label className="h_f"><span>Yearbook quote</span><input name="ybQuote" defaultValue={f('ybQuote')} /></label>
          <div className="h_row">
            <label className="h_f"><span>Coffee order</span><input name="coffee" defaultValue={f('coffee')} /></label>
            <label className="h_f"><span>Spirit animal</span><input name="animal" defaultValue={f('animal')} /></label>
          </div>
          <label className="h_f"><span>Off the clock, you're…</span><input name="hobbies" defaultValue={f('hobbies')} /></label>
        </section>
        {state === 'error' ? <p className="h_err">{err}</p> : null}
        <button className="h_btn" disabled={state === 'saving'}>{state === 'saving' ? 'Saving…' : 'Send it'}</button>
      </form>
    </main></div>
  )
}
