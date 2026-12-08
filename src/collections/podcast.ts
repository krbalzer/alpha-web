import { guard } from './guard'
import type { CollectionConfig } from 'payload'
import { img, live, publicRead, seo, slug } from './fields'


export const Shows: CollectionConfig = {
  slug: 'shows',
  access: publicRead,
  admin: { useAsTitle: 'name', defaultColumns: ['order', 'name', 'schedule', 'live'] },
  defaultSort: 'order',
  hooks: { beforeValidate: [guard] },
  fields: [
    { type: 'row', fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'short', type: 'text' },
      { name: 'order', type: 'number' },
    ] },
    { name: 'tagline', type: 'textarea' },
    { name: 'schedule', type: 'text', admin: { description: 'e.g. New every Wednesday' } },
    { name: 'hosts', type: 'relationship', relationTo: 'speakers', hasMany: true },
    { type: 'row', fields: [
      { name: 'bg', label: 'Cover color', type: 'text' },
      { name: 'fg', label: 'Type color', type: 'text' },
    ] },
    img('artwork'),
    { name: 'rss', label: 'Libsyn RSS URL', type: 'text', admin: { description: 'Episodes import from here.' } },
    { name: 'links', type: 'group', fields: [
      { name: 'spotify', type: 'text' }, { name: 'apple', type: 'text' }, { name: 'youtube', type: 'text' },
    ] },
    { name: 'drive', label: 'Google Drive', type: 'group', admin: { description: 'New episodes fill in from these folders: transcript, guests, tags, chapters, pull quote and write-up. Paste the folder ID from its Drive URL.' }, fields: [
      { type: 'row', fields: [
        { name: 'transcripts', label: 'Transcripts folder ID', type: 'text', admin: { description: 'Files named SHOW_E###_Title.transcript.txt' } },
        { name: 'guests', label: 'Guests folder ID', type: 'text', admin: { description: 'Headshots named after the guest, e.g. jane_smith_headshot.jpg' } },
      ] },
    ] },
    { name: 'featured', type: 'checkbox', admin: { description: 'Shows in the podcasts hero carousel.' } },
    live,
    slug(),
    seo,
  ],
}

/** Imported from RSS (guid is the key), then enriched by hand: chapters, guests, tags, transcript. */
export const Episodes: CollectionConfig = {
  slug: 'episodes',
  access: publicRead,
  admin: { useAsTitle: 'title', defaultColumns: ['show', 'number', 'title', 'published'], listSearchableFields: ['title'] },
  defaultSort: '-published',
  hooks: { beforeValidate: [guard] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { type: 'row', fields: [
      { name: 'show', type: 'relationship', relationTo: 'shows', required: true, index: true },
      { name: 'number', type: 'number' },
      { name: 'published', type: 'date', index: true },
    ] },
    { type: 'row', fields: [
      { name: 'audioUrl', type: 'text', required: true },
      { name: 'duration', type: 'number', admin: { description: 'Seconds.' } },
      { name: 'guid', type: 'text', unique: true, admin: { description: 'RSS guid. Do not edit.' } },
    ] },
    { name: 'summary', type: 'textarea' },
    { name: 'speakers', type: 'relationship', relationTo: 'speakers', hasMany: true },
    { name: 'tags', label: 'Topics', type: 'relationship', relationTo: 'tags', hasMany: true },
    { name: 'audience', label: 'Who it’s for', type: 'select', hasMany: true, options: [
      { label: 'Practice owners', value: 'owners' }, { label: 'Directors', value: 'directors' }, { label: 'Providers', value: 'providers' },
      { label: 'Front desk', value: 'front-desk' }, { label: 'Marketers', value: 'marketers' }, { label: 'Patients', value: 'patients' },
    ] },
    { name: 'paths', label: 'Start with a path', type: 'select', hasMany: true, admin: { description: 'Which of the four starter paths on /podcasts it shows under. Set by the transcript audit; edit freely.' }, options: [
      { label: 'New to ownership', value: 'ownership' }, { label: 'Train your front desk', value: 'front-desk' },
      { label: 'Thinking about partnering', value: 'partnering' }, { label: 'Marketing that books', value: 'marketing' },
    ] },
    { type: 'row', fields: [
      { name: 'retaggedAt', label: 'Re-tagged', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' }, description: 'When the transcript audit set topics, audience and paths. Clear it to run it again.' } },
      { name: 'tagsBefore', label: 'Tags before the audit', type: 'json', admin: { readOnly: true, description: 'What the audit replaced, to restore by hand if needed.' } },
    ] },
    { name: 'brands', label: 'Brands mentioned', type: 'relationship', relationTo: 'brands', hasMany: true },
    { name: 'chapters', type: 'array', fields: [{ name: 'at', type: 'text', admin: { description: 'mm:ss' } }, { name: 'title', type: 'text' }] },
    { name: 'pullQuotes', type: 'array', admin: { description: 'Verbatim from the transcript, with timestamp.' }, fields: [
      { name: 'text', type: 'textarea' }, { name: 'at', type: 'text' },
    ] },
    { name: 'transcriptRaw', label: 'Transcript (source)', type: 'textarea', maxLength: 500_000, admin: { rows: 12, description: 'Synced from the show\'s Drive Transcripts folder (SHOW_E###_Title.txt). Chapters, quotes and topics are drafted from this.' } },
    { name: 'transcript', type: 'richText' },
    { name: 'article', label: 'Write-up', type: 'richText', admin: { description: 'The episode written up for the page and for search. Drafted from the transcript; edit freely, it is never overwritten.' } },
    { type: 'row', fields: [
      { name: 'enrichedAt', label: 'Filled from Drive', type: 'date', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' }, description: 'Set once the transcript was found and processed. Clear it to run again (only empty fields are filled).' } },
      { name: 'enrichNote', label: 'Notes from the fill', type: 'textarea', admin: { readOnly: true } },
    ] },
    { name: 'video', label: 'YouTube URL', type: 'text' },
    live,
    slug('title'),
    seo,
  ],
}

export const Speakers: CollectionConfig = {
  slug: 'speakers',
  access: publicRead,
  admin: { useAsTitle: 'name' },
  hooks: { beforeValidate: [guard] },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'text' },
    { name: 'headshot', type: 'upload', relationTo: 'media', admin: { description: 'Original, uncropped, at least 1200px, plain background.' } },
    { name: 'bio', type: 'textarea' },
    { name: 'teamMember', type: 'relationship', relationTo: 'team', admin: { description: 'Link if they are on the Alpha team.' } },
    { name: 'founder', type: 'relationship', relationTo: 'founders', admin: { description: 'Link if they are a partner founder.' } },
    slug(),
  ],
}

export const Tags: CollectionConfig = {
  slug: 'tags',
  access: publicRead,
  admin: { useAsTitle: 'name', description: 'Episode topics. Each one is a filter on /podcasts.' },
  fields: [{ name: 'name', type: 'text', required: true }, slug()],
}
