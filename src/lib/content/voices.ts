/**
 * About: "In their words" (Dec 2026). Founders on why they partnered, verbatim from their interviews (source kept on
 * each line). reason ties a voice to the "Who are you?" tabs: security, growth, freedom, or brand (keeping their own).
 * Order is the order they show. A new founder shows here once a line is added below.
 */
export type Voice = { founder: string; reason: 'security' | 'growth' | 'freedom' | 'brand'; text: string; source: string }

export const REASONS: { key: Voice['reason']; label: string }[] = [
  { key: 'security', label: 'Security' }, { key: 'growth', label: 'Growth' }, { key: 'freedom', label: 'Freedom' }, { key: 'brand', label: 'Your brand' },
]

export const VOICES: Voice[] = [
  {
    founder: "sarah-safa",
    reason: "security",
    text: "Since partnering with Alpha, I sleep at night.",
    source: "Sarah Safa, founder interview (ra3) 00:05:15"
  },
  {
    founder: "edwin-f-williams",
    reason: "security",
    text: "When they first came here to talk to me, they did a lot more listening than they did talking",
    source: "Dr. Edwin Williams, founder interview (MixPre-696) 00:19:30"
  },
  {
    founder: "amanda-holden-md",
    reason: "security",
    text: "When you have partners that you can lean on when you have ups and downs, it makes it not feel so bad.",
    source: "Dr. Amanda Holden, Great Friends E065 00:26:46"
  },
  {
    founder: "anne-therese-stubbs",
    reason: "growth",
    text: "This is not Dr. Anne's retirement plan. This is Dr. Anne's growth plan.",
    source: "Dr. Anne Therese Stubbs, founder interview (atam1) 00:21:31"
  },
  {
    founder: "michelle-paty",
    reason: "growth",
    text: "I got to my limit as a solo entrepreneur in my ability to actually meet that demand and to scale in a sustainable way.",
    source: "Michelle Paty, founder interview (preva) 00:17:09"
  },
  {
    founder: "michelle-doran",
    reason: "freedom",
    text: "I love having the colleagues and the Alpha network, working with the marketing team, the financial piece, taking that off my plate, HR, etcetera, and letting me focus on what I love, which is clinical.",
    source: "Michelle Doran, founder interview (rne2) 00:00:55"
  },
  {
    founder: "becky-mcdonald",
    reason: "freedom",
    text: "For me personally, what it means for me operationally is to have a support system for my role, which I have not had in fourteen years.",
    source: "Becky McDonald, founder interview (preva-becky) 00:21:58"
  },
  {
    founder: "brandi-gregge",
    reason: "brand",
    text: "For example, Mint and Needle is partnered with Alpha, but Mint and Needle is Mint and Needle.",
    source: "Brandi Gregge, founder interview (mn1) 00:29:46"
  },
  {
    founder: "waseem-garbia",
    reason: "brand",
    text: "Alpha lets me be my own individual. They let me be me, and they actually encourage that.",
    source: "Waseem Garbia, founder interview (dontage) 00:26:04"
  },
  {
    founder: "alexa-nicholls-costa",
    reason: "brand",
    text: "And in Alpha, that was the first thing I really noticed was they weren't interested in coming in and changing who we were.",
    source: "Alexa Nicholls Costa, founder interview (lexrx1) 00:26:52"
  }
]
