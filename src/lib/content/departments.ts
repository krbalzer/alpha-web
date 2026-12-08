/**
 * Department-page modules the CMS does not hold yet, keyed by department slug. Copy from the Department board (Marketing).
 * A department without an entry shows hero, timeline, team and other teams only.
 * Move into the Departments collection when other teams get their pages written.
 */
export type DeptExtra = {
  h1b?: string; h1c?: string
  /** One real number for the hero (no number, no stat). */
  proof?: { n: string; l: string }
  /** Section framing. Marketing's lines are the defaults (lib/pages.ts). */
  plateH?: [string, string]; plateP?: string; plateCols?: [string, string]
  scopeH?: string; scopeP?: string; scopeYou?: string
  tlLede?: string
  /** One-liner under the H1. Used while the CMS still shows the Webflow-era line that starts with `was` (or nothing). */
  line?: string; was?: string
  /** Timeline stage lines (Start -> LOI, LOI -> Closed, Closed -> Integrated, Ongoing). Used until the CMS has its own. */
  phases?: string[]; span?: [number, number]
  /** Bespoke departments: what every partner gets, and what shifts with the hands-on / shared / hands-off dial. Replaces scope. */
  dial?: { fixed: { a: string; d: string }[]; shaped: { a: string; d: string; who: ('you' | 'both' | 'us')[] }[] }
  /** One verbatim partner line, with its source in a comment */
  /** Earlier drafts of `line` that were written to the CMS; a new draft replaces them too. */
  drafts?: string[]
  quote?: { q: string; who: string }
  stats?: { n: string; l: string }[]
  plate?: { stop: string; get: string }[]
  scope?: { a: string; d: string; you: boolean }[]
  ninety?: { d: string; t: string; x: string }[]
  /** by: whose words the answer is (full name, only when it is theirs); hl: the one phrase to highlight, verbatim from a */
  faq?: { q: string; a: string; by?: string; hl?: string }[]
  /** When the FAQ answers were recorded, shown in the source panel */
  faqWhen?: string
  /** Brand grid: [ptr, name, r = relaunched | p = in production | k = brand kept, after image] */
  partners?: [string, string, 'r' | 'p' | 'k', string?][]
}

