/**
 * Editorial sections for a leader's profile, by team slug: a full-width portrait, a linked record, questions and
 * answers, and a prompt for practice owners. The rest of the page stays the shared leadership template, and the bio,
 * one-liner, stats, posts and quotes still come from the CMS. A leader with no entry here is unchanged.
 *
 * Record rows use the same logo tiles and book covers as the founders' "On the record" (lib/record-logos.ts).
 */
export type ProfileExtra = {
  intro: string[]
  portrait: { src: string; alt: string; w: number; h: number; /** phones: an upright crop with open wall above for the quote */ phone?: string }
  record: { year: string; group: 'Studies' | 'Books' | 'Press and stages'; kind: string; title: string; note: string; org: string; url: string }[]
  recordAll?: { label: string; url: string }
  qa: { q: string; a: string }[]
  prompt: { line: string; sub: string }
  /** Their own visual, in place of the building ("Where they fit"). */
  flow?: { eyebrow: string; title: string; alt: string; steps: { key: string; name: string; text: string; link: { label: string; href: string } }[] }
  praisePhoto?: { src: string; alt: string; w: number; h: number }
  /** Search result and structured data. */
  seo: { title: string; description: string; name: string; jobTitle: string; prefix?: string; suffix?: string; knowsAbout: string[]; affiliation: string[]; sameAs: string[] }
}

