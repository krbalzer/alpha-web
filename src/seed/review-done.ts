/**
 * Closing the loop on site review notes. When Kevin approves a batch of changes, the notes they answer are listed
 * here with what was done (or why not). On deploy each one is set to Done or Declined with that response, which the
 * reviewer sees on their note, and #alpha-site-alerts gets one line per batch. Only notes still open are touched.
 */
import type { Payload } from 'payload'
import { slack } from '@/lib/slack'

type Done = { id: number; status: 'done' | 'declined'; response: string }
export const RESOLVED: Done[] = [
  // { id: 12, status: 'done', response: 'Changed to "…" on the About page.' },
  // Dec 10, Jeff Peel (test run)
  { id: 1, status: 'done', response: 'Added Episodes and Hours beside Shows on the home page. Hours is the total running time of every live episode; listen counts are not on the site yet.' },
]

export async function applyReviewDone(p: Payload) {
  let n = 0
  for (const d of RESOLVED) {
    const cur = (await p.findByID({ collection: 'review-notes', id: d.id, depth: 0, overrideAccess: true }).catch(() => null)) as { status?: string } | null
    if (!cur || cur.status === 'done' || cur.status === 'declined') continue
    await p.update({ collection: 'review-notes', id: d.id, overrideAccess: true, data: { status: d.status, response: d.response } as never })
    n++
  }
  if (n) await slack('alerts', `:white_check_mark: *Site review:* ${n} note${n === 1 ? '' : 's'} closed in this deploy. Reviewers see what changed on their notes.`)
}
