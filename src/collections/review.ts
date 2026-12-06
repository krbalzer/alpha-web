import { randomBytes } from 'node:crypto'
import type { CollectionConfig } from 'payload'
import { admin } from '../access'

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')

/**
 * Site review (Dec 2026, before the Jan 4 launch). Each reviewer gets a private link (/?review=<token>) and comments
 * on the site itself: click an element, say what to change. Reviewers see only their own notes; admins see all, by name.
 */
export const Reviewers: CollectionConfig = {
  slug: 'reviewers',
  labels: { singular: 'Reviewer', plural: 'Reviewers' },
  access: { read: admin, create: admin, update: admin, delete: admin },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'department', 'everything', 'updatedAt'], group: 'Site review', description: 'Who reviews the site and which pages are theirs. Their link: the site address + /?review=<token>.' },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'department', type: 'relationship', relationTo: 'departments', admin: { description: 'Their department page and every profile in it.' } },
    { name: 'pages', type: 'textarea', admin: { description: 'More pages, one path per line (e.g. / or /about). /team/it/* adds that department page and every profile in it.' } },
    { name: 'everything', label: 'Can review every page', type: 'checkbox', defaultValue: false },
    { name: 'active', label: 'Link works', type: 'checkbox', defaultValue: true, admin: { description: 'Untick to close their review (their link stops showing the Review bar). Their notes stay.' } },
    { name: 'token', type: 'text', index: true, unique: true, admin: { readOnly: true, description: 'Set on save. Their link is the site address + /?review= this.' } },
    { name: 'link', label: 'Their link', type: 'text', virtual: true, admin: { readOnly: true, description: 'Copy this and send it to them. Anyone with it can leave notes as this reviewer.' },
      hooks: { afterRead: [({ siblingData }) => (siblingData?.token ? `${siteUrl()}/?review=${siblingData.token}` : '')] } },
  ],
  hooks: {
    beforeChange: [({ data, originalDoc }) => {
      if (data && !data.token && !originalDoc?.token) data.token = randomBytes(18).toString('base64url')
      return data
    }],
  },
}

export const ReviewNotes: CollectionConfig = {
  slug: 'review-notes',
  labels: { singular: 'Review note', plural: 'Review notes' },
  access: { read: admin, create: admin, update: admin, delete: admin },
  admin: { useAsTitle: 'path', defaultColumns: ['path', 'reviewer', 'kind', 'quote', 'status', 'createdAt'], group: 'Site review', description: 'Every note from the site review. Work through by page; "Conflict" when two reviewers ask for different things.' },
  defaultSort: 'path',
  fields: [
    { type: 'row', fields: [
      { name: 'reviewer', type: 'relationship', relationTo: 'reviewers', required: true },
      { name: 'path', type: 'text', required: true, index: true },
    ] },
    { type: 'row', fields: [
      { name: 'kind', type: 'select', required: true, defaultValue: 'wording', options: [
        { label: 'Wording', value: 'wording' }, { label: 'Wrong fact', value: 'fact' }, { label: 'Missing', value: 'missing' },
        { label: 'Remove', value: 'remove' }, { label: 'Design', value: 'design' }, { label: 'General', value: 'general' }, { label: 'Looks good', value: 'approve' },
      ] },
      { name: 'device', type: 'select', defaultValue: 'desktop', options: [{ label: 'Desktop', value: 'desktop' }, { label: 'Phone', value: 'phone' }] },
    ] },
    { name: 'quote', label: 'On', type: 'text', admin: { description: 'The text they clicked, as it read on the page.' } },
    { name: 'note', type: 'textarea' },
    { name: 'suggestion', label: 'Suggested wording', type: 'textarea' },
    { name: 'selector', type: 'text', admin: { readOnly: true, description: 'Where on the page (for finding it again).' } },
    { name: 'status', type: 'select', required: true, defaultValue: 'new', admin: { position: 'sidebar', description: 'The reviewer sees this on their note: Done or Declined (with your response) shows as addressed.' }, options: [
      { label: 'New', value: 'new' }, { label: 'Accepted', value: 'accepted' }, { label: 'Conflict', value: 'conflict' }, { label: 'Done', value: 'done' }, { label: 'Declined', value: 'declined' },
    ] },
    { name: 'response', type: 'textarea', admin: { position: 'sidebar', description: 'What we did, or why not. The reviewer sees this.' } },
  ],
}
