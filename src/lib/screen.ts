import type { Payload } from 'payload'
import { mailReady } from './mail'

/**
 * Screening web leads (Tyler, Dec 2026). Every partner inquiry from the site lands as a Web lead (hidden on
 * /partnerships unless switched on) and posts to #alpha-site with two buttons:
 *   Intro call with Tyler  → approved, stage Intro call, shows in the pipeline
 *   Pass                   → passed; a kind note from Tyler goes out PASS_DELAY_MIN later (Undo until then)
 * The note is sent by /ops/lead-mail (Vercel cron, every 5 minutes) through Tyler's Microsoft 365 mailbox.
 */
export const PASS_DELAY_MIN = 10

export type Screen = 'web' | 'approved' | 'passed'
export type LeadDoc = {
  id: number; kind: string; name?: string | null; practice?: string | null; email: string; phone?: string | null; topic?: string | null; message?: string | null
  answers?: Record<string, string> | null; screen?: Screen | null; screenedBy?: string | null; passMailAt?: string | null; passMailSentAt?: string | null; passMailError?: string | null; guide?: string | null; test?: boolean | null
}

export async function screenLead(p: Payload, id: number, to: 'intro' | 'pass' | 'undo', by: string) {
  const lead = (await p.findByID({ collection: 'leads', id, depth: 0, overrideAccess: true })) as unknown as LeadDoc
  if (!lead || lead.kind !== 'partner') return { lead: null, note: 'Lead not found.' }
  const now = new Date()
  const set = (data: Record<string, unknown>) => p.update({ collection: 'leads', id, overrideAccess: true, data: data as never }) as unknown as Promise<LeadDoc>
  if (to === 'intro') {
    if (lead.passMailSentAt) return { lead, note: 'The pass note already went out.' }
    return { lead: await set({ screen: 'approved', stage: 'intro', screenedBy: by, screenedAt: now.toISOString(), passMailAt: null }), note: '' }
  }
  if (to === 'pass') {
    if (lead.screen === 'passed') return { lead, note: '' }
    return { lead: await set({ screen: 'passed', screenedBy: by, screenedAt: now.toISOString(), passMailAt: mailReady() ? new Date(now.getTime() + PASS_DELAY_MIN * 6e4).toISOString() : null }), note: '' }
  }
  if (lead.passMailSentAt) return { lead, note: 'Too late to undo: the note already went out.' }
  return { lead: await set({ screen: 'web', screenedBy: null, screenedAt: null, passMailAt: null }), note: '' }
}
