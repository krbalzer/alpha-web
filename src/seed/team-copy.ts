/**
 * Hand-written team profile copy, applied once each (Dec 2026). Each entry fills a profile from the person's own
 * interview and LinkedIn; quotes are verbatim with their source. A marker line keeps it from running twice, so CMS
 * edits after it lands always win.
 */
import type { Payload } from 'payload'

const t = (s: string) => ({ type: 'text', text: s, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const prose = (ps: string[]) => ({ root: { type: 'root', direction: 'ltr', format: '', indent: 0, version: 1, children: ps.map((x) => ({ type: 'paragraph', direction: 'ltr', format: '', indent: 0, version: 1, textFormat: 0, children: [t(x)] })) } })

type Copy = { slugs: string[]; marker: string; title?: string; linkedin?: string; hero?: { line: string; metrics: { value: string; label: string }[] }; bio: string[]; quote?: { text: string; source: string }; background?: { org: string; role: string; years: string }[] }

const COPY: Copy[] = [
  {
    // Karin Durham: LinkedIn experience, Great Friends E070 and the HR website interview with Kevin (Dec 1, 2026)
    slugs: ['karen-durham', 'karin-durham'],
    marker: 'Her first principle is to know your people',
    title: 'Chief People Officer',
    linkedin: 'https://www.linkedin.com/in/karindurham',
    bio: [
      "Karin Durham is Alpha's Chief People Officer. She has spent more than 25 years leading people teams at multi-unit, consumer-facing companies, public, private and private equity owned, usually at the stage Alpha is in now: growing fast and building as it goes.",
      'She started in operations at Jamba Juice while it was still a startup, opening a store in San Francisco and working across training and business development, before leading HR at Sendmail and Cost Plus World Market. She spent six years as head of global HR at Bare Escentuals, the company behind bareMinerals, then became head of global HR and risk management at Forever 21, reporting directly to its founder as the company opened country after country. She went on to lead HR and total rewards at Five Below and spent nearly four years as head of HR at Community Veterinary Partners before joining Alpha.',
      'At Alpha she leads the team that hires, pays, develops and supports the people behind every partner practice, so the practices can stay focused on their patients. Her first principle is to know your people. Before a partnership closes, her team is already learning what matters to the staff, what needs to stay the same and where change will be hardest. That way the first payroll lands without a hitch and the traditions a team loves carry on. Her view is simple: when the people grow, the partners grow, and so does Alpha.',
    ],
    quote: { text: "We don't want HR to be the story. We want the employee to be the story.", source: 'Karin Durham, HR website interview, Dec 1, 2026' },
    // hero: her first principle (know your people, before day one); stats from her own words and LinkedIn, no financials
    hero: { line: "Every partner's team, known before day one.", metrics: [
      { value: '25+', label: 'Years leading people teams' },
      { value: '94', label: 'People on her HR team at Forever 21' },
      { value: '30 days', label: 'For a new partner team to enroll in benefits' },
    ] },
    background: [
      { years: '2020 to 2023', role: 'VP, then SVP, Head of Human Resources', org: 'Community Veterinary Partners' },
      { years: '2018 to 2020', role: 'VP, Human Resources & Total Rewards', org: 'Five Below' },
      { years: '2015 to 2018', role: 'Head of Global Human Resources & Risk Management', org: 'Forever 21' },
      { years: '2009 to 2015', role: 'VP, Head of Global Human Resources', org: 'Bare Escentuals' },
      { years: '2002 to 2009', role: 'VP, Corporate Human Resources', org: 'Cost Plus World Market' },
      { years: '2000 to 2002', role: 'Director, Head of Global Human Resources', org: 'Sendmail' },
      { years: '', role: 'Operations, training and business development', org: 'Jamba Juice' },
    ],
  },
]

export async function applyTeamCopy(p: Payload) {
  for (const c of COPY) {
    const m = (await p.find({ collection: 'team', where: { slug: { in: c.slugs } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; name: string; bio?: unknown } | undefined
    if (!m) continue
    // hero line and stats, once (keyed on the first stat's label), separate from the bio so either can land first
    const cur = (await p.findByID({ collection: 'team', id: m.id, depth: 0, overrideAccess: true })) as unknown as { metrics?: { label?: string | null }[] | null }
    if (c.hero && !(cur.metrics || []).some((x) => x.label === c.hero!.metrics[0].label))
      await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { line: c.hero.line, metrics: c.hero.metrics } as never })
    if (JSON.stringify(m.bio || '').includes(c.marker)) continue
    await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: {
      bio: prose(c.bio),
      ...(c.title ? { title: c.title } : {}),
      ...(c.linkedin ? { linkedin: c.linkedin } : {}),
      ...(c.quote ? { quote: c.quote } : {}),
      ...(c.background ? { background: c.background } : {}),
    } as never })
    p.logger.info(`team: ${m.name} profile copy applied`)
  }
}
