import { after } from 'next/server'
import { leadNote, mailReady, sendMail } from './mail'
import { leadCard, slack } from './slack'

/** Who every new practice lead goes to: @mentioned on the #alpha-site card and emailed. */
const OWNER = { slackId: 'U06C6A89YCW', email: 'tyler@partnerwithalpha.com' } // Tyler Stewart, New Partnerships

/** "Something else" messages @mention Integrations. They're in #alpha-site-inquiries (private). */
const OTHER = ['U0B7CR21B50', 'U0C9RQ3K08H'] // Katie Gaffney, Liz Santrizos (her Alpha account, not the CAMI one)

/**
 * A new lead from the site. Practices → #alpha-site, @mention Tyler and email him once Microsoft 365 is connected.
 * "Something else" → #alpha-site-inquiries, @mention Katie and Liz, no email. If that post fails it lands in #alpha-site, so nothing is lost.
 * The mention lives here, not in leadCard, so redrawing the card after Intro call / Pass / Undo leaves it off.
 */
export async function newLead(origin: string, lead: Parameters<typeof leadCard>[1]) {
  const other = lead.kind === 'other', card = leadCard(origin, lead)
  const tag = (other ? OTHER : [OWNER.slackId]).map((id) => `<@${id}>`).join(' ')
  const [header, ...rest] = card.blocks
  const mention = { type: 'section', text: { type: 'mrkdwn', text: `${tag} new ${other ? 'message' : 'lead'} from the website` } }
  const text = `${tag} ${card.text}`, blocks = [header, mention, ...rest]
  if (!other || !(await slack('inquiries', text, blocks))) await slack('site', text, blocks)
  if (other || !mailReady()) return
  // after the response, so a slow mail server never holds up the form
  after(async () => {
    try {
      const m = leadNote(lead, origin)
      await sendMail(OWNER.email, m.subject, m.html, lead.email)
    } catch (e) {
      await slack('alerts', `:rotating_light: *Lead email to Tyler failed* (lead ${lead.id}, it did post in #alpha-site): ${(e as Error).message}`)
    }
  })
}
