'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import type { Note, NoteRelation } from '@/generated/prisma/client'
import { createNoteRelation, deleteNoteRelation, getRandomNotePair } from '@/lib/actions'

type RelationWithNotes = NoteRelation & { noteFrom: Note; noteTo: Note }

export default function RelationsClient({
  initialRelations,
  notes,
}: {
  initialRelations: RelationWithNotes[]
  notes: Note[]
}) {
  const [relations, setRelations] = useState(initialRelations)
  const [manualFrom, setManualFrom] = useState('')
  const [manualTo, setManualTo] = useState('')
  const [manualComment, setManualComment] = useState('')
  const [randomNoteA, setRandomNoteA] = useState<{ id: number; title: string } | null>(null)
  const [randomNoteB, setRandomNoteB] = useState<{ id: number; title: string } | null>(null)
  const [randomComment, setRandomComment] = useState('')
  const [picking, setPicking] = useState(false)

  async function handleManualSave() {
    const from = Number(manualFrom)
    const to = Number(manualTo)
    if (!from || !to) { toast.error('Select two notes'); return }
    if (from === to) { toast.error('Select two different notes'); return }
    try {
      const r = await createNoteRelation(from, to, manualComment)
      setRelations((prev) => [r, ...prev])
      setManualComment('')
      toast.success('Relation saved')
    } catch { toast.error('Failed to save relation') }
  }

  async function handleRandomPick() {
    setPicking(true)
    try {
      const pair = await getRandomNotePair()
      if (!pair) { toast.error('Need at least 2 notes'); return }
      setRandomNoteA(pair.noteA)
      setRandomNoteB(pair.noteB)
      setRandomComment('')
    } catch { toast.error('Failed to pick random pair') }
    finally { setPicking(false) }
  }

  async function handleRandomSave() {
    if (!randomNoteA || !randomNoteB) return
    try {
      const r = await createNoteRelation(randomNoteA.id, randomNoteB.id, randomComment)
      setRelations((prev) => [r, ...prev])
      setRandomComment('')
      setRandomNoteA(null)
      setRandomNoteB(null)
      toast.success('Relation saved')
    } catch { toast.error('Failed to save relation') }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this relation?')) return
    try {
      await deleteNoteRelation(id)
      setRelations((prev) => prev.filter((r) => r.id !== id))
      toast.success('Relation deleted')
    } catch { toast.error('Failed to delete relation') }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold">Note Relations</h1>

      {/* Manual */}
      <section className="space-y-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
        <h2 className="text-lg font-semibold">Add Relation Manually</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Note A</label>
            <select
              value={manualFrom}
              onChange={(e) => setManualFrom(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select note...</option>
              {notes.map((n) => (
                <option key={n.id} value={n.id}>{n.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Note B</label>
            <select
              value={manualTo}
              onChange={(e) => setManualTo(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select note...</option>
              {notes.map((n) => (
                <option key={n.id} value={n.id}>{n.title}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Comment</label>
          <textarea
            value={manualComment}
            onChange={(e) => setManualComment(e.target.value)}
            placeholder="Describe the relation between these notes..."
            rows={2}
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          onClick={handleManualSave}
          disabled={!manualFrom || !manualTo || manualFrom === manualTo || !manualComment.trim()}
          className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          Save Relation
        </button>
      </section>

      {/* Random */}
      <section className="space-y-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
        <h2 className="text-lg font-semibold">Random Pair</h2>
        <button
          onClick={handleRandomPick}
          disabled={picking}
          className="rounded-lg bg-emerald-600 text-white px-4 py-2 text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50"
        >
          {picking ? 'Picking...' : 'Pick Random Pair'}
        </button>

        {randomNoteA && randomNoteB && (
          <div className="space-y-3 mt-2">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-sm">
              <span className="font-medium truncate flex-1">{randomNoteA.title}</span>
              <span className="text-zinc-400 shrink-0">↔</span>
              <span className="font-medium truncate flex-1">{randomNoteB.title}</span>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Comment (leave empty if unrelated)
              </label>
              <textarea
                value={randomComment}
                onChange={(e) => setRandomComment(e.target.value)}
                placeholder="Describe the relation..."
                rows={2}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={handleRandomSave}
              disabled={!randomComment.trim()}
              className="rounded-lg bg-emerald-600 text-white px-4 py-2 text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              Save Relation
            </button>
          </div>
        )}
      </section>

      {/* Existing relations */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Saved Relations</h2>
        {relations.length === 0 ? (
          <p className="text-sm text-zinc-500">No relations yet.</p>
        ) : (
          <ul className="space-y-2">
            {relations.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 border-t-4 border-t-amber-200"
              >
                <div className="flex items-center gap-2 text-sm mb-1">
                  <span className="font-medium truncate">{r.noteFrom.title}</span>
                  <span className="text-zinc-400 shrink-0">↔</span>
                  <span className="font-medium truncate">{r.noteTo.title}</span>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{r.comment}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-zinc-400">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
