import type { Payload } from 'payload'

/**
 * The old site's Goodies (Webflow collection 644c28b285dca881a7456b0c, read Dec 2 2026), ported to Resources.
 * Titles and summaries are the old site's own words (only whitespace and one typo fixed, marked below).
 * Each one is created once, by slug; after that the CMS owns it. Files and covers are copied off the Webflow CDN
 * into our own media, so they survive the domain move.
 */
type G = { access?: 'open' | 'email' | 'qualified' | 'portal'; slug: string; title: string; summary?: string; category: 'M&A' | 'Marketing' | 'Growth' | 'Operations'; kind: string; order: number; value?: string; cover?: string; file?: string; link?: string; featured?: boolean; live?: boolean }
const CDN = 'https://cdn.prod.website-files.com/641dfbb4342ca749a5c98e26/'
const OLD = 'https://uploads-ssl.webflow.com/641dfbb4342ca749a5c98e26/'

const GOODS: G[] = [
  { access: 'portal', slug: 'med-spa-m-a-blueprint', title: 'Med Spa M&A Blueprint', kind: '8-course masterclass', category: 'M&A', order: 0, value: '$499', featured: true,
    summary: 'A detailed picture into what you can expect from the process of partnership', // old site: "A Detailed Picture in to what..."
    cover: CDN + '661aa7bf8bda4a590ad94cfa_MASTERCLASS.jpg', link: 'https://partnerwithalpha.com/8-course-serires' },
  { access: 'qualified', slug: 'the-ultimate-guide-to-selling-your-med-spa', title: 'The Ultimate Guide to Selling Your Med Spa', kind: 'eBook', category: 'M&A', order: 1, value: '$49',
    cover: OLD + '661ac48a9c4f9ef6b38ea643_sellinh.jpg', file: OLD + '661ac62654b9f3c84bc7622b_AlphaEbook_Apr2024%202.pdf' },
  { access: 'qualified', slug: 'the-ultimate-med-spa-m-a-checklist', title: 'The Ultimate Med Spa M&A Checklist', kind: 'Cheat sheet', category: 'M&A', order: 2, value: '$29',
    cover: OLD + '661aa9a2ce69af0c086939cd_MAPDF.jpg', file: OLD + '661ab494ed163eab8fe6b823_M%26ACheatSheet.pdf' },
  { access: 'qualified', slug: 'the-5-biggest-mistakes-med-spa-owners-make-when-selling-their-medical-spa', title: 'The 5 Biggest Mistakes Med Spa Owners Make When Selling Their Medical Spa', summary: 'An exclusive webinar', kind: 'Webinar', category: 'M&A', order: 3, value: '$29',
    cover: CDN + '661aa9f90e5f306f0bb13fee_WEBINAR.jpg', link: 'https://vimeo.com/934303269' },
  { access: 'portal', slug: 'med-spa-business-valuation', title: 'Med Spa Business Valuation', kind: 'Valuation', category: 'M&A', order: 4, value: '$15,000', cover: OLD + '661ab7789a7d8010ba3ac97a_bvaluation.jpg' },
  { access: 'portal', slug: 'in-depth-p-l-opportunity-analysis', title: 'In-Depth P&L Opportunity Analysis', kind: 'Analysis', category: 'M&A', order: 5, value: '$2,500', cover: OLD + '661ab857d9de9738d6071c61_pl.jpg' },
  { slug: 'social-media-toolkit', title: 'Social Media Toolkit', summary: 'Every Tool You Need for Scaling to 30K+ Followers', kind: 'eBook', category: 'Marketing', order: 1, value: '$197 value',
    cover: CDN + '644c2a0c69e29b4f8453764b_socialmediatoolkit%40600x.png', file: CDN + '645034d9c8ee4f474edfc940_ResourcesEbook_Reduced.pdf' },
  { slug: 'gbp-optimization-checklist', title: 'GBP Optimization Checklist', kind: 'Checklist', category: 'Marketing', order: 2, value: '$99',
    cover: CDN + '6851ea6d02d2acaa954f486b_gbp.jpg', link: 'https://docs.google.com/document/d/1qvOKuZw8y700FmzERbazYWnKN7XnTf1EREYS3MWtPLk/edit?usp=sharing' },
  { slug: 'content-calendar-template', title: 'Content Calendar Template', summary: 'Plan your social media content, because if you fail to plan you plan to fail.', kind: 'Template', category: 'Marketing', order: 3,
    link: 'https://docs.google.com/spreadsheets/d/16lvm8rJ7VzRMKxsTSd6oZBE4-5ZJV3U46x-SnOpGRVU/edit?usp=sharing' }, // old name "Content Calendar 2024 Template"; the year dropped
  { slug: 'youtube-ad-scripts', title: 'YouTube Ad Scripts', kind: 'Scripts', category: 'Marketing', order: 4, value: '$6,997 value',
    cover: CDN + '644c2a4385dca872c6457dae_ty-cover%40600x.png', link: 'https://docs.google.com/document/d/1KGbt9d6aKEuhysCwemtVSB21BjMw3-_yXggrvDhoEwo/edit' },
  { slug: 'med-spa-ads-that-actually-convert', title: 'Med Spa Ads that Actually Convert', kind: 'Masterclass', category: 'Marketing', order: 5, value: '$497 value',
    cover: CDN + '644c2ab73d60eebd54f947be_trainingcover%40600x.png', link: 'https://vimeo.com/819290864' },
  { slug: 'strategy-to-boost-engagement-on-instagram', title: 'Strategy to Boost Engagement on Instagram', kind: '30-minute strategy', category: 'Marketing', order: 6, live: false, // a draft on the old site
    file: CDN + '657759c23c59917cf8b0dcec_30-MinuteIGStrategy.pdf' },
  { slug: 'influencer-contract', title: 'Influencer Contract', summary: 'Find and Manage Influencers that Don’t Ruin Your Life', kind: 'Template', category: 'Marketing', order: 7, value: '$397 value', live: false, // a draft on the old site
    cover: CDN + '644c28c38ea53a018c7f8887_influencers%40600x.png', file: CDN + '6450330f7255a8bb26ab873e_InfluencerContract_alpha.pdf' },
  { access: 'open', slug: '3-minute-consult', title: '3 Minute Consult', summary: 'Double or Even Triple the Lifetime Value of Each New Patient', kind: 'Playbook', category: 'Growth', order: 1, value: '$197 value',
    cover: CDN + '644c2900b9ee913f4ce9ce1d_3%20minute%202%40600x.png', file: CDN + '645033b5942bde2fe418fd38_3MinuteConsult_alpha.pdf' },
  { slug: 'reactivation-campaign', title: 'Reactivation Campaign', summary: 'Turn Inactive Patients Into Top Spenders with Three Simple Text Messages', kind: 'Scripts', category: 'Growth', order: 2, value: '$297 value',
    cover: CDN + '644c2a786c26134b900b93e6_sms%40600x.png', link: 'https://docs.google.com/document/d/1iTUpl723n2N3KQXjwEdaUF47-8MEP_NWg-NWluwrKHg/edit' },
  { access: 'open', slug: 'med-spa-scoreboard', title: 'Med Spa Scoreboard', kind: 'Template', category: 'Operations', order: 1, value: '$49',
    cover: CDN + '683a1a5cec84a932799c4227_661ac48a9c4f9ef6b38ea643_sellinh2.jpg', link: 'https://docs.google.com/spreadsheets/d/1KWyL7k0McZ2Ovkk_TVZZ7fadrQeGFhs5YgUVNe8ku3E/edit?gid=0#gid=0' },
]

