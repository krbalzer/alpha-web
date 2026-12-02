import type { Metadata } from 'next'
import { getResources } from '@/lib/pages'
import ResourcesView from './ResourcesView'

export const revalidate = 300
export const metadata: Metadata = { title: 'Resources' }

export default async function Page() {
  return <ResourcesView items={await getResources()} />
}
