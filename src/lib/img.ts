/**
 * Responsive images through Vercel's optimizer: AVIF/WebP at the width the layout needs.
 * Blob-hosted and /since-alpha rasters go through it; SVGs, local files and video posters pass straight.
 * Widths must be in next.config images.deviceSizes / imageSizes, quality in images.qualities.
 */
const BLOB = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/.+\.(?:jpe?g|png|webp)(?:\?|$)/i
/** Repo-hosted Since Alpha photos (public/since-alpha) go through the optimizer too. */
const LOCAL = /^\/since-alpha\/.+\.(?:jpe?g|png|webp)$/i
const ok = (u: string) => BLOB.test(u) || LOCAL.test(u)
const Q = 75

export const opt = (u: string | undefined | null, w: number) =>
  !u ? '' : ok(u) ? `/_next/image?url=${encodeURIComponent(u)}&w=${w}&q=${Q}` : u

/** src + srcSet for an <img>; pair with a `sizes` that matches the layout. */
export const pic = (u: string | undefined | null, widths: number[]) => {
  if (!u) return { src: '' }
  if (!ok(u)) return { src: u }
  return { src: opt(u, widths[Math.min(1, widths.length - 1)]), srcSet: widths.map((w) => `${opt(u, w)} ${w}w`).join(', ') }
}
