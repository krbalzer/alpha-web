import type { Payload } from 'payload'

/**
 * The SSO team members missing from the site (Dec 8 2026, titles from Slack). Each gets a profile invite once
 * (by name, with their Slack ID); saving it makes their hidden team profile. A card in #alpha-site sends all the links.
 */
const NEW: { name: string; title: string; dept: string; slack: string }[] = [
  { name: 'Amarilis Abreu', title: 'Senior Accountant', dept: 'finance', slack: 'U0AKCDDDUJU' },
  { name: 'Jamie Covey', title: 'Procurement Specialist', dept: 'finance', slack: 'U096Y6M0GJZ' },
  { name: 'Nicole Feldman', title: 'Accounts Payable Clerk', dept: 'finance', slack: 'U0ATBSTJWPJ' },
  { name: 'Krysten Srail', title: 'AP Coordinator', dept: 'finance', slack: 'U0B7JKMHB7H' },
  { name: 'Alex Lopez', title: 'People Operations Manager', dept: 'hr', slack: 'U0B34F9BS9X' },
  { name: 'Amanda Ponteliona', title: '', dept: 'hr', slack: 'U09J725NB24' },
  { name: 'Juliet Rosales', title: 'IT Analyst', dept: 'it', slack: 'U07L2LW9J1X' },
  { name: 'Eric Herrera', title: 'IT Manager', dept: 'it', slack: 'U08HD88MJSD' },
  { name: 'Liz Santrizos', title: 'Project Manager', dept: 'integrations', slack: 'U0C9RQ3K08H' },
  { name: 'Ian Outka', title: 'Digital Marketing Assistant', dept: 'marketing', slack: 'U08VB5ZBU9Y' },
]

export async function ensureInvites(p: Payload) {
  const all = (await p.find({ collection: 'profile-invites', limit: 500, depth: 0, pagination: false, overrideAccess: true })).docs as unknown as { id: number; name: string; slackUser?: string | null }[]
  const have = new Set(all.map((x) => x.name))
  const depts = (await p.find({ collection: 'departments', limit: 50, depth: 0, overrideAccess: true })).docs as unknown as { id: number; slug: string }[]
  let n = 0
  // invites made before Slack IDs were added get theirs once (then the card below goes out once)
  for (const inv of all) {
    const x = NEW.find((y) => y.name === inv.name)
    if (x && !inv.slackUser) { await p.update({ collection: 'profile-invites', id: inv.id, overrideAccess: true, data: { slackUser: x.slack } as never }); n++ }
  }
  for (const x of NEW) {
    if (have.has(x.name)) continue
    try {
      await p.create({ collection: 'profile-invites', overrideAccess: true, data: { name: x.name, title: x.title, slackUser: x.slack, department: depts.find((d) => d.slug === x.dept)?.id } as never })
      n++
    } catch (e) { console.warn(`invites: ${x.name} skipped`, e) } // one bad record never holds up the rest
  }
  if (n) p.logger.info(`invites: ${n} profile invites ready`)
  // A card in #alpha-site: "Send all N links" DMs each of them from the Alpha Site app. It comes back on each
  // deploy while any of these invites is still unsent, so a missed or failed card is never the end of it.
  const { offerSendAll } = await import('@/lib/invite-card')
  await offerSendAll(p, NEW.map((x) => x.name))
  // profiles sent before the full draft existed: draft the rest and post the review card (once each)
  const { redraftSubmitted } = await import('@/lib/invite-review')
  await redraftSubmitted(p).catch((e) => console.warn('invites: redraft skipped', e))
  // Eric Herrera (Dec 8): Kevin's edits to the drafted profile, then live. Only while the draft is untouched.
  {
    const m = (await p.find({ collection: 'team', where: { slug: { equals: 'eric-herrera' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; line?: string | null; bio?: unknown; yearbook?: Record<string, unknown> | null; live?: boolean | null } | undefined
    if (m && !m.live && JSON.stringify(m.bio || '').includes('Eric Herrera is IT Manager at Alpha Aesthetics Partners')) {
      const { prose } = await import('@/lib/invite-review')
      const yb = m.yearbook || {}
      await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: {
        line: 'Makes technology work for every practice.',
        bio: prose([
          'Eric Herrera leads IT for Alpha and every partner practice. He makes sure the technology works for the people using it, from moving teams onto new systems to building the infrastructure that makes their days easier.',
          'Before Alpha, Eric worked at Deloitte, D4C Dental Brands, and Pond and Company. People come to him for anything tech-related, including EMR, M365, cybersecurity and AI, and he is always glad to be asked whether technology can help.',
        ]),
        // his own quote, without the "Beatles Quote" label he typed in front of it
        yearbook: { ...yb, quote: String(yb.quote || '').replace(/^\s*Beatles Quote\s*/i, '').replace(/^[“"]|[”"]$/g, '').trim() || yb.quote },
        background: [{ org: 'Deloitte', role: '', years: '' }, { org: 'D4C Dental Brands', role: '', years: '' }, { org: 'Pond and Company', role: '', years: '' }],
        live: true,
      } as never })
      const inv = (await p.find({ collection: 'profile-invites', where: { name: { equals: 'Eric Herrera' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
      if (inv) await p.update({ collection: 'profile-invites', id: inv.id, overrideAccess: true, data: { status: 'live' } as never })
      p.logger.info('invites: Eric Herrera edited and live')
    }
  }
  // Eric's work history as a list. His edits went live a deploy before the list existed, so the block above no
  // longer runs for him: swap his own sentence for the three employers, only while that sentence is still the history.
  {
    const m = (await p.find({ collection: 'team', where: { slug: { equals: 'eric-herrera' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; background?: { org?: string | null }[] | null } | undefined
    const bg = m?.background || []
    if (m && bg.length === 1 && /^my experience includes/i.test(bg[0].org || ''))
      await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { background: ['Deloitte', 'D4C Dental Brands', 'Pond and Company'].map((org) => ({ org, role: '', years: '' })) } as never })
  }
  // IT (Dec 8): Eric Herrera, IT Manager, leads the team; Alexandra FitzPatrick and Juliet Rosales report to him
  for (const [slug, leader] of [['eric-herrera', true], ['alexandra-fitzpatrick', false]] as const) {
    const m = (await p.find({ collection: 'team', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as unknown as { id: number; leader?: boolean | null; order?: number | null } | undefined
    if (m && !!m.leader !== leader) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { leader } as never })
    // Dec 26: first in IT, but below the directors (6 to 16) company-wide. Only while he still has the 1 this block used to set.
    if (m && leader && m.order === 1) await p.update({ collection: 'team', id: m.id, overrideAccess: true, data: { order: 16.5 } as never })
  }
}
