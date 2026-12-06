import { randomBytes } from 'node:crypto'
import { REPORTS, STAGES } from '../lib/portal'
import { admin, adminField, allow } from '../access'
import { guard } from './guard'
import type { CollectionConfig, GlobalConfig } from 'payload'
import { ValidationError } from 'payload'
import { findLeadFolder } from '../lib/dropbox'
import { img, live, publicRead, seo, slug } from './fields'

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'News story', plural: 'News' },
  // contributors (Lauren runs the PR account) write and publish releases; deleting stays with admin
  access: { ...publicRead, create: allow('contributor'), update: allow('contributor') },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'published', 'live'] },
  defaultSort: '-published',
  hooks: { beforeValidate: [guard] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { type: 'row', fields: [
      { name: 'category', type: 'select', options: ['New partner', 'Opening', 'Rebrand', 'Event', 'People', 'University', 'Network', 'Press', 'Podcast', 'Partnership', 'Team'], admin: { description: 'The filter it shows under on News. Event: anything in person, Labs included. Partnership and Team are older labels.' } },
      { name: 'published', type: 'date', required: true },
    ] },
    { name: 'headline', type: 'text', admin: { description: 'The story headline, in sentence case and our voice ("Preva Aesthetics joins Alpha, and the network reaches Colorado"). Empty: the title above is used.' } },
    { name: 'standfirst', type: 'textarea', admin: { description: 'One or two sentences under the headline. Empty: the first sentence of the release dek.' } },
    img('cover'),
    { name: 'story', type: 'richText', admin: { description: 'The story in our voice. Quotes go in Quotes below, verbatim. Empty: the official release is the story.' } },
    { name: 'chapters', type: 'array', admin: { description: 'For stories that unfold (a tuck-in, a rebrand, a launch event): add a chapter when the next part happens. Each new chapter moves the story back to the top of News.' }, fields: [
      { type: 'row', fields: [
        { name: 'date', type: 'date', required: true },
        { name: 'heading', type: 'text', required: true, admin: { description: 'e.g. "The reveal" or "Launch night in Winchester".' } },
      ] },
      { name: 'body', type: 'textarea' },
      { name: 'photos', type: 'upload', relationTo: 'media', hasMany: true },
    ] },
    { name: 'quotes', type: 'array', admin: { description: 'Verbatim only. Pick the person so their photo shows; name and role are for anyone without a profile.' }, fields: [
      { name: 'text', type: 'textarea', required: true },
      { type: 'row', fields: [
        { name: 'member', label: 'Alpha team member', type: 'relationship', relationTo: 'team' },
        { name: 'founder', type: 'relationship', relationTo: 'founders' },
      ] },
      { type: 'row', fields: [{ name: 'name', type: 'text' }, { name: 'role', type: 'text' }] },
    ] },
    { type: 'collapsible', label: 'Official release', admin: { initCollapsed: false }, fields: [
      { type: 'row', fields: [
        { name: 'isRelease', label: 'Has an official release', type: 'checkbox', defaultValue: true, admin: { description: 'Off for story-only news (an opening we never put on the wire).' } },
        { name: 'releaseUrl', label: 'PR Newswire link', type: 'text' },
      ] },
      { name: 'dek', label: 'Release dek', type: 'textarea', admin: { description: 'The dateline paragraph, as distributed.' } },
      { name: 'body', label: 'Release text', type: 'richText', admin: { description: 'The release exactly as it went out. Title above is its headline.' } },
    ] },
    { name: 'brands', type: 'relationship', relationTo: 'brands', hasMany: true },
    { name: 'author', type: 'relationship', relationTo: 'team' },
    live,
    slug('title'),
    seo,
  ],
}

