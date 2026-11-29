/* The one arrow every icon button uses (carousels, maps, list rows). Size comes from CSS. */
export function Arrow({ dir = 'r' }: { dir?: 'l' | 'r' }) {
  return (
    <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true">
      <path d={dir === 'l' ? 'M13 6H1M6 1L1 6l5 5' : 'M1 6h12M8 1l5 5-5 5'} stroke="currentColor" fill="none" strokeWidth="1.2" />
    </svg>
  )
}
