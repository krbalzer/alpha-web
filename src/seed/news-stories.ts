import type { Payload } from 'payload'

/**
 * Story layer for News (Dec 2026): sentence-case headline, standfirst, a short story in our voice and the verbatim
 * quotes from each release, tied to the person so their photo shows; plus category and brand (the old import had
 * neither, so the "In this story" box and Since partnering timeline were empty). Story copy is drafted from the
 * releases for review; quotes are word for word from them. Applied once per story: anything with a story already
 * is left alone, so CMS edits win. Laser Center of Marin: no quote or line about who runs it.
 */
type Q = { text: string; name: string; role?: string }
type S = { slug: string; ptr: number | null; category: string; headline: string; standfirst: string; story: string[]; quotes?: Q[] }
const STORIES: S[] = [
  {
    "slug": "thurston-partners-with-esthetics-center-forms-alpha-aesthetics-partners",
    "ptr": 1,
    "category": "Network",
    "headline": "Thurston Group and Esthetics Center form Alpha",
    "standfirst": "Esthetics Center in Sacramento becomes the anchor practice of a new partnership of medical aesthetics practices.",
    "story": [
      "Alpha started with one practice. In April 2023, Thurston Group, a private equity firm focused on healthcare services, partnered with Esthetics Center, a medical spa group based in Sacramento, to form Alpha Aesthetics Partners.",
      "Alpha was set up to partner with medical aesthetics practices across the country. Esthetics Center became its anchor affiliate, the first practice in what is now a national network."
    ],
    "quotes": [
      {
        "text": "Together, we will expand Alpha Aesthetics Partners, enabling us to offer patients even more innovative and effective treatments, while providing our partner practices with the resources they need to grow and thrive.",
        "name": "Dan Davis",
        "role": "Managing Director, Thurston Group"
      }
    ]
  },
  {
    "slug": "holden-timeless-beauty-partners-with-alpha-aesthetics-partners",
    "ptr": 2,
    "category": "New partner",
    "headline": "Holden Timeless Beauty joins Alpha",
    "standfirst": "Dr. Amanda Holden’s Southern California practice becomes Alpha’s second partner.",
    "story": [
      "Holden Timeless Beauty is led by Dr. Amanda Holden, MD, a double board-certified physician in Emergency Medicine and Medical Aesthetics, and Katie Martin, MSPAS, PA-C. The practice built its name in Southern California on education and a mission to teach people how to age agelessly.",
      "In June 2023 it became Alpha’s second partner, the practice that helped shape how every partnership since has been launched."
    ],
    "quotes": [
      {
        "text": "At Holden Timeless Beauty, our commitment has always been to provide the highest standard of care and to teach people how to age agelessly.",
        "name": "Dr. Amanda Holden",
        "role": "Founder"
      },
      {
        "text": "Dr. Holden is truly an industry leader that will help us elevate all of our Alpha partners.",
        "name": "Thomas Crossen",
        "role": "Chief Operations Officer, Alpha (2023)"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-announces-partnership-with-refined-aesthetics",
    "ptr": 3,
    "category": "New partner",
    "headline": "Refined Aesthetics joins Alpha",
    "standfirst": "Sarah Safa’s practice in Leesburg, Virginia becomes partner 003.",
    "story": [
      "Refined Aesthetics, led by Sarah Safa, PA-C, is a medical aesthetics practice in Leesburg, Virginia. Sarah is a national trainer for Allergan, Revance and Galderma.",
      "Refined joined Alpha in July 2023, and it has kept growing since: new treatment rooms upstairs, and later Blossom Medical in Winchester, now Refined at Blossom."
    ],
    "quotes": [
      {
        "text": "Joining forces with Alpha Aesthetics Partners is a significant step forward for Refined Aesthetics.",
        "name": "Sarah Safa",
        "role": "Founder"
      },
      {
        "text": "Together, we will continue to challenge the industry status quo and provide our partners with the tools to excel.",
        "name": "John Wheeler"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-announces-strategic-partnership-with-the-laser-center-of-marin",
    "ptr": 5,
    "category": "New partner",
    "headline": "Laser Center of Marin joins Alpha",
    "standfirst": "A Northern California practice with more than twenty years of cosmetic and laser care becomes partner 005.",
    "story": [
      "The Laser Center of Marin has delivered cosmetic and laser treatments in Northern California for more than twenty years. It joined Alpha in November 2023, bringing the network to Marin County."
    ],
    "quotes": [
      {
        "text": "The partnership with The Laser Center of Marin aligns perfectly with our mission.",
        "name": "John Wheeler"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-welcomes-the-williams-center-and-dr-edwin-williams",
    "ptr": 6,
    "category": "New partner",
    "headline": "The Williams Center joins Alpha",
    "standfirst": "Dr. Edwin Williams’ facial plastic surgery practice in upstate New York becomes partner 006.",
    "story": [
      "Dr. Edwin Williams III, MD, FACS, founded The Williams Center in 1993. It brings together facial plastic surgery, medical spa services and hair restoration, and Dr. Williams, a past president of the American Academy of Facial Plastic and Reconstructive Surgery, runs a fellowship that trains two facial plastic surgeons each year.",
      "The Williams Center joined Alpha in December 2023, adding surgery to the network."
    ],
    "quotes": [
      {
        "text": "This collaboration not only elevates our patient experience but also allows me to leverage my three decades of expertise.",
        "name": "Dr. Edwin Williams",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "refined-aesthetics-expands-to-new-heights",
    "ptr": 3,
    "category": "Opening",
    "headline": "Refined Aesthetics opens “The Penthouse”",
    "standfirst": "The floor above the Leesburg practice becomes new treatment rooms.",
    "story": [
      "Refined Aesthetics converted the floor above its Leesburg space into new treatment rooms, a space the team calls “The Penthouse.” The expansion gives the practice room for more appointments without changing how it cares for patients."
    ],
    "quotes": [
      {
        "text": "We are starting to get more of an emotional response from our patients when they come to visit us here.",
        "name": "Sarah Safa",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "anne-therese-aesthetic-medicine-joins-alpha-aesthetics-partners",
    "ptr": 7,
    "category": "New partner",
    "headline": "Anne Therese Aesthetic Medicine joins Alpha",
    "standfirst": "Dr. Anne Therese Stubbs’ practice in Columbus, Ohio becomes partner 007 and takes the network into Ohio and Florida.",
    "story": [
      "Dr. Anne Therese Stubbs spent ten years as an ER doctor before she opened her practice in 2005. She has trained hundreds of injectors across the country as faculty for ZO Skin Health and Galderma.",
      "Anne Therese Aesthetic Medicine joined Alpha in January 2024 with locations in Columbus, Ohio and Cape Coral, Florida. A new clinic in Bonita Springs followed in 2025."
    ],
    "quotes": [
      {
        "text": "Partnering with Alpha allows us to collaborate with top experts nationwide, elevating our training and patient experience.",
        "name": "Dr. Anne Therese Stubbs",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-announces-partnership-with-rn-esthetics-led-by-michelle-doran",
    "ptr": 8,
    "category": "New partner",
    "headline": "RN Esthetics joins Alpha",
    "standfirst": "Michelle Doran’s award-winning practice on Massachusetts’ North Shore becomes partner 008.",
    "story": [
      "RN Esthetics was founded in 2012 and grew to three locations on the North Shore of Massachusetts. Michelle Doran leads it, and she is a National Trainer for Allergan Medical Aesthetics and clinical faculty for The Academy for Injection Anatomy.",
      "RN Esthetics joined Alpha in May 2024, the network’s first practice in Massachusetts."
    ],
    "quotes": [
      {
        "text": "This partnership with Alpha Aesthetics Partners opens significant opportunities for RN Esthetics to enhance our patient care by tapping into extensive resources and collaborating with other leading practices.",
        "name": "Michelle Doran",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-welcomes-dontage-into-its-growing-network",
    "ptr": 9,
    "category": "New partner",
    "headline": "Dontage joins Alpha",
    "standfirst": "Waseem Garbia’s practice in Fairfax, Virginia becomes partner 009.",
    "story": [
      "Waseem Garbia, PA-C, founded Dontage in Fairfax, Virginia. A PA for more than 20 years, he is a national trainer for Allergan and Revance and received Aesthetic Intel’s Aesthetic Training Institute of the Year award in 2024 and 2026.",
      "Dontage joined Alpha in May 2024."
    ],
    "quotes": [
      {
        "text": "This partnership allows us to elevate our patient care by leveraging extensive resources and collaborating with other esteemed practices.",
        "name": "Waseem Garbia",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "holden-timeless-beauty-opens-5th-southern-california-location",
    "ptr": 2,
    "category": "Opening",
    "headline": "Holden Timeless Beauty opens in San Diego",
    "standfirst": "HTB’s first full-service San Diego location opens in Mission Valley.",
    "story": [
      "Holden Timeless Beauty opened HTB San Diego in Mission Valley, its first full-service location in the city, with injectables, esthetician services and laser treatments. It was the first new location Alpha built from the ground up with a partner."
    ],
    "quotes": [
      {
        "text": "It’s always been my dream to serve this area that I grew up in.",
        "name": "Dr. Amanda Holden",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-announces-significant-growth-and-new-state-expansions",
    "ptr": null,
    "category": "Network",
    "headline": "Alpha’s first half of 2024: three partners, three new states",
    "standfirst": "Anne Therese, RN Esthetics and Dontage join, and the network reaches Ohio, Florida and Massachusetts.",
    "story": [
      "In the first half of 2024, Alpha closed three partnerships, Anne Therese Aesthetic Medicine, RN Esthetics and Dontage, adding eight locations and three states. Refined Aesthetics opened its expansion space, and construction finished on HTB’s new San Diego location.",
      "Henry Neely joined as CFO and Arcot Prakash as CIO."
    ],
    "quotes": [
      {
        "text": "Our success lies in our expansive M&A pipeline, great integrations, world-class operations team, and obsession with our partner experience.",
        "name": "John Wheeler"
      }
    ]
  },
  {
    "slug": "alphas-inaugural-partnercon-a-time-to-remember-in-nashville-tn",
    "ptr": null,
    "category": "Event",
    "headline": "The first PartnerCon, in Nashville",
    "standfirst": "Partners from across the country meet in person for the first time.",
    "story": [
      "Alpha held its first PartnerCon in Nashville in October 2024. It opened with the Alpha Vision Summit, two days for the Alpha team, before partners arrived for the main event.",
      "Over the weekend: 12 presentations, 4 panel discussions, 8 awards, 110 attendees, 7 sponsors and one mechanical bull. PartnerCon now happens every year."
    ]
  },
  {
    "slug": "seaside-aesthetics-joins-the-rn-esthetics-family-through-alpha-aesthetics-partners",
    "ptr": 8,
    "category": "Network",
    "headline": "Seaside Aesthetics joins RN Esthetics",
    "standfirst": "Susan Goldberg’s Marblehead practice and her patients come into RN Esthetics.",
    "story": [
      "Susan Goldberg, BSN, RN/CRNA, spent 25 years in anesthesia before turning to aesthetic medicine, and spent nine years building Seaside Aesthetics in Marblehead, Massachusetts. In October 2024 she and her aesthetician, Patty Tavella, joined the RN Esthetics team."
    ],
    "quotes": [
      {
        "text": "I wanted to make sure my practice was going to be in safe hands. The only place in the North Shore that I would enjoy is RN Esthetics.",
        "name": "Susan Goldberg",
        "role": "Seaside Aesthetics"
      }
    ]
  },
  {
    "slug": "esthetics-center-expands-flagship-location-in-el-dorado-hills",
    "ptr": 1,
    "category": "Opening",
    "headline": "Esthetics Center adds treatment rooms in El Dorado Hills",
    "standfirst": "A storage room and photo studio become two treatment rooms at the flagship.",
    "story": [
      "Esthetics Center converted a storage room and photo studio at its El Dorado Hills flagship into two treatment rooms and two offices, adding more than 600 square feet for a practice that kept outgrowing its space."
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-announces-strategic-partnership-with-inbloom-health-medispa",
    "ptr": 11,
    "category": "New partner",
    "headline": "InBloom Health + Medispa joins Alpha",
    "standfirst": "Dr. Tanya Lawson’s practice in Londonderry, New Hampshire becomes partner 011.",
    "story": [
      "Dr. Tanya Lawson, a naturopathic doctor, has combined naturopathic principles with injectables and laser treatments since 2006. Her practice, InBloom Health + Medispa in Londonderry, New Hampshire, joined Alpha in January 2025."
    ],
    "quotes": [
      {
        "text": "It enables us to enhance our service offerings and reach a broader patient base with our distinctive aesthetic treatments.",
        "name": "Dr. Tanya Lawson",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-reflects-on-a-year-of-growth-community-and-innovation-in-2024",
    "ptr": null,
    "category": "Network",
    "headline": "Alpha’s 2024: from 14 locations to 25",
    "standfirst": "Six partners became twelve, four states became ten, and providers could become owners.",
    "story": [
      "In 2024 Alpha grew from 14 to 25 locations and from 6 partner practices to 12, across 10 states. Providers grew from 87 to 155.",
      "The year also brought AlphaShares, which lets providers own part of the company; Mastermind Groups for partners on Slack; Alpha Aesthetics University and the AIM series; and the first PartnerCon, in Nashville."
    ],
    "quotes": [
      {
        "text": "To work with us means you have the opportunity to own a piece of the company; to partner with us means you can take care of your people.",
        "name": "John Wheeler"
      }
    ]
  },
  {
    "slug": "flawless-med-spa-wellness-joins-alpha-aesthetics-partners-network-of-leading-practices",
    "ptr": 12,
    "category": "New partner",
    "headline": "Flawless Medspa & Wellness joins Alpha",
    "standfirst": "Heather Badal’s Albuquerque practice becomes partner 012 and brings the network to New Mexico.",
    "story": [
      "Heather Badal built Flawless in Albuquerque around belonging and confidence, with injectables, laser treatments and body contouring. It joined Alpha in January 2025, the network’s first practice in New Mexico."
    ],
    "quotes": [
      {
        "text": "Partnering with Alpha is more than a milestone—it's a dream come true.",
        "name": "Heather Badal",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-welcomes-mint-needle-as-its-newest-partner",
    "ptr": 13,
    "category": "New partner",
    "headline": "Mint & Needle joins Alpha",
    "standfirst": "Brandi Gregge’s Delaware practice becomes partner 013.",
    "story": [
      "Brandi Gregge, MSN, FNP-BC, founded Mint & Needle in Delaware in 2019. The practice combines regenerative medicine, injectables, skin rejuvenation and body contouring, and makes its own medical-grade skincare line. It joined Alpha in March 2025 with two locations."
    ],
    "quotes": [
      {
        "text": "Being in a smaller market, I know how important it is to expand access to high-quality, cutting-edge aesthetic care.",
        "name": "Brandi Gregge",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-expands-national-platform-with-new-esthetics-center-clinic-in-fair-oaks-ca",
    "ptr": 1,
    "category": "Opening",
    "headline": "Esthetics Center opens in Fair Oaks",
    "standfirst": "A new clinic, built from the ground up, joins El Dorado Hills, Rocklin and Sacramento.",
    "story": [
      "Esthetics Center opened its newest clinic in Fair Oaks, California in July 2025, built from the ground up with Alpha. It joins the practice’s locations in El Dorado Hills, Rocklin and Sacramento."
    ],
    "quotes": [
      {
        "text": "Through our partnership with Alpha, we’ve been able to scale thoughtfully while maintaining the high clinical standards and personalized approach that define Esthetics Center.",
        "name": "Dr. Reginald Rice",
        "role": "Medical Director, Esthetics Center"
      },
      {
        "text": "This opening reflects how Alpha builds—with excellence, intentionality, and deep respect for the brand identity that makes each of our partners special.",
        "name": "John Wheeler"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-expands-national-platform-with-opening-of-anne-therese-aesthetic-medicine-clinic-in-bonita-springs-fl",
    "ptr": 7,
    "category": "Opening",
    "headline": "Anne Therese opens in Bonita Springs",
    "standfirst": "The practice’s fourth location opens in Southwest Florida.",
    "story": [
      "Anne Therese Aesthetic Medicine opened its fourth location in Bonita Springs, Florida in August 2025, a new clinic offering the full range of medical spa and esthetician services."
    ],
    "quotes": [
      {
        "text": "Opening our fourth location is a tremendous milestone.",
        "name": "Dr. Anne Therese Stubbs",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-proudly-announces-prive-med-spa-as-its-newest-partner",
    "ptr": 14,
    "category": "New partner",
    "headline": "Privé Med Spa joins Alpha",
    "standfirst": "The Kentucky practice founded by Brandice Harrison and Becky McDonald becomes partner 014.",
    "story": [
      "Privé Med Spa in Kentucky was co-founded by Brandice Harrison, PA-C, and Becky McDonald. The practice offers injectables, skin rejuvenation, laser treatments, body contouring, wellness therapies and medical-grade skincare. It joined Alpha in December 2025."
    ],
    "quotes": [
      {
        "text": "We are so grateful for our partnership with Alpha Aesthetics Partners and the opportunity it has given us to become a better version of Privé.",
        "name": "Brandice Harrison",
        "role": "Co-founder"
      }
    ]
  },
  {
    "slug": "alpha-aesthetics-partners-expands-presence-in-california-and-enters-colorado-through-partnership-with-preva-aesthetics",
    "ptr": 16,
    "category": "New partner",
    "headline": "Preva Aesthetics joins Alpha, and the network reaches Colorado",
    "standfirst": "Michelle Paty’s practice in Denver and Encinitas becomes partner 016, Alpha’s first in Colorado.",
    "story": [
      "Preva Aesthetics was built around preventative treatment and natural-looking results. Michelle Paty, MSN, CPNP-AC, FNP-C, founded the practice and still leads it as lead injector, with locations in Denver and Encinitas.",
      "Partnership gives the practice the bandwidth to grow its training program and open new locations, in her words, “without losing what makes Preva, Preva.”"
    ],
    "quotes": [
      {
        "text": "I had a huge vision for where I wanted Preva to go, and I hit my limit as a solo entrepreneur trying to meet it.",
        "name": "Michelle Paty",
        "role": "Founder"
      },
      {
        "text": "What stood out about Preva was the standard.",
        "name": "John Wheeler"
      }
    ]
  },
  {
    "slug": "lexrx-joins-alpha",
    "ptr": 15,
    "category": "New partner",
    "headline": "LexRx joins Alpha",
    "standfirst": "Alexa Nicholls Costa’s Boston practices and her training program, Inject with Lex, become partner 015.",
    "story": [
      "Alexa Nicholls Costa, NP, founded LexRx in 2015 as a single injectables clinic. It grew into four practices across Massachusetts, and alongside them she built Inject with Lex, which trains and mentors clinicians entering aesthetic medicine.",
      "LexRx joined Alpha in March 2026. Inject with Lex later became the foundation of Practice Aesthetics."
    ],
    "quotes": [
      {
        "text": "This partnership allows us to continue building on what makes LexRx special—delivering exceptional patient care and supporting providers—while expanding our reach and impact in a meaningful way.",
        "name": "Alexa Nicholls Costa",
        "role": "Founder"
      }
    ]
  },
  {
    "slug": "blossom-medical-joins-refined-aesthetics",
    "ptr": 3,
    "category": "Opening",
    "headline": "Blossom Medical joins Refined Aesthetics",
    "standfirst": "Dr. Lynn Nieman’s Winchester practice joins Refined, the start of Refined at Blossom.",
    "story": [
      "Dr. Lynn Nieman, a board-certified anesthesiologist with advanced training in aesthetic medicine, founded Blossom Medical in Winchester, Virginia. In August 2025 she and her team joined Refined Aesthetics, led by Sarah Safa, MS, PA-C.",
      "It was the first chapter of what became Refined at Blossom."
    ],
    "quotes": [
      {
        "text": "I'm honored to join a team that leads with integrity, prioritizes education, and shares my passion for helping patients look and feel their best.",
        "name": "Dr. Lynn Nieman",
        "role": "Founder, Blossom Medical"
      },
      {
        "text": "Lynn is an exceptional provider and a natural leader.",
        "name": "Sarah Safa",
        "role": "Founder, Refined Aesthetics"
      }
    ]
  },
  {
    "slug": "practice-aesthetics-launches",
    "ptr": null,
    "category": "Network",
    "headline": "Alpha launches Practice Aesthetics",
    "standfirst": "Inject with Lex becomes a national, university-based clinical education platform.",
    "story": [
      "Practice Aesthetics builds on Inject with Lex, the clinical education business Alexa Nicholls Costa founded and brought to Alpha with LexRx. It already partners with Boston College, Columbia University, the University of North Carolina at Chapel Hill and the University of Pennsylvania School of Nursing.",
      "The platform combines university certificate programs, online education, hands-on clinical training and continuing professional development, and it connects all of it to Alpha’s partner practices. Inject with Lex courses move to the Practice Aesthetics name beginning in 2027."
    ],
    "quotes": [
      {
        "text": "Practice Aesthetics represents what we believe is a first-of-its-kind approach in our specialty, connecting high-quality university-based education with a national network of medical aesthetics practices to support clinicians throughout their careers.",
        "name": "John Wheeler"
      }
    ]
  }
]

const para = (text: string) => ({ type: 'paragraph', version: 1, direction: 'ltr', format: '', indent: 0, textFormat: 0, children: [{ type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' }] })
const doc = (ps: string[]) => ({ root: { type: 'root', version: 1, direction: 'ltr', format: '', indent: 0, children: ps.map(para) } })
const norm = (s: string) => s.toLowerCase().replace(/^dr\.?\s+/, '').replace(/[^a-z ]/g, '').trim()

/** Corrections to stories already in the CMS (the layer above only fills empty ones). Each swaps one exact phrase, once. */
const FIXES: { slug: string; was: string; now: string }[] = [
  // PTR 007 (Dec 2026): Dr. Anne is an ER doctor; she never said she was board-certified in aesthetic medicine
  { slug: 'anne-therese-aesthetic-medicine-joins-alpha-aesthetics-partners', was: 'Dr. Anne Therese Stubbs opened her practice in 2005. She is board-certified in aesthetic medicine and has trained', now: 'Dr. Anne Therese Stubbs spent ten years as an ER doctor before she opened her practice in 2005. She has trained' },
  // PTR 009 (Dec 8): Aesthetic Intel gave Waseem an award; he didn't found it. His own record: national trainer for Allergan and Revance
  { slug: 'alpha-aesthetics-partners-welcomes-dontage-into-its-growing-network', was: 'He has more than 20 years of experience with aesthetic injectables, founded the injector training company Aesthetic Intel, and has served on advisory boards for Allergan and Revance.', now: "A PA for more than 20 years, he is a national trainer for Allergan and Revance and received Aesthetic Intel’s Aesthetic Training Institute of the Year award in 2024 and 2026." },
]
async function fixNewsStories(p: Payload) {
  for (const f of FIXES) {
    const a = (await p.find({ collection: 'articles', where: { slug: { equals: f.slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as { id: number; story?: unknown } | undefined
    const j = JSON.stringify(a?.story || '')
    if (!a || !j.includes(f.was)) continue
    await p.update({ collection: 'articles', id: a.id, overrideAccess: true, data: { story: JSON.parse(j.split(f.was).join(f.now)) } as never })
    console.log(`news: corrected ${f.slug}`)
  }
}

export async function applyNewsStories(p: Payload) {
  const [team, founders, brands] = await Promise.all([
    p.find({ collection: 'team', limit: 500, depth: 0, pagination: false, overrideAccess: true, select: { name: true, title: true } as never }),
    p.find({ collection: 'founders', limit: 500, depth: 0, pagination: false, overrideAccess: true, select: { name: true } as never }),
    p.find({ collection: 'brands', limit: 200, depth: 0, pagination: false, overrideAccess: true, select: { ptr: true } as never }),
  ])
  const T = team.docs as unknown as { id: number; name: string; title?: string | null }[]
  const F = founders.docs as unknown as { id: number; name: string }[]
  const B = brands.docs as unknown as { id: number; ptr: number }[]
  let n = 0
  for (const s of STORIES) {
    const a = (await p.find({ collection: 'articles', where: { slug: { equals: s.slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as { id: number; story?: { root?: { children?: unknown[] } } | null; brands?: unknown[] | null } | undefined
    if (!a || a.story?.root?.children?.length) continue
    const quotes = (s.quotes || []).map((q) => {
      const m = T.find((x) => norm(x.name) === norm(q.name))
      const f = m ? undefined : F.find((x) => norm(x.name) === norm(q.name))
      return { text: q.text, ...(m ? { member: m.id } : {}), ...(f ? { founder: f.id } : {}), ...(m || f ? {} : { name: q.name }), ...(q.role && !m ? { role: q.role } : {}) }
    })
    const b = s.ptr != null ? B.find((x) => x.ptr === s.ptr) : undefined
    await p.update({ collection: 'articles', id: a.id, overrideAccess: true, data: {
      headline: s.headline, standfirst: s.standfirst, story: doc(s.story), category: s.category, quotes,
      ...(b && !(a.brands || []).length ? { brands: [b.id] } : {}),
    } as never })
    n++
  }
  if (n) console.log(`news: story layer on ${n} stories`)
  await fixNewsStories(p)
}

/**
 * Cover photos for the stories that came in without one (Dec 2026, Kevin's picks):
 * Practice Aesthetics: the homepage Practice section background; LexRx: the brand page's practice (intro) photo;
 * Blossom: the Refined at Blossom Winchester location photo. Only where the cover is empty.
 */
export async function setNewsCovers(p: Payload, opts: { blob: boolean }) {
  const media = async (filename: string) => ((await p.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })).docs[0] as { id: number } | undefined)?.id
  const practice = async () => {
    const have = await media('placed-home-practice-bg.jpg')
    if (have || !opts.blob) return have
    const fs = await import('node:fs'), path = await import('node:path')
    const data = fs.readFileSync(path.join(process.cwd(), 'public/home/practice-bg.jpg'))
    const m = await p.create({ collection: 'media', data: { alt: 'Practice Aesthetics' } as never, file: { data, mimetype: 'image/jpeg', name: 'placed-home-practice-bg.jpg', size: data.length } })
    return m.id as number
  }
  const lexrx = async () => {
    const b = (await p.find({ collection: 'brands', where: { slug: { equals: 'lexrx' } }, limit: 1, depth: 0 })).docs[0] as { practice?: { image?: number | { id: number } | null } | null } | undefined
    const img = b?.practice?.image
    return typeof img === 'object' && img ? img.id : img || undefined
  }
  const COVERS: [string, () => Promise<number | undefined>][] = [
    ['practice-aesthetics-launches', practice],
    ['lexrx-joins-alpha', lexrx],
    ['blossom-medical-joins-refined-aesthetics', () => media('placed-ra-location-winchester.jpg')],
  ]
  for (const [slug, pick] of COVERS) {
    const a = (await p.find({ collection: 'articles', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as { id: number; cover?: unknown } | undefined
    if (!a || a.cover) continue
    const id = await pick().catch(() => undefined)
    if (id) { await p.update({ collection: 'articles', id: a.id, overrideAccess: true, data: { cover: id } as never }); console.log(`news: cover set (${slug})`) }
  }
}
