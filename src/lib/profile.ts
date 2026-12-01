/** The owner's Alpha profile, written in the portal and stored on the lead (leads.profile). Becomes their brand page at launch. */

export const SERVICES = ['Injectables', 'Lasers', 'Facials', 'Skincare', 'Wellness', 'Weight loss', 'Hormone therapy', 'Body'] as const

export type ProfileLoc = { name: string; address: string }
export type Profile = {
  practice: string; opened: string; services: string[]
  founder: string; credentials: string
  why: string; proud: string; whyAlpha: string
  locations: ProfileLoc[]
  savedAt?: string
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').slice(0, max) : '')

/** Accepts anything (request body, stored json) and returns a clean profile. */
export function cleanProfile(raw: unknown): Profile {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const svc = Array.isArray(r.services) ? r.services.filter((s): s is string => (SERVICES as readonly string[]).includes(s as string)) : []
  const locs = Array.isArray(r.locations) ? r.locations.slice(0, 20) : []
  return {
    practice: str(r.practice, 120), opened: str(r.opened, 12),
    services: [...new Set(svc)],
    founder: str(r.founder, 120), credentials: str(r.credentials, 120),
    why: str(r.why, 2000), proud: str(r.proud, 2000), whyAlpha: str(r.whyAlpha, 2000),
    locations: locs.map((l) => { const o = (l && typeof l === 'object' ? l : {}) as Record<string, unknown>; return { name: str(o.name, 80), address: str(o.address, 200) } }),
    ...(typeof r.savedAt === 'string' ? { savedAt: r.savedAt } : {}),
  }
}

/** The checklist the portal and the partnerships view both show. */
export function profileChecks(p: Profile) {
  const has = (s: string) => s.trim().length > 0
  return [
    { t: 'Practice basics', ok: has(p.practice) && has(p.opened) && p.services.length > 0 },
    { t: 'Founder', ok: has(p.founder) && has(p.credentials) },
    { t: 'Practice story', ok: has(p.why) && has(p.proud) },
    { t: 'Why Alpha', ok: has(p.whyAlpha) },
    { t: 'Locations', ok: p.locations.some((l) => has(l.name)) },
  ]
}

export const profilePct = (p: Profile) => { const c = profileChecks(p); return Math.round(c.filter((x) => x.ok).length / c.length * 100) }