export const DEPT_EXTRA: Record<string, DeptExtra> = {
  marketing: {
    proof: { n: '8 rebrands', l: '11 sites built, in 8 states' }, // from the Marketing stats
    h1b: 'for aesthetic', h1c: 'practices',
    // timeline: drafted Dec 4 2026 from the ninety-day plan and FAQ below (Andrea, Dec 3). Starts at close: nothing on
    // record has Marketing working before close. Confirm with Andrea; if Marketing does start earlier, move span[0] and fill phase 2.
    span: [43.75, 101],
    tlLede: 'From the day you close, for as long as you’re a partner.',
    phases: [
      'Not involved yet.',
      'Not involved yet.',
      'A two-week audit of your brand, site, social, reviews and agencies, then a plan agreed with you before anything ships. Your booking system and CRM get connected and the first campaigns go live.',
      'Campaigns planned at least a month ahead, site changes within two weeks, and a monthly readout of what ran, what it cost and what it booked.',
    ],
    quote: { q: '“Marketing’s goal is to keep that relationship alive in perpetuity.”', who: 'Andrea Beck / CMO' }, // Andrea, Dec 3 2026, verbatim
    stats: [{ n: '8', l: 'Rebrands' }, { n: '11', l: 'Sites built' }, { n: '8', l: 'States' }],
    plate: [{ stop: 'Briefing and managing agencies', get: 'A team that only does aesthetics' }, { stop: 'Writing campaigns at 10pm', get: 'Campaigns planned at least a month ahead' }, { stop: 'Chasing a developer for a small change', get: 'Site changes, typically within two weeks' }, { stop: 'Guessing what works in other markets', get: 'What’s working across every partner' }],
    scope: [
      { a: 'Brand', d: 'Identity, voice and guidelines. Refined or rebuilt, depending on where you are.', you: true },
      { a: 'Website', d: 'Design, build, CMS, SEO and every change after launch.', you: true },
      { a: 'Launches', d: 'New treatments, devices, providers and locations, start to finish.', you: true },
      { a: 'Campaigns', d: 'Seasonal and always-on, paid and organic, planned at least a month ahead.', you: true },
      { a: 'Performance', d: 'Paid digital, email and SMS, with support on the channels your team runs.', you: false },
      { a: 'Content and social', d: 'Shoots, edits and posting, in your brand’s voice.', you: true },
      { a: 'Reviews', d: 'Requests, responses and reputation across platforms. A joint effort with your team.', you: true },
      { a: 'Reporting', d: 'What ran, what it cost and what it booked, tracked from the ad to the booking, every month.', you: false },
    ],
    ninety: [
      // Andrea + Kevin, Dec 3 2026: goals, not all current practice; partners hear what the page says before launch
      { d: 'Days 1–14', t: 'Audit', x: 'Brand, site, social, reviews, paid and the agencies running them. What to keep, what to fix, what to stop.' },
      { d: 'Days 15–30', t: 'The plan', x: 'A kickoff with you, then an organic plan (site, social, local partnerships) and a performance plan (paid, email, SMS), agreed before anything ships.' },
      { d: 'Days 31–60', t: 'Connected', x: 'Your booking system and CRM are connected, so every online booking traces back to the ad or channel that brought it in. First campaigns go live.' },
      { d: 'Days 61–90', t: 'First readout', x: 'By the end of month two, your first readout: what ran, what it cost and what it booked. Then every month.' },
    ],
    // board FAQ; "What does Marketing cost me?" stays off until John and New Partnerships sign off (draft in Open Questions)
    faqWhen: 'Dec 3, 2026',
    faq: [
      { q: 'Do I keep my brand?', a: 'Yes. Some partners relaunch, some refine, some keep everything as it is. The grid above shows where each one landed.', hl: 'Some partners relaunch, some refine, some keep everything as it is.' },
      { q: 'How fast do website changes happen?', a: 'Typically within two weeks.', by: 'Andrea Beck' }, // Andrea: SLA is a 2-week turnaround
      { q: 'Who approves what goes out?', a: 'You do. We steward your brand with you, so nothing goes out without your eyes on it, unless you choose to hand some of it to us.', by: 'Andrea Beck', hl: 'nothing goes out without your eyes on it' }, // Andrea, Dec 3; avoid "ownership"
      { q: 'Can I keep my current agency?', a: 'Maybe. We vet every agency of record for fit. Some work consolidates across the network, which keeps standards and costs in line, so we decide together what stays.', by: 'Andrea Beck' }, // Andrea, Dec 3
      { q: 'How will I know what marketing is booking?', a: 'Your booking system and CRM are connected from the start, so online bookings are tied back to the ad or channel that brought them in. You see it in your monthly readout.', by: 'Andrea Beck' }, // Andrea: EMR + CRM integration, end to end
    ],
    partners: [['001', 'Esthetics Center', 'r'], ['002', 'HTB Aesthetics', 'r'], ['003', 'Refined Aesthetics', 'p'], ['005', 'Laser Center of Marin', 'r'], ['006', 'Williams Center', 'p'], ['007', 'Anne Therese Aesthetics', 'k'], ['008', 'RN Esthetics', 'r'], ['009', 'Dontage', 'p'], ['010', 'CAMI Aesthetics', 'r'], ['011', 'InBloom', 'p', '/img/p-inbloom.webp'], ['012', 'Flawless', 'p', '/img/p-flawless.webp'], ['013', 'Mint + Needle', 'r', '/img/p-mint.webp'], ['014', 'Privé Med Spa', 'r', '/img/p-prive.webp'], ['015', 'LexRx', 'r', '/img/p-lexrx.webp'], ['016', 'Preva Aesthetics', 'k', '/img/p-preva.webp']],
  },
  // Ops pages: drafted from the Dec 1 2026 call with Jeff Peel (COO). Lines marked "Jeff" are his words, filler removed.
  operations: {
    line: 'The nervous system and connective tissue between your practice and Alpha.', was: 'Ensuring seamless and efficient processes',
    span: [43.75, 101],
    phases: [
      'Not involved yet. Our COO reviews every deal before an LOI goes out.',
      'You meet our COO, and he meets your management team, so everyone knows who they’ll be working with.',
      'Ops becomes your point of contact. Payroll, bills and vendor payments move to us.',
      'Readouts on the numbers that matter, a plan for what’s next, and one call for anything inside your four walls.',
    ],
    plateH: ['What you can', 'hand off'], plateCols: ['On your own', 'With Operations'],
    plateP: 'As much or as little as you want. This is what’s on the table.',
    plate: [
      { stop: 'Running the business on gut feel', get: 'Utilization, revenue per visit and rebook, in front of you' },
      { stop: 'Being the answer to every question', get: 'A field team that knows your practice and pulls in the rest of Alpha' },
      { stop: 'Planning growth on your own', get: 'A plan built from what’s working across the network' },
      { stop: 'Working out compliance and legal alone', get: 'Policies and questions worked through with you' },
      { stop: 'Training every hire from scratch', get: 'Alpha University for your providers and staff' },
      { stop: 'Payroll, bills and vendor contracts', get: 'Handled. You still pick your vendors' },
    ],
    scopeH: 'Your four walls, with a network behind them.',
    scopeP: 'Some of this every partner gets. The rest we shape around how involved you want to be.',
    dial: {
      fixed: [
        { a: 'Your field team', d: 'Your liaison into Alpha for anything inside your four walls.' },
        { a: 'Readouts', d: 'Plain answers. Are the books full, are your providers happy, is revenue growing.' },
        { a: 'The network', d: 'What’s working across every partner, brought to yours.' },
        { a: 'Compliance and legal', d: 'Policies, contracts and regulatory questions, worked through with you.' },
        { a: 'Alpha University', d: 'Training and development for your providers and staff.' },
        { a: 'Back office', d: 'Payroll, bills, vendor contracts and payments.' },
      ],
      shaped: [
        { a: 'Day to day', d: 'Running the practice week to week.', who: ['you', 'both', 'us'] },
        { a: 'Growth', d: 'Where to go next: providers, treatments, equipment, locations.', who: ['you', 'both', 'us'] },
        { a: 'Team and hiring', d: 'Finding and keeping the people who make the practice yours.', who: ['you', 'both', 'us'] },
        { a: 'Communications', d: 'Who hears what, and when.', who: ['you', 'both', 'both'] },
        { a: 'Vendors', d: 'Who you work with. We can negotiate and pay either way.', who: ['you', 'you', 'both'] },
      ],
    },
    // Becky McDonald, Privé (pk 00:21:58); opening "And then for me personally," trimmed
    quote: { q: '“What it means for me operationally is to have a support system for my role, which I have not had in fourteen years.”', who: 'Becky McDonald / Co-founder, Privé' },
    faq: [
      { q: 'How much will you take off my plate?', a: 'As much as you want to hand over. Some owners keep a lot, some hand over almost everything. It’s part of the deal you make, not a policy.', hl: 'It’s part of the deal you make, not a policy.' },
      { q: 'Will I still be involved in the business?', a: 'As much as you want to be. Some owners stay in every decision, some step back. Your deal sets it.' },
      { q: 'Who do I call when something comes up?', a: 'Your field operations team. They’re the liaison for anything inside your four walls, and they bring in whoever else at Alpha you need.' },
      { q: 'When do I meet the operations team?', a: 'You meet our COO before close, and he meets your management team. Your field team takes over at close.' },
      { q: 'Are you going to change what already works?', a: 'No. Partnerships are built around how your practice already runs. What changes is what’s behind it.', hl: 'Partnerships are built around how your practice already runs.' },
      { q: 'Do I get to keep the things that make us us?', a: 'The charity event, the vendor your team loves, the way you order supplies. Tell us early which ones matter. Those details keep a culture intact, and we’d rather protect them than find out about them later.' },
      { q: 'How will I know how we’re doing?', a: 'Plain readouts. Most owners want three answers: are my books full, are my providers happy, is my revenue growing. We start there, then get into utilization, revenue per visit and rebook when you want to.' },
      { q: 'What if I want to add a provider, a laser or a location?', a: 'Bring it to your field team. We look at it with you, using what’s worked across the network, and help make it happen.' },
      { q: 'What happens to my vendors?', a: 'You still choose who you work with. We negotiate the contracts and pay the bills.' },
      { q: 'Who runs payroll and pays the bills?', a: 'We do, from close.' },
      { q: 'Do you handle compliance?', a: 'With you. Policies, contracts and regulatory questions are part of what Operations covers.' },
    ],
  },
  it: {
    line: 'We simplify and solve tech so it’s a better team and patient experience.', was: '',
    span: [40, 101],
    phases: [
      'Not involved yet.',
      'About 30 days before close, we plan your switchover with Integrations.',
      'Your systems move over in your first 72 hours as a partner. Then your team learns them.',
      'We own the stack: configuration, security, new tech and the outside IT firms.',
    ],
    tlLede: 'From about 30 days before close, for as long as you’re a partner.',
    plate: [
      { stop: 'Sourcing and buying tech', get: 'We source it and bring you into the choice' },
      { stop: 'Setting up systems', get: 'Configured and deployed for you' },
      { stop: 'Chasing outside IT firms', get: 'We manage them' },
      { stop: 'Wondering if you’re secure', get: 'Security comes standard' },
    ],
    plateH: ['The tech', 'is handled.'],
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
      { q: 'Will my team have to learn new systems?', a: 'Yes. That’s the one part we can’t do for you. Sourcing, setup and security are on us.', hl: 'Sourcing, setup and security are on us.' },
    ],
  },
  integrations: {
    line: 'Integrating new partners, new initiatives and new strategies across the network.', was: 'Ensuring the seamless transition',
    span: [33.3, 101],
    phases: [
      'Not involved yet.',
      'From LOI, we build your onboarding plan and line up every Alpha team for close.',
      'Your onboarding runs in a shared Slack channel: the plan, the to-dos and every team you need, until you’re fully part of Alpha.',
      'New initiatives and strategies roll out across the network through us.',
    ],
    tlLede: 'From LOI through onboarding, and every network rollout after.',
    scopeH: 'Your onboarding, then every rollout after it.',
    scopeP: 'Integrations owns getting your brand onboarded to Alpha, start to finish. Performance after that sits with Operations.',
    scopeYou: 'With you',
    scope: [
      { a: 'Your onboarding plan', d: 'Every task between LOI and fully integrated, each with an owner.', you: true },
      { a: 'Close readiness', d: 'Every Alpha team lined up before you close.', you: false },
      { a: 'Network rollouts', d: 'New initiatives and strategies, rolled out across every partner.', you: false },
    ],
    faq: [
      { q: 'When does Integrations get involved?', a: 'At the signed LOI. We build your onboarding plan before you close, so the work starts the day you do.' },
      { q: 'Who owns my onboarding?', a: 'We do. Every task in the plan has an owner, and we run it until your brand is fully part of Alpha.', hl: 'Every task in the plan has an owner' },
      { q: 'What happens in my first 72 hours?', a: 'Your systems switch over. IT runs the switch, and we keep the rest of the plan on track around it.' },
      { q: 'What happens once I’m integrated?', a: 'Day-to-day performance moves to Operations. You’ll still hear from us when new initiatives and strategies roll out across the network.' },
    ],
  },
  leadership: {
    line: 'A direct line to the top.', // DRAFT until a leadership interview; echoes the timeline line Kevin approved
    span: [33.3, 101],
    phases: [
      'Not involved yet.',
      'You meet the leadership team. The people behind every decision know your practice before you close.',
      'Leadership stays close through integration.',
      'Your partnership has a direct line to the top.',
    ],
  },
  // New Partnerships: from the portal (lib/portal.ts), Preston and Tyler (Nov 2026). Timing line pending sign-off (#40).
  'new-partnerships': {
    // From the Dec 2 2026 call with Andrew Goldfein. Lines marked Andrew are his words, filler removed.
    line: 'Upholding the standard of Alpha partnership.', was: 'Building and nurturing strong relationships', drafts: ['Your guide from the first call to close.'], // Andrew: "We love to say we're upholding the standard of Alpha Partnership."
    span: [0, 43.75],
    tlLede: 'From your first call until the day you’re officially a partner.',
    phases: [
      'Tyler reaches out, usually within a day. Your financials, a pro forma call with Preston and a conversation with Andrew, all tracked in your portal.',
      'Andrew and Preston lead from the LOI: diligence, contract negotiation and integration planning, then close.',
      'You’re officially a partner. Integrations has it from here.',
      'Not involved.',
    ],
    scopeH: 'The whole path, first call to close.',
    scopeP: 'Every step lives in your portal, and nothing moves forward without you.',
    scopeYou: 'You sign off',
    scope: [
      { a: 'Intro call', d: 'A first conversation with Tyler about your practice and what you want next.', you: false },
      { a: 'NDA', d: 'Mutual, signed electronically. Your financials checklist opens the moment it’s done.', you: true },
      { a: 'Financials', d: 'Six reports. Most come straight out of QuickBooks or your EMR.', you: false },
      { a: 'Pro forma call', d: 'Preston walks you through the model and changes it live, on the call.', you: false },
      { a: 'Partner calls', d: 'Talk to partners who’ve been through it, and to the Alpha team. Ask them anything.', you: false },
      { a: 'Offer and LOI', d: 'We go through the offer together. If it works, you sign the letter of intent in your portal.', you: true },
      { a: 'Diligence', d: 'Quality of earnings, legal and insurance, tracked step by step.', you: false },
      { a: 'Contract negotiation', d: 'The legal documents, worked through together until both sides are ready to sign.', you: true },
      { a: 'Integration planning', d: 'Before you close, you meet the Integrations team and plan your first weeks with Alpha.', you: false },
      { a: 'Close', d: 'You’re officially a partner.', you: true },
    ],
    faqWhen: 'Dec 2026',
    faq: [
      { q: 'How long does it take?', a: 'From your first call to a signed LOI, about a month if we’re both moving quickly. Some owners take a year or more, and that’s fine. From LOI to close, typically 75 to 90 days.', by: 'Andrew Goldfein', hl: 'Some owners take a year or more, and that’s fine.' }, // Andrew
      { q: 'What do I control, and what does Alpha control?', a: 'You keep full clinical autonomy. We’re not providers, and we won’t tell you how to inject or care for patients. On the business, you know your practice better than anyone, so we make decisions with you, not for you.', by: 'Andrew Goldfein', hl: 'You keep full clinical autonomy.' }, // Andrew
      { q: 'What happens to my equity?', a: 'The idea is simple: the best practices in the specialty working together, training each other and supported by a 40-plus person Alpha team, build something more valuable than any one practice alone, and you share in it. We walk you through what that means for you before any offer.', by: 'Andrew Goldfein' }, // Andrew, DRAFT: needs Andrew/legal sign-off before launch
      { q: 'When do I get my portal?', a: 'Right after your intro call. It’s private, and it shows where you are, what’s next and who’s guiding you.' },
      { q: 'What do I need to send?', a: 'Six financial reports. Most come straight out of QuickBooks or your EMR, and every one has steps if you’ve never pulled it.' },
      { q: 'Who sees my financials?', a: 'Only the team working on your partnership. Everything happens under a mutual NDA, inside your private portal.', by: 'Andrew Goldfein', hl: 'Everything happens under a mutual NDA' }, // Andrew: confirmed
      { q: 'Can I talk to a partner first?', a: 'Yes. We’ll connect you with a partner who’s been through it, and you can ask them anything.', by: 'Andrew Goldfein' }, // Andrew: confirmed
      { q: 'What if the offer doesn’t work for me?', a: 'We go through it together on a call. If it doesn’t work for you, we talk it through. Nothing moves forward without you.', hl: 'Nothing moves forward without you.' },
      { q: 'Do I need an attorney?', a: 'Yes, you’ll want your own attorney for the legal documents. We walk you through everything else, step by step.', by: 'Andrew Goldfein', hl: 'you’ll want your own attorney' }, // Andrew: "they'll need an attorney"
    ],
    quote: { q: 'Partnership is something we do together. It’s not something done to you.', who: 'Andrew Goldfein / New Partnerships' }, // Andrew, cleaned: "Partnership, something that we do together. It's not something done to you."
  },
  // Finance: from the Dec 1 2026 call with Henry Neely (CFO). Lines marked Henry are his words, filler removed.
  finance: {
    proof: { n: '6 to 8 weeks', l: 'Before close, we’re already in' }, // Henry
    line: 'Accurately presenting the business in numbers, then using that data to add value to it.', was: 'Providing comprehensive financial support', // Henry: "accurately presenting the business using numbers and then using those numbers and that data to add value to the business"
    span: [37.5, 101],
    tlLede: 'From six to eight weeks before close, for as long as you’re a partner.',
    phases: [
      'Not involved yet.',
      'Six to eight weeks before close, we set up your accounts and get Alpha ready to receive your practice.',
      'Vendors and bills move over and supplies keep flowing. For the first 30 to 60 days we stay mostly hands-off while you settle in.',
      'A monthly readout against budget and last year, and a team that explains any number in it.',
    ],
    plate: [
      { stop: 'A CPA who does everyone else’s books too', get: 'A team focused only on Alpha and its partners' },
      { stop: 'Numbers that only tell you what happened', get: 'Month, quarter and year to date, against budget and last year' },
      { stop: 'Accounting words shouted at you', get: 'Someone who walks you through it, whatever your comfort with a P&L' },
      { stop: 'Chasing invoices and paying bills', get: 'Bills processed and paid on time' },
      { stop: 'Ordering supplies between patients', get: 'Procurement that keeps every room stocked' },
    ],
    scopeH: 'Four teams behind every number.',
    scopeP: 'Accounting, accounts payable, planning and procurement. Fast and accurate first, so we can look ahead, not just back.',
    scopeYou: 'Comes to you',
    scope: [
      { a: 'Accounting', d: 'The books closed fast and accurately, and day-to-day cash managed.', you: false },
      { a: 'Accounts payable', d: 'Bills and invoices processed and paid on time.', you: false },
      { a: 'Planning and analysis', d: 'Your monthly readout, budgets and forecasts, cash included.', you: true },
      { a: 'Procurement', d: 'The supplies every room needs to see patients.', you: true },
    ],
    faq: [
      { q: 'What do I get each month?', a: 'A readout of your month, quarter and year to date, each against budget and last year, plus the last twelve months. Ask about anything in it and we’ll show you the detail behind it.' },
      { q: 'What’s the difference between cash and accrual?', a: 'It’s the question we hear most. Cash basis counts money when it moves. Accrual counts it when it’s earned or owed. We’ll walk you through what that means for your numbers.' },
      { q: 'Why is this number so high?', a: 'Ask. Usually it’s a cost, and we can break it down: new hires, more hours, a vendor change. Every number has detail behind it.' },
      { q: 'Can I do this?', a: 'Whether it’s a new hire or a new laser, bring it to us. We’ll help you find the best, easiest, most efficient way to put the money to work.' },
      { q: 'Whose side is Finance on?', a: 'Yours, and the numbers’. An outside CPA gets paid whether you have a good year or not. We don’t, so we’re invested in the same outcome. And we keep the books accurate either way.', hl: 'We don’t, so we’re invested in the same outcome.' },
      { q: 'When does Finance get involved?', a: 'Six to eight weeks before close, setting up your accounts. After close we stay mostly hands-off for 30 to 60 days, then get into how your practice runs and what the numbers are telling us.' },
    ],
  },
  // HR (People Operations): from the Dec 1 2026 call with Karin Durham (CHRO). Lines marked Karin are her words, filler removed.
  hr: {
    proof: { n: '30 days', l: 'To benefits, for your whole team' }, // Karin: benefits within 30 days
    line: 'We hire, pay, develop and support the people who power Alpha’s clinics.', was: 'Providing exceptional support and resources', // Karin, near verbatim
    span: [37.5, 101],
    tlLede: 'From before you close, for as long as you’re a partner.',
    phases: [
      'Not involved yet.',
      'Before close, we get to know your people: what matters to them, what they have today, and what we need to keep.',
      'Your team comes in as is. They’re set up on our systems, get their first Alpha paycheck, and can enroll in benefits within 30 days.',
      'A named person to call, and support for every stage of your team’s careers.',
    ],
    plate: [
      { stop: 'Running payroll yourself, or through a bookkeeper', get: 'A payroll team that treats every paycheck like the first one' },
      { stop: 'Shopping for benefits', get: 'Medical, dental, vision, a 401(k) with a match, and Headspace' },
      { stop: 'Being the HR department', get: 'A named person on Alpha’s people team' },
      { stop: 'Worrying how the change lands', get: 'A plan built around what matters to your people' },
    ],
    scopeH: 'We hire, pay, develop and support your people.',
    scopeP: 'So your clinics can focus on world-class patient care. When our people grow, our partners grow, and Alpha grows.',
    scopeYou: 'With you',
    scope: [
      { a: 'Hiring', d: 'Openings posted from Paylocity across the site, by location.', you: true },
      { a: 'Pay', d: 'Biweekly payroll, and timekeeping your team is trained on before the first run.', you: false },
      { a: 'Benefits', d: 'Medical and prescription, dental, vision, a 401(k) with a company match, HSA and FSA options, mental health support at no cost, and voluntary life, disability and supplemental coverage.', you: false }, // AAP Benefit Overview (Karlee, Dec 3 2026); amounts left off, the PDF is marked confidential
      { a: 'Systems', d: 'Paylocity for pay, time and HR, set up and supported for your team.', you: false },
      { a: 'Employee relations', d: 'A real person for the hard conversations and the everyday questions.', you: true },
      { a: 'Compliance training', d: 'The required trainings, organized and tracked.', you: false },
    ],
    faq: [
      { q: 'Will my team’s pay change?', a: 'No. People come in as is. Pay doesn’t change on day one.', hl: 'People come in as is.' },
      { q: 'Can we keep doing the things we do for our team?', a: 'Yes. Closing between Christmas and New Year’s, the summer trip, the year-end party. Those continue.' },
      { q: 'When are benefits available, and who can join?', a: 'Your team can enroll within their first 30 days. Medical is for full-time team members, 30 hours a week or more. Dental, vision, a 401(k) with a company match, HSA and FSA options and voluntary coverage are there too, and Headspace is available from day one.' },
      { q: 'What happens to the health plan we have now?', a: 'If you already have a medical plan, we can take over running it and keep the contract, so your team’s coverage doesn’t skip a beat. If you don’t, we get quotes from leading carriers for you.' },
      { q: 'Does our time-off policy change?', a: 'No. Your team keeps the time-off policies they have today.' }, // Karlee: we follow the current policies the practice brings on
      { q: 'Who tells my team?', a: 'You do. Before close we learn what matters to your people, so we’re ready for their questions the day they hear.' },
      { q: 'When does payroll move over?', a: 'As soon as your team is set up and trained on our timekeeping. That first paycheck matters more to us than anything else we do in the move.' },
      { q: 'Who do we call?', a: 'A named person. We’re not a function. We’re a group of people who work within one.', hl: 'A named person.' },
    ],
  },
}
