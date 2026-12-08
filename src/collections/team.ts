import { guard } from './guard'
import type { CollectionConfig } from 'payload'
import { img, live, publicRead, seo, slug } from './fields'

/** SSO departments. Timeline span is in percent of the partnership journey (Start 0, LOI 33.3, Closed 43.75, Integrated 76.1, Ongoing 89). */
export const Departments: CollectionConfig = {
  slug: 'departments',
  access: publicRead,
  admin: { useAsTitle: 'name', defaultColumns: ['order', 'name', 'live'] },
  defaultSort: 'order',
  fields: [
    { type: 'row', fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'order', type: 'number', required: true },
    ] },
    { name: 'line', type: 'text', admin: { description: 'One line: what this team owns for a partner.' } },
    { name: 'intro', type: 'richText' },
    { name: 'timeline', type: 'group', fields: [
      { type: 'row', fields: [
        { name: 'start', type: 'number', min: 0, max: 101, required: true },
        { name: 'end', type: 'number', min: 0, max: 101, required: true },
      ] },
      { name: 'phases', type: 'array', minRows: 4, maxRows: 4, admin: { description: 'Before LOI, Diligence to close, Integration, Ongoing.' }, fields: [{ name: 'line', type: 'text' }] },
    ] },
    { name: 'owns', type: 'array', fields: [{ name: 'item', type: 'text' }] },
    { name: 'members', type: 'join', collection: 'team', on: 'department' },
    live,
    slug(),
    seo,
  ],
}

export const Team: CollectionConfig = {
  slug: 'team',
  labels: { singular: 'Team member', plural: 'Team' },
  access: publicRead,
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'title', 'department', 'order'] },
  defaultSort: 'order',
  hooks: { beforeValidate: [guard] },
  fields: [
    { type: 'row', fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'title', type: 'text', required: true },
    ] },
    { type: 'row', fields: [
      { name: 'department', type: 'relationship', relationTo: 'departments', required: true },
      { name: 'order', type: 'number', defaultValue: 99 },
      { name: 'leader', type: 'checkbox', admin: { description: 'Department lead, shown first.' } },
    ] },
    { name: 'executive', label: 'Executive team', type: 'checkbox', defaultValue: false, admin: { description: 'Shows on the Leadership row of the network timeline, which starts at Signed LOI.' } },
    img('headshot'),
    { ...img('portrait', 'Full-length cutout'), admin: { description: 'Optional. A full-length photo on the hero background (#D3CFC5) for the profile hero, shown whole. The headshot is used when empty.' } } as never,
    { name: 'yearbook', label: 'Off the clock (yearbook)', type: 'group', admin: { description: 'The yearbook card on their profile. Shows when there is a quote.' }, fields: [
      img('photo', 'Yearbook photo'),
      { type: 'row', fields: [{ name: 'quote', type: 'text' }, { name: 'year', label: 'Class of', type: 'text' }] },
      { type: 'row', fields: [{ name: 'hometown', type: 'text' }, { name: 'coffee', label: 'Coffee order', type: 'text' }] },
      { type: 'row', fields: [{ name: 'animal', label: 'Spirit animal', type: 'text' }, { name: 'hobbies', label: 'Off the clock', type: 'text' }] },
    ] },
    { name: 'line', label: 'One-liner', type: 'text', admin: { description: 'What they do for a partner, in one sentence. Shows under their title on the profile.' } },
    { name: 'askAbout', label: 'Ask me about', type: 'text', admin: { description: 'Two to four words. Shows on hover on the Team page, e.g. "the 90-day plan".' } },
    { name: 'bio', type: 'richText' },
    { name: 'ownsForYou', label: 'What they own for a partner', type: 'array', fields: [{ name: 'item', type: 'text' }] },
    { name: 'metrics', type: 'array', maxRows: 3, admin: { description: 'Role metrics that replace vanity stats in the hero.' }, fields: [
      { name: 'value', type: 'text', admin: { description: 'Typed number. Ignored when "Count from" is set.' } }, { name: 'label', type: 'text' },
      { type: 'row', fields: [
        { name: 'count', label: 'Count from', type: 'select', options: [
          { label: 'Press releases (News, with an official release)', value: 'releases' },
          { label: 'Partner rebrands (Work case studies)', value: 'rebrands' },
          { label: 'New partners announced (News)', value: 'partners' },
          { label: 'MSM episodes', value: 'msm' },
          { label: 'Issues of The Standard', value: 'issues' },
        ], admin: { description: 'Live: counted from the site on every build.' } },
        { name: 'since', type: 'date', admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' }, description: 'Only count from this month (when they joined). Empty: all time.' } },
      ] },
    ] },
    { name: 'background', type: 'array', fields: [{ name: 'org', type: 'text' }, { name: 'role', type: 'text' }, { name: 'years', type: 'text' }] },
    { name: 'linkedin', type: 'text' },
    { name: 'fitLine', label: 'Where they fit', type: 'text', admin: { description: 'One sentence on what they do for a partner, for their own stage in "Where they fit". Empty: their hero line.' } },
    { name: 'quote', label: 'In their own words', type: 'group', admin: { description: 'Their own line, verbatim. Shows under "What they own".' }, fields: [{ name: 'text', type: 'textarea' }, { name: 'source', type: 'text' }] },
    { name: 'praise', label: 'What people say about them', type: 'array', admin: { description: 'Lines other people wrote or said about them, verbatim (Slack kudos with the taco language cut, interviews). Pick the person so their photo shows; name and role are for anyone without a profile. Ask the author before adding.' }, fields: [
      { name: 'text', type: 'textarea', required: true },
      { type: 'row', fields: [
        { name: 'member', label: 'Alpha team member', type: 'relationship', relationTo: 'team' },
        { name: 'founder', type: 'relationship', relationTo: 'founders' },
      ] },
      { type: 'row', fields: [{ name: 'name', type: 'text' }, { name: 'role', type: 'text' }] },
      { name: 'source', type: 'text', admin: { description: 'Where it came from, e.g. #props, Mar 4 2026. Not shown.' } },
    ] },
    live,
    slug(),
    seo,
  ],
}
