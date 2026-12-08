import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { openInvite } from '@/lib/invites'
import HelloForm from './HelloForm'
import './hello.css'

/** A new team member's personal link: fill in your own profile. Never cached, never indexed. */
export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Your Alpha profile', robots: { index: false, follow: false } }

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const d = await openInvite(token)
  if (!d) notFound()
  return <HelloForm token={token} d={d} />
}
