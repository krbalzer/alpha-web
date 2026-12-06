import type { Payload } from 'payload'

/**
 * Hidden News drafts for what is coming, so the story and the release are written before the day.
 * Created once each (by slug), live off; Lauren fills them in and switches Live on at close.
 * Never put deal terms or anything confidential in a draft: it becomes public the moment it goes live.
 */
const DRAFTS: { slug: string; title: string; headline: string; standfirst: string; category: 'New partner' | 'Opening'; published: string; releaseUrl?: string; brand?: string }[] = [
  {
    slug: 'new-partner-vargas',
    title: '[Release headline, as distributed on PR Newswire]',
    headline: '[Practice name] joins Alpha',
    standfirst: '[One or two sentences: who Dr. Vargas is, where the practice is, what partnership means for it.]',
    category: 'New partner' as const,
    published: '2026-12-31T12:00:00.000Z', // placeholder: set to the announcement date
  },
  // on PR Newswire but never on the old site: Lauren pastes the release text, writes the story, switches Live on
  {
    slug: 'lexrx-joins-alpha',
    title: 'Alpha Aesthetics Partners Announces Partnership with LexRx and Inject with Lex',
    headline: 'LexRx joins Alpha',
    standfirst: '[One or two sentences on LexRx, its Boston locations and what partnership means for it.]',
    category: 'New partner', brand: 'lexrx',
    published: '2026-03-18T12:00:00.000Z',
    releaseUrl: 'https://www.prnewswire.com/news-releases/alpha-aesthetics-partners-announces-partnership-with-lexrx-and-inject-with-lex-302717622.html',
  },
  {
    slug: 'blossom-medical-joins-refined-aesthetics',
    title: 'Alpha Aesthetics Partners Expands Northern Virginia Presence with Addition of Blossom Medical to the Refined Aesthetics Team',
    headline: 'Blossom Medical joins Refined Aesthetics',
    standfirst: '[The first chapter of Refined at Blossom: who Blossom is, why Refined, what changes in Winchester.]',
    category: 'Opening', brand: 'refined-aesthetics',
    published: '2025-08-20T12:00:00.000Z',
    releaseUrl: 'https://www.prnewswire.com/news-releases/alpha-aesthetics-partners-expands-northern-virginia-presence-with-addition-of-blossom-medical-to-the-refined-aesthetics-team-302535078.html',
  },
]

export async function ensureNewsDrafts(p: Payload) {
  for (const d of DRAFTS) {
    const have = await p.find({ collection: 'articles', where: { slug: { equals: d.slug } }, limit: 1, depth: 0 })
    if (have.docs.length) continue
    const { brand, ...data } = d
    const b = brand ? (await p.find({ collection: 'brands', where: { slug: { equals: brand } }, limit: 1, depth: 0 })).docs[0] : null
    await p.create({ collection: 'articles', data: { ...data, ...(b ? { brands: [b.id] } : {}), isRelease: true, live: false } })
    console.log(`news: hidden draft created (${d.slug})`)
  }
}
