import { randomBytes } from 'node:crypto'
import type { CollectionConfig } from 'payload'
import { admin } from '../access'

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')

/**
 * Team profile invites (Dec 2026): a personal link a new team member opens on their phone to fill in their own
 * profile (three questions, the yearbook card, a photo). Answers land on their team profile, kept hidden until
 * someone turns it on. Admin only: the token is the login.
 */
export const ProfileInvites: CollectionConfig = {
  slug: 'profile-invites',
  labels: { singular: 'Profile invite', plural: 'Profile invites' },
  access: { read: admin, create: admin, update: admin, delete: admin },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'title', 'status', 'submittedAt'], group: 'Team', description: 'New Slack members get a card in #alpha-site; "Send profile link" makes the invite and DMs them. Or add one here and send "Their link" yourself. Answers fill a hidden team profile; turn on "Live" on the profile to publish.' },
  fields: [
    { type: 'row', fields: [{ name: 'name', type: 'text', required: true }, { name: 'title', type: 'text' }] },
    { type: 'row', fields: [
      { name: 'department', type: 'relationship', relationTo: 'departments' },
      { name: 'team', label: 'Their profile', type: 'relationship', relationTo: 'team', admin: { description: 'Made hidden when the invite is saved.' } },
    ] },
    { type: 'row', fields: [
      { name: 'slackUser', label: 'Slack user ID', type: 'text', admin: { description: 'Set when they joined Slack; the link goes to them as a DM from the Alpha Site app.' } },
      { name: 'token', type: 'text', index: true, unique: true, admin: { readOnly: true } },
    ] },
    { name: 'link', label: 'Their link', type: 'text', virtual: true, admin: { readOnly: true, description: 'Send this to them in Slack. Anyone with it can fill in this profile.' },
      hooks: { afterRead: [({ siblingData }) => (siblingData?.token ? `${siteUrl()}/team/hello/${siblingData.token}` : '')] } },
    { type: 'row', fields: [
      { name: 'status', type: 'select', defaultValue: 'new', options: [{ label: 'Not sent', value: 'new' }, { label: 'Sent', value: 'sent' }, { label: 'Opened', value: 'opened' }, { label: 'Submitted', value: 'submitted' }, { label: 'Live', value: 'live' }] },
      { name: 'sentAt', type: 'date', admin: { readOnly: true } },
      { name: 'openedAt', type: 'date', admin: { readOnly: true } },
      { name: 'submittedAt', type: 'date', admin: { readOnly: true } },
      { name: 'nudgedAt', type: 'date', admin: { readOnly: true, description: 'Last reminder DM.' } },
      { name: 'nudges', type: 'number', defaultValue: 0, admin: { readOnly: true } },
    ] },
    { type: 'collapsible', label: 'Their answers', fields: [
      { name: 'what', label: 'What they do for partners', type: 'textarea' },
      { name: 'before', label: 'Before Alpha', type: 'textarea' },
      { name: 'askFor', label: 'What people come to them for', type: 'textarea' },
      { type: 'row', fields: [{ name: 'classOf', type: 'text' }, { name: 'ybQuote', label: 'Yearbook quote', type: 'text' }] },
      { type: 'row', fields: [{ name: 'hometown', type: 'text' }, { name: 'coffee', type: 'text' }] },
      { type: 'row', fields: [{ name: 'animal', label: 'Spirit animal', type: 'text' }, { name: 'hobbies', label: 'Off the clock', type: 'text' }] },
      { type: 'row', fields: [
        { name: 'ybPhoto', label: 'High school photo', type: 'upload', relationTo: 'media' },
        { name: 'photo', label: 'Photo for now', type: 'upload', relationTo: 'media' },
      ] },
    ] },
    { name: 'bioDraft', label: 'Bio draft', type: 'textarea', admin: { readOnly: true, description: 'Drafted from their answers and copied to their profile while its bio is empty.' } },
  ],
  hooks: {
    beforeChange: [({ data, originalDoc }) => {
      if (data && !data.token && !originalDoc?.token) data.token = randomBytes(18).toString('base64url')
      return data
    }],
    // every invite has a hidden team profile to fill
    afterChange: [async ({ doc, req, operation }) => {
      if (operation !== 'create' || doc.team) return doc
      const p = req.payload
      const existing = (await p.find({ collection: 'team', where: { name: { equals: doc.name } }, limit: 1, depth: 0, overrideAccess: true, req })).docs[0]
      const slug = String(doc.name).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      const team = existing || await p.create({ collection: 'team', overrideAccess: true, req, data: { name: doc.name, title: doc.title || 'Title to come', // required on team; the hidden profile takes their own title when they submit slug, department: typeof doc.department === 'object' ? doc.department?.id : doc.department, order: 99, live: false } as never })
      await p.update({ collection: 'profile-invites', id: doc.id, overrideAccess: true, req, data: { team: team.id } as never })
      return { ...doc, team: team.id }
    }],
  },
}