/** The Standard: the monthly issue. Same items on /news/the-standard/[n] and, once mail is set up, in the email. */
export const Issues: CollectionConfig = {
  slug: 'issues',
  labels: { singular: 'The Standard issue', plural: 'The Standard' },
  access: { ...publicRead, create: allow('contributor'), update: allow('contributor') },
  admin: { useAsTitle: 'title', defaultColumns: ['number', 'title', 'month', 'live'], description: 'One a month. Pick the stories from News; Lauren writes the note.' },
  defaultSort: '-number',
  hooks: { beforeValidate: [guard] },
  fields: [
    { type: 'row', fields: [
      { name: 'number', type: 'number', required: true, unique: true },
      { name: 'month', type: 'date', required: true, admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMMM yyyy' } } },
    ] },
    { name: 'title', type: 'text', required: true, admin: { description: 'The subject line, e.g. "Refined at Blossom opens".' } },
    { name: 'note', type: 'textarea', admin: { description: 'Two or three lines from Lauren. The only part written fresh each issue.' } },
    { name: 'items', label: 'Stories', type: 'relationship', relationTo: 'articles', hasMany: true, admin: { description: 'In order. The first is the lead.' } },
    { name: 'sentAt', type: 'date', admin: { position: 'sidebar', readOnly: true, description: 'Set when the email goes out.' } },
    live,
  ],
}

/** People who asked for The Standard. Written by /news/subscribe; nobody types into this by hand. */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  access: { read: admin, create: admin, update: admin, delete: admin },
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'source', 'createdAt', 'unsubscribed'] },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true },
    { type: 'row', fields: [
      { name: 'source', type: 'text', admin: { description: 'The page they signed up on.' } },
      { name: 'unsubscribed', type: 'checkbox', defaultValue: false },
    ] },
  ],
}

export const Resources: CollectionConfig = {
  slug: 'resources',
  access: publicRead,
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'format', 'gated'] },
  hooks: { beforeValidate: [guard] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { type: 'row', fields: [
      { name: 'format', type: 'select', options: ['Guide', 'Template', 'Calculator', 'Checklist', 'Video'] },
      { name: 'gated', type: 'checkbox', defaultValue: true },
    ] },
    { name: 'summary', type: 'textarea' },
    { type: 'row', fields: [
      { name: 'category', type: 'select', options: ['M&A', 'Marketing', 'Growth', 'Operations'] },
      { name: 'kind', label: 'Type label', type: 'text', admin: { description: 'Shown on the card, e.g. eBook, Template, Webinar.' } },
    ] },
    img('cover'),
    { name: 'file', type: 'upload', relationTo: 'media', admin: { description: 'A PDF people download. Or use Link instead.' } },
    { name: 'link', type: 'text', admin: { description: 'A Google Doc, Sheet or video link, when there is no file. Neither one: the card asks them to talk to us.' } },
    { type: 'row', fields: [
      { name: 'value', type: 'text', admin: { description: 'What it is worth, as the old site showed it (e.g. $49). Not shown yet.' } },
      { name: 'order', type: 'number', admin: { description: 'Lower first, within its category.' } },
      { name: 'featured', type: 'checkbox', defaultValue: false, admin: { description: 'The big card at the top of Resources.' } },
    ] },
    { name: 'access', label: 'Who gets it', type: 'select', defaultValue: 'email', options: [
      { label: 'Open (no form)', value: 'open' },
      { label: 'Email (growth tools)', value: 'email' },
      { label: 'Qualified (M&A: the Let\u2019s talk questions)', value: 'qualified' },
      { label: 'Partner portal (teaser on Resources)', value: 'portal' },
    ], admin: { description: 'Release by readiness: open to earn trust, an email for growth tools, the qualifier for M&A, the portal for what is earned in a deal.' } },
    live,
    slug('title'),
    seo,
  ],
}

