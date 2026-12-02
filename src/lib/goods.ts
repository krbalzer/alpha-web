import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Resources are released by how ready an owner is (Dec 2026):
 *   open       no gate (the podcasts' job: earn trust)
 *   email      growth and marketing tools; an email unlocks the set, saved quietly to Leads
 *   qualified  the M&A material; the Let's talk questions unlock it, and it is a real lead (screened in #alpha-site)
 *   portal     earned: shown as a teaser here, released inside the partner portal
 * The unlock is a signed cookie, so links never ship in the page for anyone who hasn't earned them.
 */
export const TIERS = ['open', 'email', 'qualified', 'portal'] as const
export type Tier = (typeof TIERS)[number]
export const COOKIE = 'alpha_goods'
const rank = (t: string) => TIERS.indexOf(t as Tier)
const mac = (t: string) => createHmac('sha256', (process.env.PAYLOAD_SECRET || '') + ':goods').update(t).digest('hex').slice(0, 32)

export const sign = (t: 'email' | 'qualified') => `${t}.${mac(t)}`
/** The highest tier this visitor has unlocked (0 = open only). */
export function granted(cookie?: string | null) {
  const [t, sig] = (cookie || '').split('.')
  if (!t || !sig || rank(t) < 1 || rank(t) > 2) return 0
  const a = Buffer.from(sig), b = Buffer.from(mac(t))
  return a.length === b.length && timingSafeEqual(a, b) ? rank(t) : 0
}
export const allows = (level: number, tier?: string | null) => rank(tier || 'email') <= level
