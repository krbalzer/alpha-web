/**
 * The Let's talk qualifier (Talk, Home, every department page). Agreed with Tyler, Dec 2 2026.
 * Five questions, then contact. `text` marks a typed answer instead of options. Answer keys land in the lead's
 * `answers` and in the #alpha-site Slack card (revenue stays out of Slack, see src/lib/slack.ts).
 */
export type QualifierQ = { title: string; hint: string; key: string; opts?: string[]; text?: boolean; label?: string; ph?: string }

export const QUALIFIER: QualifierQ[] = [
  { title: 'What is your practice?', hint: 'Pick the closest fit.', key: 'practice', opts: ['Med spa', 'Plastic surgery', 'Dermatology', 'Other'] },
  { title: 'Where is your practice located?', hint: 'If you have more than one location, your main one.', key: 'location', text: true, label: 'City and state', ph: 'Sacramento, CA' },
  { title: 'How long have you been open?', hint: 'From your first patient at your first location.', key: 'open', opts: ['Under 2 years', '2 to 5 years', '5+ years'] },
  { title: 'What is your role?', hint: 'So we know who we’re talking with.', key: 'role', opts: ['Owner / founder', 'Manager / director', 'Provider'] },
  { title: 'Roughly, what is your annual revenue?', hint: 'A range is fine. This stays between us.', key: 'revenue', opts: ['Under $1M', '$1M to $3M', '$3M+'] },
]
