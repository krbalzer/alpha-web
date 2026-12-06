/**
 * The site's public origin, for canonical links, share images, schema and the sitemap.
 * NEXT_PUBLIC_SITE_URL wins if set. Otherwise Vercel's production address, which becomes
 * partnerwithalpha.com on its own once that domain is attached (redeploy after the cutover).
 */
export const SITE = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/$/, '')

export const abs = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE}${path.startsWith('/') ? '' : '/'}${path}`)

/** Meta description: whole sentences up to ~160 characters, otherwise cut at a word with an ellipsis. */
export const describe = (t?: string | null, max = 160) => {
  const x = (t || '').replace(/\s+/g, ' ').trim()
  if (x.length <= max) return x
  let out = ''
  for (const s of x.match(/[^.!?]+[.!?]+(\s|$)/g) || []) { if ((out + s).length > max) break; out += s }
  out = out.trim()
  return out.length >= 70 ? out : x.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'
}

/** Seconds to ISO 8601 duration (PT1H2M3S), for schema. */
export const isoDuration = (sec?: number | null) => {
  if (!sec || sec <= 0) return undefined
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.round(sec % 60)
  return `PT${h ? h + 'H' : ''}${m ? m + 'M' : ''}${s || (!h && !m) ? s + 'S' : ''}`
}

export const ORG = {
  '@type': 'Organization',
  '@id': `${SITE}/#org`,
  name: 'Alpha Aesthetics Partners',
  url: SITE,
  logo: `${SITE}/brand/alpha-ink.svg`,
  description: 'A national partnership of medical aesthetics practices. Partners keep their brand, their team and their clinical judgment.',
}
