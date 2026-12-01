import type { Metadata } from 'next'
import TalkView from './TalkView'

export const metadata: Metadata = { title: "Let's talk" }

export default function Page() {
  return (
    <>
      {/* Spam guard: invisible to people, filled by bots. Lives here so a board re-port of TalkView never drops it. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="f-website">Website</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <TalkView />
    </>
  )
}
