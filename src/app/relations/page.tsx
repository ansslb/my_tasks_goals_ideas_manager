import { getNoteRelations, getNotes } from '@/lib/actions'
import RelationsClient from './client'

export const dynamic = 'force-dynamic'

export default async function RelationsPage() {
  const [relations, notes] = await Promise.all([
    getNoteRelations(),
    getNotes(),
  ])
  return <RelationsClient initialRelations={relations} notes={notes} />
}
