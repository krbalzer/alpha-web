/**
 * Where an On the record row links out to, for rows whose CMS link is empty: a link set in the CMS always wins.
 * By founder, then [start of the title, org, page]. Each page was opened and names that person, or their practice,
 * for that very item (Dec 26). A row with no such page stays unlinked, never an organization's front door.
 */
const AMSPA_2025 = 'https://www.americanmedspa.org/news/the-american-med-spa-association-names-the-distinguished-women-in-medical-aesthetics-2025/'
const AMSPA_MSS24 = 'https://learn.americanmedspa.org/products/medical-spa-show-2024-virtual-education-after-party'
const LAWSON = 'https://www.inbloomhealthnh.com/about/dr-tanya-lawson/'
const WILLIAMS = 'https://www.williamsfacialsurgery.com/our_team/dr-edwin-williams/'

const LINKS: Record<string, [title: string, org: string, url: string][]> = {
  'waseem-garbia': [
    ['Aesthetic Training Institute of the Year', 'Aesthetic Intel', 'https://aesthetic-intel.com/about-us/'],
  ],
  'michelle-paty': [
    ['Featured', 'Extra', 'https://extratv.com/2024/06/17/a-less-is-more-approach-to-injectables-can-deliver-naturally-stunning-results/'],
    ['Featured', 'Forbes', 'https://www.forbes.com/councils/forbesbusinesscouncil/2024/08/27/five-key-principles-to-grow-your-business-from-a-working-mom/'],
  ],
  'brandi-gregge': [
    ['Distinguished Women in Medical Aesthetics', 'American Med Spa Association', AMSPA_2025],
    ['Published', 'Journal of Cosmetic Dermatology', 'https://mintandneedle.com/blogs/press/mint-needle-founder-brandi-gregge-co-authors-clinical-commentary-in-the-journal-of-cosmetic-dermatology-on-reducing-caha-cmc-accumulations'],
    ['Top 40 Under 40', 'Delaware', 'https://delawarebusinesstimes.com/news/dbt40-class-of-2024/'],
    ['Featured', 'Vogue', 'https://mintandneedle.com/blogs/press/brandi-gregge-featured-in-vogue-magazine'],
    ['Featured', 'Harper’s Bazaar', 'https://bazaarvietnam.vn/nhan-vat/brandi-gregge-natural-beauty-regenerative-aesthetic-medicine/'],
    ['Featured', 'Authority Magazine', 'https://medium.com/authority-magazine/brandi-gregge-of-mint-needle-five-things-you-need-to-know-to-create-a-successful-service-based-954542fe721c'],
  ],
  'amanda-holden-md': [
    ['Lip enhancement, crisis response', 'AMWC Americas', 'https://amwcamericas.eventscribe.net/agenda.asp?pfp=days&day=2/15/2026&theday=Sunday&h=Sunday+February+15&BCFO=P%7CG'],
    ['Mission Valley opening', 'American Spa', 'https://www.americanspa.com/medical-spa/alpha-aesthetics-partners-launches-first-powered-alpha-location'],
    ['“Women in Aesthetics: Amanda Holden', 'The Aesthetic Guide', 'https://www.theaestheticguide.com/aesthetic-dermatology/women-in-aesthetics-amanda-holden-md-a-journey-of-purpose'],
    ['“Mitigating Neurotoxin Resistance', 'The Aesthetic Guide', 'https://www.theaestheticguide.com/hifem-ems/mitigating-neurotoxin-resistance-exploring-hifes-as-a-treatment-solution'],
    ['“Muscle Stimulation is Essential', 'The Aesthetic Guide', 'https://www.theaestheticguide.com/hifem-ems/muscle-stimulation-is-essential-for-medical-weight-loss-management'],
    ['Top 30 Women in Aesthetics', 'Women in Aesthetics Leadership Conference', 'https://www.americanmedspa.org/news/the-american-med-spa-association-names-distinguished-women-in-medical-aesthetics-in-conjunction-with-its-women-in-aesthetics-leadership-conference/'],
  ],
  'dr-tanya-lawson': [
    ['Distinguished Woman in Medical Aesthetics', 'American Med Spa Association', AMSPA_2025],
    ['Best Doctor', 'Best of Derry News', LAWSON],
    ['Best Doctor', 'Best of Windham', LAWSON],
  ],
  'edwin-f-williams': [
    ['President', 'American Academy of Facial Plastic and Reconstructive Surgery', 'https://plasticsurgerypractice.com/client-objectives/aesthetics/reconstructive-surgery/hail-chief-edwin-williams-md-new-aafprs-president/'],
    ['First Annual Physician of the Year Award', 'Vascular Birthmark Foundation', WILLIAMS],
    ['Physician Recognition Award', 'American Medical Association', WILLIAMS],
    ['The White Coat Entrepreneur', 'Podcast', 'https://podcasts.apple.com/us/podcast/the-white-coat-entrepreneur/id1491976901'],
    ['Featured', 'NewBeauty', 'https://www.newbeauty.com/view/how-kylie-and-instagram-changed-the-lip-filler-demographic'],
    ['Featured', 'Modern Aesthetics', 'https://modernaesthetics.com/articles/2017-sept-oct/defenages-clinical-power-trio'],
    ['Featured', 'Plastic Surgery Products', 'https://plasticsurgerypractice.com/client-objectives/rejuvenation/injectibles/botox/face-edwin-williams-md-good-bad-ugly-selfie-generation/'],
  ],
  'sarah-safa': [
    ['Board member', 'Aesthetic Masterminds', 'https://aestheticmasterminds.com/'], // its board is listed on that page
    ['Lecturer', 'Titan Aesthetics Training', 'https://www.titanaesthetic.com/training-videos/creating-the-loyal-patient'],
    ['Lecturer', 'American Med Spa Association', AMSPA_MSS24],
    ['Lecturer', 'Modern Beauty Con', 'https://modernbeautycon.com/sarah-safa-the-evolution-of-the-face/'],
  ],
  'michelle-doran': [
    ['Women in Aesthetic Leadership Award', '', AMSPA_2025],
    ['Hall of Fame', 'Best of the North Shore', 'https://www.nshoremag.com/shop-renew/25renew/'],
  ],
  'heather-badal': [
    ['BALANCE: A Perimenopause Journey', 'Executive Producer', 'https://balancedocuseries.com/team/'],
    ['Surviving Sex Trafficking', 'Executive Producer', 'https://santafefilmfestival.com/index/local-producer-brings-surviving-sex-trafficking-to-sf-film-fest/'],
  ],
}

const same = (s: string) => s.trim().toLowerCase().replace(/[’']/g, "'")

export function recordLink(founder: string, title: string, org = ''): string {
  return LINKS[founder]?.find(([t, o]) => same(title).startsWith(same(t)) && same(org) === same(o))?.[2] || ''
}
