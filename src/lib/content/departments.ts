/**
 * Department-page modules the CMS does not hold yet, keyed by department slug. Copy from the Department board (Marketing).
 * A department without an entry shows hero, timeline, team and other teams only.
 * Move into the Departments collection when other teams get their pages written.
 */
export type DeptExtra = {
  h1b?: string; h1c?: string
  /** Section framing. Marketing's lines are the defaults (lib/pages.ts). */
  plateH?: [string, string]; plateP?: string; plateCols?: [string, string]
  scopeH?: string; scopeP?: string; scopeYou?: string
  tlLede?: string
  stats?: { n: string; l: string }[]
  plate?: { stop: string; get: string }[]
  scope?: { a: string; d: string; you: boolean }[]
  ninety?: { d: string; t: string; x: string }[]
  faq?: { q: string; a: string }[]
  /** Brand grid: [ptr, name, r = relaunched | p = in production | k = brand kept, after image] */
  partners?: [string, string, 'r' | 'p' | 'k', string?][]
}

export const DEPT_EXTRA: Record<string, DeptExtra> = {
  marketing: {
    h1b: 'for aesthetic', h1c: 'practices',
    stats: [{ n: '8', l: 'Rebrands' }, { n: '11', l: 'Sites built' }, { n: '8', l: 'States' }],
    plate: [{ stop: 'Briefing and managing agencies', get: 'A team that only does aesthetics' }, { stop: 'Writing campaigns at 10pm', get: 'Campaigns planned a quarter ahead' }, { stop: 'Chasing a developer for a small change', get: 'Site changes the same week' }, { stop: 'Guessing what works in other markets', get: 'What’s working across every partner' }],
    scope: [
      { a: 'Brand', d: 'Identity, voice and guidelines. Refined or rebuilt, depending on where you are.', you: true },
      { a: 'Website', d: 'Design, build, CMS, SEO and every change after launch.', you: true },
      { a: 'Launches', d: 'New treatments, devices, providers and locations, start to finish.', you: true },
      { a: 'Campaigns', d: 'Seasonal and always-on, paid and organic, planned a quarter ahead.', you: true },
      { a: 'Content and social', d: 'Shoots, edits and posting, in your brand’s voice.', you: true },
      { a: 'Reviews', d: 'Requests, responses and reputation across platforms.', you: false },
      { a: 'Reporting', d: 'What ran, what it cost and what it booked, every month.', you: false },
    ],
    ninety: [
      { d: 'Days 1–14', t: 'Audit', x: 'Brand, site, reviews and every channel. What to keep, what to fix, what to stop.' },
      { d: 'Days 15–30', t: 'The plan', x: 'A 90-day plan and a quarter calendar, agreed with you before anything ships.' },
      { d: 'Days 31–60', t: 'First wins', x: 'Site fixes, the review engine and the first campaign go live.' },
      { d: 'Days 61–90', t: 'Running', x: 'Monthly calendar, monthly reporting, and launches on a schedule.' },
    ],
    // board FAQ minus the three answers still marked as placeholders
    faq: [
      { q: 'Do I keep my brand?', a: 'Yes. Some partners relaunch, some refine, some keep everything as it is. The grid above shows where each one landed.' },
      { q: 'How fast do website changes happen?', a: 'Site changes go out the same week.' },
    ],
    partners: [['001', 'Esthetics Center', 'r'], ['002', 'HTB Aesthetics', 'r'], ['003', 'Refined Aesthetics', 'p'], ['005', 'Laser Center of Marin', 'r'], ['006', 'Williams Center', 'p'], ['007', 'Anne Therese Aesthetics', 'k'], ['008', 'RN Esthetics', 'r'], ['009', 'Dontage', 'p'], ['010', 'CAMI Aesthetics', 'r'], ['011', 'InBloom', 'p', '/img/p-inbloom.webp'], ['012', 'Flawless', 'p', '/img/p-flawless.webp'], ['013', 'Mint + Needle', 'r', '/img/p-mint.webp'], ['014', 'Privé Med Spa', 'r', '/img/p-prive.webp'], ['015', 'LexRx', 'r', '/img/p-lexrx.webp'], ['016', 'Preva Aesthetics', 'k', '/img/p-preva.webp']],
  },
  // Ops pages: drafted from the Dec 1 2026 call with Jeff Peel (COO). Lines marked "Jeff" are his words, filler removed.
  operations: {
    plateH: ['What we', 'can carry'], plateCols: ['You used to', 'Now'],
    plateP: 'Every deal sets this differently. Some owners hand over almost everything, some keep a lot. You decide.',
    plate: [
      { stop: 'Running payroll', get: 'Payroll runs without you' },
      { stop: 'Paying every bill', get: 'Bills get paid' },
      { stop: 'Negotiating vendor contracts', get: 'You still pick your vendors. We negotiate and pay them' },
      { stop: 'The big financial headaches', get: 'Someone else’s job now' },
    ],
    scopeH: 'Everything inside your four walls has someone behind it.',
    scopeP: 'Some of it we run. Some of it we make easier. Where the line sits is part of your deal.',
    scopeYou: 'Your call',
    scope: [
      { a: 'Performance', d: 'Readouts in plain terms. Are the books full, are your providers happy, is revenue growing.', you: false },
      { a: 'Team and talent', d: 'Support hiring and keeping the people who make the practice yours.', you: true },
      { a: 'Communications', d: 'Who hears what from Alpha, and when.', you: true },
      { a: 'Compliance and legal', d: 'Policies, contracts and regulatory questions, worked through with you.', you: false },
      { a: 'Training and development', d: 'Alpha University for your providers and staff.', you: true },
      { a: 'Back office', d: 'Payroll, bills and vendor payments.', you: false },
    ],
    faq: [
      { q: 'How much will you take off my plate?', a: 'As much as you want to hand over. Some owners keep a lot, some hand over almost everything. It’s part of the deal you make, not a policy.' },
      { q: 'Do I get to keep the things that make us us?', a: 'The charity event, the vendor your team loves, the way you order supplies. Tell us early which ones matter. Those details keep a culture intact, and we’d rather protect them than find out about them later.' },
      { q: 'How will I know how we’re doing?', a: 'Plain readouts. Most owners want three answers: are my books full, are my providers happy, is my revenue growing. We start there and go deeper when you want to.' },
    ],
  },
  it: {
    tlLede: 'From about 30 days before close, for as long as you’re a partner.',
    plate: [
      { stop: 'Sourcing and buying tech', get: 'We source it and bring you into the choice' },
      { stop: 'Setting up systems', get: 'Configured and deployed for you' },
      { stop: 'Chasing outside IT firms', get: 'We manage them' },
      { stop: 'Wondering if you’re secure', get: 'Security comes standard' },
    ],
    scopeH: 'We own the stack. Your team uses it.',
    scopeP: 'IT configures, engineers and deploys the systems across every practice. The outside IT firms work for us, not you.',
    scopeYou: 'You weigh in',
    scope: [
      { a: 'Systems', d: 'Configured, engineered and deployed across every practice.', you: false },
      { a: 'New tech', d: 'Sourced and bought by us, with you in the choice.', you: true },
      { a: 'Security', d: 'Built into every system we deploy.', you: false },
      { a: 'Outside IT firms', d: 'Managed by us. You never chase one.', you: false },
      { a: 'Switchover', d: 'Your systems move over in your first 72 hours as a partner.', you: false },
    ],
    faq: [
      { q: 'When does IT get involved?', a: 'About 30 days before close, alongside Integrations. Your systems switch over in your first 72 hours as a partner.' },
      { q: 'Will my team have to learn new systems?', a: 'Yes. That’s the one part we can’t do for you. Sourcing, setup and security are on us.' },
    ],
  },
  integrations: {
    tlLede: 'From LOI through onboarding, and every network rollout after.',
    scopeH: 'Onboarding, done task by task.',
    scopeP: 'Integrations owns getting your brand onboarded to Alpha, start to finish. Performance after that sits with Operations.',
    scopeYou: 'With you',
    scope: [
      { a: 'Your onboarding plan', d: 'Every task between LOI and fully integrated, each with an owner.', you: true },
      { a: 'Close readiness', d: 'Every Alpha team lined up before you close.', you: false },
      { a: 'Network rollouts', d: 'New initiatives and strategies, rolled out across every partner.', you: false },
    ],
  },
}
