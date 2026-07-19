import { getNotes } from '@/lib/actions'
import NotesClient from './client'

export const dynamic = 'force-dynamic'

export default async function NotesPage() {
  const notes = await getNotes()
  return <NotesClient initialNotes={notes} />
}