/** Network numbers live in one place. Homepage, menu and Locations read from here. */
export const Network: GlobalConfig = {
  slug: 'network',
  access: { read: () => true, update: admin },
  fields: [
    { type: 'row', fields: [
      { name: 'brandsOverride', type: 'number', admin: { description: 'Leave empty to count live Brands.' } },
      { name: 'locationsOverride', type: 'number', admin: { description: 'Leave empty to count live Locations.' } },
      { name: 'statesOverride', type: 'number', admin: { description: 'Leave empty to count distinct states.' } },
    ] },
    { name: 'address', type: 'text', defaultValue: '993 Governor Dr #101, El Dorado Hills, CA 95762' },
    { name: 'instagram', type: 'text' },
    { name: 'linkedin', type: 'text' },
    {
      name: 'suppressed', label: 'Never publish', type: 'array',
      access: { read: ({ req }) => !!req.user, update: adminField },
      admin: { description: 'People who must not appear anywhere on the site. Any save that mentions one of these names is blocked. Staff only; never sent to the site.' },
      fields: [{ name: 'name', type: 'text', required: true }],
    },
  ],
}

/** Privacy, Terms, Accessibility. One template; each section is its own rich text so the page builds its table of contents. */
export const Legal: CollectionConfig = {
  slug: 'legal',
  labels: { singular: 'Legal page', plural: 'Legal' },
  access: publicRead,
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', 'updated'] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'updated', type: 'date', required: true },
    { name: 'order', type: 'number', defaultValue: 1 },
    { name: 'sections', type: 'array', minRows: 1, fields: [{ name: 'heading', type: 'text', required: true }, { name: 'body', type: 'richText', required: true }] },
    live,
    slug('title'),
  ],
}

