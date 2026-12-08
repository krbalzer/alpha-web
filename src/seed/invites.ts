import type { Payload } from 'payload'

/**
 * The SSO team members missing from the site (Dec 8 2026, titles from Slack). Each gets a profile invite once
 * (by name); saving it makes their hidden team profile. Kevin sends each "Their link" in Slack.
 */
const NEW: { name: string; title: string; dept: string }[] = [
  { name: 'Amarilis Abreu', title: 'Senior Accountant', dept: 'finance' },
  { name: 'Jamie Covey', title: 'Procurement Specialist', dept: 'finance' },
  { name: 'Nicole Feldman', title: 'Accounts Payable Clerk', dept: 'finance' },
  { name: 'Krysten Srail', title: 'AP Coordinator', dept: 'finance' },
  { name: 'Alex Lopez', title: 'People Operations Manager', dept: 'hr' },
  { name: 'Amanda Ponteliona', title: '', dept: 'hr' },
  { name: 'Juliet Rosales', title: 'IT Analyst', dept: 'it' },
  { name: 'Eric Herrera', title: 'IT Manager', dept: 'it' },
  { name: 'Liz Santrizos', title: 'Project Manager', dept: 'integrations' },
  { name: 'Ian Outka', title: 'Digital Marketing Assistant', dept: 'marketing' },
]

export async function ensureInvites(p: Payload) {
  const have = new Set(((await p.find({ collection: 'profile-invites', limit: 500, depth: 0, pagination: false, overrideAccess: true })).docs as unknown as { name: string }[]).map((x) => x.name))
  const depts = (await p.find({ collection: 'departments', limit: 50, depth: 0, overrideAccess: true })).docs as unknown as { id: number; slug: string }[]
  let n = 0
  for (const x of NEW) {
    if (have.has(x.name)) continue
    await p.create({ collection: 'profile-invites', overrideAccess: true, data: { name: x.name, title: x.title, department: depts.find((d) => d.slug === x.dept)?.id } as never })
    n++
  }
  if (n) p.logger.info(`invites: ${n} profile invites ready (CMS > Team > Profile invites > Their link)`)
}
