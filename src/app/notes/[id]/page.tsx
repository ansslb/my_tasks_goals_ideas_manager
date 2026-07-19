import { getNote } from '@/lib/actions'
import NoteDetailClient from './client'
import { notFound } from 'next/navigation'

export default async function NoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const note = await getNote(Number(id))
  if (!note) notFound()
  return <NoteDetailClient note={note} />
}