async function copy(p: Payload, src: string, alt: string) {
  const r = await fetch(src, { signal: AbortSignal.timeout(30000) })
  if (!r.ok) throw new Error(`${r.status} ${src}`)
  const buf = Buffer.from(await r.arrayBuffer())
  const type = r.headers.get('content-type') || (src.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg')
  const name = 'resource-' + decodeURIComponent(src.split('/').pop() || 'file').replace(/^[0-9a-f]{24}_/, '').replace(/[^\w.-]+/g, '-')
  return (await p.create({ collection: 'media', data: { alt }, file: { data: buf, mimetype: type, name, size: buf.length } })).id as number
}

export async function importResources(p: Payload, { files }: { files: boolean }) {
  let made = 0
  for (const g of GOODS) {
    const have = (await p.find({ collection: 'resources', where: { slug: { equals: g.slug } }, limit: 1, depth: 0, overrideAccess: true })).totalDocs
    if (have) continue
    const cover = files && g.cover ? await copy(p, g.cover, g.title).catch((e) => { p.logger.warn(`resources: cover for ${g.slug} skipped (${(e as Error).message})`); return undefined }) : undefined
    const file = files && g.file ? await copy(p, g.file, g.title).catch((e) => { p.logger.warn(`resources: file for ${g.slug} skipped (${(e as Error).message})`); return undefined }) : undefined
    if (g.file && !file) continue // try again next deploy rather than publish a card with nothing behind it
    await p.create({ collection: 'resources', overrideAccess: true, data: {
      title: g.title, slug: g.slug, summary: g.summary || '', category: g.category, kind: g.kind, order: g.order, value: g.value || '', link: g.link || '',
      featured: !!g.featured, gated: (g.access || 'email') !== 'open', access: g.access || 'email', live: g.live !== false, ...(cover ? { cover } : {}), ...(file ? { file } : {}),
    } as never })
    made++
  }
  if (made) p.logger.info(`resources: ported ${made} from the old site's Goodies`)
}
