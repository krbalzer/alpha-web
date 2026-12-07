import type { Payload } from 'payload'

/**
 * Paste damage in the releases carried over from the old site (audit, Dec 6 2026): words run together where line
 * breaks were lost, PR Newswire's "Post this" box, empty zero-width paragraphs, a bracketed dateline and a heading
 * merged into a paragraph. Fixes only these exact strings, in the release text and its dek; the wording of the
 * releases is untouched. Safe to run every build: once a string is gone (fixed, or edited by hand) nothing happens.
 */
const FIX: [string, string][] = [
  ['Alpha AestheticsPartners', 'Alpha Aesthetics Partners'], ['AlphaAesthetics', 'Alpha Aesthetics'], ['AestheticsPartners', 'Aesthetics Partners'],
  // RN Esthetics
  ['ofMassachusetts', 'of Massachusetts'], ['ClinicalDirector', 'Clinical Director'], ['Allergan MedicalAesthetics', 'Allergan Medical Aesthetics'],
  ['InjectionAnatomy', 'Injection Anatomy'], ['excellence.Michelle', 'excellence. Michelle'],
  // Dontage
  ['foundingAesthetic', 'founding Aesthetic'], ['aesthetics.Waseem', 'aesthetics. Waseem'],
  // InBloom, Mint & Needle, Thurston boilerplate
  ['distinguishedMedical', 'distinguished Medical'], ['2023,Alpha', '2023, Alpha'], ['isa private', 'is a private'], ['J.Haynes', 'J. Haynes'],
  ['includingSmile', 'including Smile'], ['SGA DentalPartners', 'SGA Dental Partners'], ['OptionsMedical', 'Options Medical'],
  ['inDelaware', 'in Delaware'], ['Mint &Needle', 'Mint & Needle'], ['andNourishMint', 'and NourishMint'],
  // Esthetics Center, Fair Oaks
  ['July 15,2025', 'July 15, 2025'], ['HazelAvenue', 'Hazel Avenue'], ['care.Through', 'care. Through'], ['defineEsthetics', 'define Esthetics'],
  ['practices.Backed', 'practices. Backed'], ['world,Alpha', 'world, Alpha'], ['ofNorthern', 'of Northern'], ['FairOaks', 'Fair Oaks'],
  ['andFounder', 'and Founder'], ['$4billion', '$4 billion'], ['SurgeryManagement', 'Surgery Management'], ['Partners,ARC', 'Partners, ARC'],
  // Anne Therese, Bonita Springs
  ['August 12,2025', 'August 12, 2025'], ['BonitaSprings', 'Bonita Springs'], ['BayDrive', 'Bay Drive'], ['MedicalDirector', 'Medical Director'],
  ['AestheticMedicine', 'Aesthetic Medicine'], ['presence.Learn', 'presence. Learn'], ['scale.Through', 'scale. Through'], ['itsChairman', 'its Chairman'],
  // Privé
  ['partnership:“Privé', 'partnership: “Privé'], ['decision-making.Marriott', 'decision-making. Marriott'],
  // Laser Center of Marin, Refined, HTB
  ['[SACRAMENTO, November 21, 2023] –', 'SACRAMENTO, November 21, 2023 –'], ['July 25, 2023 \u00a0--', 'July 25, 2023 --'],
  ['help us elevate all of our Alpha partners.', 'help us elevate all of our Alpha partners."'],
]
/** Paragraphs that are only paste debris (PR Newswire's share box on the HTB release). */
const DROP = ['Alpha Aesthetics Partners announces new partnership with Holden Timeless Beauty', 'Post this']
/** A heading that got glued to the end of a paragraph: [paragraph ends with, heading text] */
const SPLIT: [string, string][] = [['transaction.About Privé Med Spa', 'About Privé Med Spa']]

type N = { type?: string; text?: string; children?: N[]; [k: string]: unknown }
const textOf = (n: N): string => (n.text ?? '') + (n.children || []).map(textOf).join('')
const fixText = (s: string) => FIX.reduce((t, [a, b]) => (a.startsWith('help us') ? (t.endsWith(a) ? t.slice(0, -a.length) + b : t) : t.split(a).join(b)), s)
const heading = (text: string): N => ({ type: 'heading', tag: 'h3', version: 1, direction: 'ltr', format: '', indent: 0, children: [{ type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' }] })

function clean(root: N): { root: N; changed: boolean } {
  let changed = false
  const walk = (n: N) => {
    if (typeof n.text === 'string') { const t = fixText(n.text); if (t !== n.text) { n.text = t; changed = true } }
    if (!n.children) return
    const out: N[] = []
    for (const c of n.children) {
      walk(c)
      if (c.type === 'paragraph') {
        const t = textOf(c).replace(/[​-‍ \s]/g, '')
        if (!t || DROP.includes(textOf(c).trim())) { changed = true; continue }
        const split = SPLIT.find(([end]) => textOf(c).trimEnd().endsWith(end))
        if (split) {
          const last = [...(c.children || [])].reverse().find((k) => typeof k.text === 'string')
          if (last && last.text!.trimEnd().endsWith(split[1])) { last.text = last.text!.trimEnd().slice(0, -split[1].length); out.push(c, heading(split[1])); changed = true; continue }
        }
      }
      out.push(c)
    }
    n.children = out
  }
  walk(root)
  return { root, changed }
}

export async function cleanReleases(p: Payload) {
  const r = await p.find({ collection: 'articles', limit: 500, depth: 0, pagination: false, overrideAccess: true, select: { body: true, dek: true } as never })
  let n = 0
  for (const a of r.docs as { id: number; body?: { root?: N } | null; dek?: string | null }[]) {
    const data: Record<string, unknown> = {}
    if (a.body?.root) { const c = clean(structuredClone(a.body.root)); if (c.changed) data.body = { ...a.body, root: c.root } }
    if (a.dek) { const d = fixText(a.dek).replace(/^\[([^\]]+)\]\s*/, '$1 '); if (d !== a.dek) data.dek = d }
    if (Object.keys(data).length) { await p.update({ collection: 'articles', id: a.id, overrideAccess: true, data: data as never }); n++ }
  }
  if (n) console.log(`news: paste damage cleaned in ${n} releases`)
}