export const PROFILE_EXTRAS: Record<string, ProfileExtra> = {
  'sebastian-cotofana': {
    intro: [
      'As Chief Medical Officer of Alpha Aesthetics Partners, Dr. Sebastian Cotofana gives partners an answer to their clinical questions, so they never have to turn to social media.',
      'He is building levels of competency for injectors, with milestones, assessment and a path to progress, and the anatomy behind every course in Alpha University and Practice.',
    ],
    portrait: { src: '/team/cotofana/portrait.jpg', alt: 'Dr. Sebastian Cotofana, Chief Medical Officer of Alpha Aesthetics Partners', w: 2000, h: 1125, phone: '/team/cotofana/portrait-phone.jpg' },
    record: [
      { year: '2025', group: 'Books', kind: 'Book', title: 'Facial Anatomy: Layer by Layer', note: '302 pages and 210 illustrations, with Karl Wesker and Bernard Kolster.', org: 'Quintessence', url: 'https://www.quintessence-publishing.com/usa/en/product/facial-anatomy' },
      { year: '2025', group: 'Press and stages', kind: 'Stage', title: 'Unpublished glabellar toxin data at Music City SCALE', note: 'Treating only the glabella also improved forehead lines by the third cycle.', org: 'Modern Aesthetics', url: 'https://modernaesthetics.com/news/dr-sebastian-cotofana-shares-unpublished-research-targeting-glabellar-lines-with-neurotoxins-at-scale' },
      { year: '2024', group: 'Press and stages', kind: 'Press', title: 'In conversation with Professor Sebastian Cotofana', note: 'From trauma surgery to facial anatomy, and why evidence matters.', org: 'The PMFA Journal', url: 'https://www.thepmfajournal.com/features/interviews/post/in-conversation-with-professor-sebastian-cotofana' },
      { year: '2024', group: 'Studies', kind: 'Study', title: 'Identifying Levels of Competency in Aesthetic Medicine', note: 'A survey of 386 practitioners in 61 countries on the path from novice to expert.', org: 'Aesthetic Surgery Journal', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11403812/' },
      { year: '2023', group: 'Studies', kind: 'Study', title: 'Intralabial Lip Compartments and Their Potential Clinical Relevance', note: 'The lips hold 24 separate compartments.', org: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/37314374/' },
      { year: '2022', group: 'Studies', kind: 'Study', title: 'In Search of the Most Attractive Lip Proportions and Lip Volume', note: 'Raters preferred a 1:1.6 ratio and unaltered volume.', org: 'Plastic and Reconstructive Surgery', url: 'https://www.plasticsurgery.org/news/press-releases/what-are-the-most-attractive-lips-more-attention-doesnt-mean-most-beautiful' },
      { year: '2022', group: 'Books', kind: 'Guest editor', title: 'Facial and Nasal Anatomy', note: 'A full issue of Facial Plastic Surgery Clinics of North America.', org: 'Elsevier', url: 'https://shop.elsevier.com/books/facial-and-nasal-anatomy-an-issue-of-facial-plastic-surgery-clinics-of-north-america/cotofana/978-0-323-84922-7' },
      { year: '2021', group: 'Studies', kind: 'Study', title: 'Respecting upper facial anatomy for treating the glabella with neuromodulators', note: 'A 3-point technique in 105 patients, with no brow or lid ptosis reported.', org: 'Journal of Cosmetic Dermatology', url: 'https://epub.ub.uni-muenchen.de/97551' },
      { year: '2020', group: 'Studies', kind: 'Study', title: 'The Bidirectional Movement of the Frontalis Muscle', note: 'Introduced the line of convergence.', org: 'Plastic and Reconstructive Surgery', url: 'https://epub.ub.uni-muenchen.de/86580' },
      { year: '2019', group: 'Studies', kind: 'Study', title: 'Anatomy of the Facial Fat Compartments and their Relevance in Aesthetic Surgery', note: 'Five layers, with facial fat in the second and fourth.', org: 'Journal of the German Society of Dermatology (JDDG)', url: 'https://mayoclinic.elsevierpure.com/en/publications/anatomy-of-the-facial-fat-compartments-and-their-relevance-in-aes/' },
      { year: '2017', group: 'Studies', kind: 'Study', title: 'Distribution Pattern of the Superior and Inferior Labial Arteries', note: 'Where the lip arteries run, mapped in 193 specimens.', org: 'Plastic and Reconstructive Surgery', url: 'https://epub.ub.uni-muenchen.de/52653' },
    ],
    recordAll: { label: 'See all his papers on PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Cotofana+S%5BAuthor%5D' },
    // DRAFT: written by Alpha from his Dec 2026 interview (MIXPRE-1162) and his published work. Not quotes. Sebastian approves before launch.
    qa: [
      { q: 'What does Dr. Cotofana do at Alpha?', a: 'Dr. Sebastian Cotofana is the Chief Medical Officer of Alpha Aesthetics Partners. He sets the clinical standard for every partner and oversees clinical expertise and education, including Alpha University and Practice.' },
      { q: 'Why did he join Alpha?', a: 'He had turned down similar roles before. Alpha gives him a network of practices where his research can be put to work, starting with a paper he published on levels of competency that was never put into practice.' },
      { q: 'What are levels of competency for injectors?', a: 'A defined path for every injector: what to know and what to be able to do at each level, an assessment, and a clear way to move up to the next one.' },
      { q: 'What is he known for in facial anatomy?', a: 'His research identified 24 separate compartments in the lips, introduced the line of convergence in the forehead (2020), and mapped where the labial arteries run in 193 specimens (2017).' },
      { q: 'What does evidence-based aesthetics mean?', a: 'Treatment decisions rest on published research. Personal opinion, seniority and follower counts do not count as proof.' },
      { q: 'Where does he teach?', a: 'He is on the plastic surgery faculty at Vanderbilt University and holds honorary professorships at Queen Mary University of London, Pirogov University in Moscow, the University of Medical Sciences in San José, Costa Rica, and Guangdong Second Provincial General Hospital in China.' },
    ],
    prompt: { line: 'Own a practice?', sub: 'This is who your injectors would learn from.' },
    // DRAFT captions, for Kevin and Sebastian to approve
    flow: {
      eyebrow: 'What his research does for you', title: 'From his research to your providers',
      alt: 'Sebastian stands on a stack of his published research. One line rises through Training and one through Clinical standards, and both reach the providers at every partner practice.',
      steps: [
        { key: 'research', name: 'His research', text: 'More than 300 publications and book chapters on the face and how it is treated.', link: { label: 'See the studies', href: '#record' } },
        { key: 'training', name: 'Training', text: 'He turns it into what injectors learn, and what they have to show they can do.', link: { label: 'See Alpha University', href: '/training' } },
        { key: 'standards', name: 'Clinical standards', text: 'He turns it into how care should be delivered, for Practice and every partner.', link: { label: 'See Practice', href: 'https://practiceaesthetics.com/' } },
        { key: 'providers', name: 'Your providers', text: 'They have evidence to rely on, and someone to ask. No guessing from social media.', link: { label: 'Let’s talk', href: '/talk' } },
      ],
    },
    praisePhoto: { src: '/team/cotofana/with-john.jpg', alt: 'Dr. Sebastian Cotofana and John Wheeler, CEO of Alpha', w: 1000, h: 1509 },
    seo: {
      title: 'Dr. Sebastian Cotofana, Chief Medical Officer',
      description: 'Dr. Sebastian Cotofana, MD, PhD, PhD, is the Chief Medical Officer of Alpha Aesthetics Partners. A professor of anatomy, he sets the clinical standard for every partner.',
      name: 'Sebastian Cotofana', jobTitle: 'Chief Medical Officer', prefix: 'Dr.', suffix: 'MD, PhD, PhD',
      knowsAbout: ['Facial anatomy', 'Aesthetic medicine', 'Evidence-based medicine', 'Dermal fillers', 'Botulinum toxin', 'Injector training'],
      affiliation: ['Vanderbilt University', 'Queen Mary University of London'],
      sameAs: ['https://cotofanaanatomy.com/', 'https://www.linkedin.com/in/professorsebastiancotofana/'],
    },
  },
}