/** Let's talk submissions. Written by /talk/submit; staff only. */
export const Leads: CollectionConfig = {
  slug: 'leads',
  access: { read: allow('partnerships'), create: () => false, update: allow('partnerships'), delete: admin },
  admin: { useAsTitle: 'email', defaultColumns: ['createdAt', 'practice', 'name', 'screen', 'stage', 'test'], description: 'Every Let\'s talk submission. Partner inquiries get a private portal link; move the stage here to move their tracker.' },
  defaultSort: '-createdAt',
  fields: [
    { type: 'row', fields: [
      { name: 'kind', type: 'select', options: [{ label: 'Partner inquiry', value: 'partner' }, { label: 'Something else', value: 'other' }], required: true },
      { name: 'status', type: 'select', defaultValue: 'new', options: ['new', 'contacted', 'qualified', 'closed'] },
    ] },
    { type: 'row', fields: [{ name: 'name', type: 'text' }, { name: 'practice', type: 'text' }] },
    { type: 'row', fields: [{ name: 'email', type: 'email', required: true }, { name: 'phone', type: 'text' }] },
    { name: 'topic', type: 'text' },
    { name: 'message', type: 'textarea' },
    { name: 'answers', type: 'json', admin: { description: 'Qualifier answers.' } },
    { name: 'profile', type: 'json', admin: { description: 'Their Alpha profile, written by the owner in the portal (saved as they type). Becomes their brand page at launch.' } },
    { name: 'page', type: 'text' },
    { type: 'collapsible', label: 'Partner portal', admin: { initCollapsed: false }, fields: [
      { type: 'row', fields: [
        { name: 'stage', type: 'select', defaultValue: 'intro', options: STAGES.map((s) => ({ label: s.t, value: s.key })), admin: { description: 'Where they are on the path. Changing it moves their tracker.' } },
        { name: 'guide', type: 'text', defaultValue: 'Tyler', admin: { description: 'First name shown as their guide.' } },
      ] },
      { name: 'stageNote', label: 'Note for this stage', type: 'textarea', admin: { description: 'Shown to the prospect as their guide\'s note on the portal. Optional; a default note shows per stage.' } },
      { name: 'journeyNotes', label: 'Notes along the way', type: 'textarea', admin: { description: 'What came up on calls: worries, questions, what landed. Internal. Feeds the quarterly readout of where owners hesitate.' } },
      { name: 'signals', label: 'Concerns by stage', type: 'json', admin: { readOnly: true, condition: (d) => !!d?.signals, description: 'Tapped by the guide in Slack at each stage change.' } },
      { type: 'row', fields: [
        { name: 'outcome', type: 'select', defaultValue: 'active', options: [
          { label: 'Active', value: 'active' }, { label: 'On hold', value: 'hold' }, { label: 'They withdrew', value: 'withdrew' }, { label: 'We passed', value: 'passed' }, { label: 'Closed', value: 'closed' },
        ], admin: { description: 'Ending a lead posts a short debrief to Slack for the guide.' } },
        { name: 'endedStage', label: 'Ended at', type: 'text', admin: { readOnly: true, description: 'The stage they were in when it ended.' } },
      ] },
      { type: 'collapsible', label: 'Debrief', admin: { initCollapsed: false, condition: (d) => d?.outcome === 'withdrew' || d?.outcome === 'passed' || d?.outcome === 'hold' }, fields: [
        { name: 'endedBy', label: 'Who ended it', type: 'select', options: [{ label: 'They did', value: 'them' }, { label: 'We did', value: 'us' }, { label: 'Both', value: 'both' }] },
        { name: 'outcomeReason', label: 'The real reason', type: 'textarea', admin: { description: 'Internal. Never shown to them.' } },
        { name: 'wouldChange', label: 'What would have changed it', type: 'textarea', admin: { description: 'A person, a piece of content, a number, more time, nothing.' } },
        { name: 'couldBetter', label: 'We could have handled this better', type: 'checkbox', defaultValue: false },
        { name: 'askFeedback', label: 'Ask them for feedback', type: 'checkbox', defaultValue: false, admin: { condition: (d) => d?.outcome === 'withdrew', description: 'Their portal link opens four short questions instead of a closed note. Send them the link yourself (or it goes by email once email is connected). Use it when it fits, usually after a call.' } },
        { name: 'exit', label: 'Their answers', type: 'json', admin: { readOnly: true, condition: (d) => !!d?.exit } },
        { type: 'row', fields: [
          { name: 'exitMailAt', label: 'Feedback email sent', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
          { name: 'exitAt', label: 'Answers received', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
        ] },
      ] },
      { name: 'finSentAt', label: 'Financials sent for review', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' }, description: 'Set when the owner presses Send financials to Tyler.' } },
      { name: 'portalToken', type: 'text', unique: true, index: true, admin: { readOnly: true, description: 'Private link: /portal/<this>. Anyone with it can see this portal, so send it only to the owner.' } },
      { name: 'files', type: 'join', collection: 'lead-files', on: 'lead' },
      { name: 'dropboxFolder', label: 'Dropbox folder', type: 'text', admin: { description: 'The lead\'s folder name in 4. M&A Pipeline (or paste its Dropbox link). Portal uploads land in its From Company/Portal uploads. The site never creates, moves or renames folders.' } },
      { type: 'row', fields: [
        { name: 'dropboxFolderId', type: 'text', admin: { readOnly: true, description: 'Set when linked. Follows the folder if it moves stages.' } },
        { name: 'dropboxFolderPath', label: 'Linked to', type: 'text', admin: { readOnly: true } },
      ] },
    ] },
    { name: 'test', label: 'Test lead', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Made-up data. Never synced to Smartsheet, Dropbox or notifications.' } },
    // Screening (src/lib/screen.ts): web leads wait for Tyler in Slack or on /partnerships
    { name: 'screen', label: 'Screening', type: 'select', defaultValue: 'approved', options: [
      { label: 'Web lead (waiting)', value: 'web' }, { label: 'Intro call', value: 'approved' }, { label: 'Passed', value: 'passed' },
    ], admin: { position: 'sidebar', description: 'Web leads stay off the pipeline until someone picks Intro call or Pass.' } },
    { name: 'screenedBy', type: 'text', admin: { position: 'sidebar', readOnly: true } },
    { name: 'screenedAt', type: 'date', admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'passMailAt', label: 'Pass note goes out', type: 'date', admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'passMailSentAt', label: 'Pass note sent', type: 'date', admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'passMailError', type: 'text', admin: { position: 'sidebar', readOnly: true, condition: (d) => !!d?.passMailError } },
  ],
  hooks: {
    afterChange: [async ({ doc, previousDoc, operation }) => {
      // the guide's 30-second check-ins in Slack: what came up at the stage that just ended, and a debrief when a lead ends
      if (operation !== 'update' || doc.kind !== 'partner' || doc.test) return doc
      const { journeyCard } = await import('@/lib/slack')
      const { slack } = await import('@/lib/slack')
      const ended = (doc.outcome === 'withdrew' || doc.outcome === 'passed') && doc.outcome !== previousDoc?.outcome
      if (ended) { const c = journeyCard(doc, 'end'); await slack('np', c.text, c.blocks) }
      else if (doc.stage && previousDoc?.stage && doc.stage !== previousDoc.stage) { const c = journeyCard({ ...doc, stage: previousDoc.stage, movedTo: doc.stage }, 'stage'); await slack('np', c.text, c.blocks) }
      return doc
    }],
    beforeChange: [({ data, originalDoc }) => {
      // every lead gets a private portal link; older leads get one the next time they're saved
      if (data && !data.portalToken && !originalDoc?.portalToken) data.portalToken = randomBytes(24).toString('base64url')
      // remember where a lead ended, the moment it ends
      if (data && (data.outcome === 'withdrew' || data.outcome === 'passed') && data.outcome !== originalDoc?.outcome) data.endedStage = data.stage || originalDoc?.stage || ''
      if (data && data.outcome === 'active' && originalDoc?.outcome && originalDoc.outcome !== 'active') data.endedStage = ''
      return data
    }, async ({ data, originalDoc }) => {
      // link to Dropbox only when someone types or changes the folder (read-only lookup)
      if (!data || data.dropboxFolder === undefined || data.dropboxFolder === originalDoc?.dropboxFolder) return data
      if (!data.dropboxFolder) { data.dropboxFolderId = null; data.dropboxFolderPath = null; return data }
      if (data.test ?? originalDoc?.test) throw new ValidationError({ errors: [{ path: 'dropboxFolder', message: 'Test leads never link to Dropbox.' }] })
      try {
        const f = await findLeadFolder(data.dropboxFolder)
        data.dropboxFolderId = f.id; data.dropboxFolderPath = f.path
      } catch (e) {
        throw new ValidationError({ errors: [{ path: 'dropboxFolder', message: (e as Error).message }] })
      }
      return data
    }],
  },
}

/** Files a prospect uploads through the portal. Read by New Partnerships only; served through Payload, never public. */
export const LeadFiles: CollectionConfig = {
  slug: 'lead-files',
  labels: { singular: 'Lead file', plural: 'Lead files' },
  access: { read: allow('partnerships'), create: allow('partnerships'), update: allow('partnerships'), delete: allow('partnerships') },
  admin: { useAsTitle: 'filename', defaultColumns: ['filename', 'lead', 'report', 'status', 'createdAt'], description: 'Review each file. "Needs changes" sends your note back to the prospect.' },
  defaultSort: '-createdAt',
  upload: { mimeTypes: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel', 'text/csv', 'application/pdf'] },
  fields: [
    { type: 'row', fields: [
      { name: 'lead', type: 'relationship', relationTo: 'leads', required: true },
      { name: 'report', type: 'select', required: true, options: REPORTS.map((r) => ({ label: r.t, value: r.key })) },
    ] },
    { name: 'status', type: 'select', defaultValue: 'review', required: true, options: [{ label: 'In review', value: 'review' }, { label: 'Approved', value: 'ok' }, { label: 'Needs changes', value: 'fix' }] },
    { name: 'feedback', type: 'textarea', admin: { condition: (_, s) => s?.status === 'fix', description: 'What to change. The prospect sees this.' } },
    { name: 'dropbox', label: 'In Dropbox', type: 'text', admin: { readOnly: true, description: 'Where the site added this file, or why it couldn\'t.' } },
  ],
}
