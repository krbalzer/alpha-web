/**
 * "Where {first} fits" on every SSO profile (section 05): the path a partner's first 90 days takes through Alpha.
 * A step holds one lane, or several running at once; rails run under every step (always-on teams).
 * Lanes point at department slugs; the profile's own department is lit. DRAFT: steps, groupings and lines are for
 * each department lead to correct.
 */
export type FitLane = { d?: string; end?: boolean; role: string; who?: string; act: string; from?: string }
export type FitStep = { k: string; label?: string; lanes: FitLane[] }

export const FIT: { h: string; steps: FitStep[]; rails: FitLane[]; leads: Record<string, string>; skip: string[]; exec: string[]; floors: [string, string][] } = {
  h: 'Every partner’s first 90 days, start to finish.',
  steps: [
    { k: '01', lanes: [{ end: true, role: 'The partner', who: 'The practice', act: 'Signs with Alpha.' }] },
    { k: '02', lanes: [{ d: 'new-partnerships', role: 'New Partnerships', act: 'Closes the deal and hands it off.' }] },
    { k: '03', lanes: [{ d: 'integrations', role: 'Integration kickoff', act: 'Builds the 90-day plan and runs it.' }] },
    { k: '04', label: '3 at once', lanes: [
      { d: 'marketing', role: 'Marketing', act: 'Brand, site and launch campaign.' },
      { d: 'finance', role: 'Finance', act: 'Vendors, payroll and books move over.' },
      { d: 'hr', role: 'People', act: 'Every employee onto Alpha HR.' },
    ] },
    { k: '05', lanes: [{ d: 'operations', role: 'Operations', act: 'Takes the practice from launch to every month after.' }] },
    { k: '06', lanes: [{ end: true, role: 'Back to the partner', who: 'Day 90', act: 'A practice running on Alpha.' }] },
  ],
  rails: [
    // a rail starts under its first step (from) and runs to the end
    { d: 'it', from: '03', role: 'IT', act: 'Every login, device and system, from kickoff on.' },
    { d: 'leadership', from: '02', role: 'Leadership', act: 'Sets the direction every step runs on, from the first conversation.' },
  ],
  // the face each lane leads with (team slugs); a department without one falls back to its first member
  leads: { 'new-partnerships': 'andrew-goldfein', integrations: 'kristina-williams', marketing: 'andrea-beck-2', finance: 'henry-neely', hr: 'karen-durham', operations: 'jeff-peel', it: 'alexandra-fitzpatrick', leadership: 'john-wheeler' },
  skip: ['sticky'],
  // the C-suite sits together on Leadership (stage rail and building floor), not on their department floors
  exec: ['john-wheeler', 'jeff-peel', 'henry-neely', 'karen-durham'],
  // the building, roof down: the practices on top, the exec team as the foundation
  floors: [['operations', 'Operations'], ['integrations', 'Integrations'], ['marketing', 'Marketing'], ['new-partnerships', 'New Partnerships'], ['finance', 'Finance'], ['hr', 'People'], ['it', 'IT'], ['leadership', 'Leadership']],
}
