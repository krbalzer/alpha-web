import type { Payload } from 'payload'

/**
 * Site review reviewers (Dec 2026): each department head (team members marked Leader) reviews their department page
 * and its profiles; John reviews the brand-level pages and can comment anywhere; Jeff reviews Operations, IT and Integrations. Created once, then the CMS owns them.
 */
const JOHN_PAGES = ['/', '/about', '/how-it-works', '/work', '/podcasts', '/training', '/team', '/careers'] // and he can comment anywhere
const JEFF_PAGES = '/team/it/*\n/team/integrations/*' // plus Operations, his own department

export async function ensureReviewers(p: Payload) {
  const have = await p.count({ collection: 'reviewers', overrideAccess: true })
  if (have.totalDocs > 0) return
  const leads = (await p.find({ collection: 'team', where: { leader: { equals: true } }, limit: 100, depth: 0, overrideAccess: true })).docs as unknown as { name: string; department?: number | null }[]
  const made = new Set<string>()
  for (const m of leads) {
    if (!m.department || made.has(m.name)) continue
    const data = m.name === 'John Wheeler' ? { pages: JOHN_PAGES.join('\n'), everything: true } : m.name === 'Jeff Peel' ? { pages: JEFF_PAGES } : {}
    await p.create({ collection: 'reviewers', overrideAccess: true, data: { name: m.name, department: m.department, ...data } as never })
    made.add(m.name)
  }
  const ops = (await p.find({ collection: 'departments', where: { slug: { equals: 'operations' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  const more: [string, Record<string, unknown>][] = [
    ['John Wheeler', { pages: JOHN_PAGES.join('\n'), everything: true }],
    ['Jeff Peel', { department: ops?.id, pages: JEFF_PAGES }],
    ['Kevin Balzer', { everything: true, pages: JOHN_PAGES.join('\n') }],
  ]
  for (const [name, data] of more) if (!made.has(name)) { await p.create({ collection: 'reviewers', overrideAccess: true, data: { name, ...data } as never }); made.add(name) }
  p.logger.info(`reviewers: created ${made.size}: ${[...made].join(', ')}`)
}
