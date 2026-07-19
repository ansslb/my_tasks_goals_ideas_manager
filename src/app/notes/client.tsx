'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import ReactMarkdown from 'react-markdown'
import rehypeSanitize from 'rehype-sanitize'
import type { Note, NoteCategory } from '@/generated/prisma/client'
import {
  createNote, updateNote, deleteNote, getAllNoteCategories, createNoteCategory,
} from '@/lib/actions'

export default function NotesClient({ initialNotes }: { initialNotes: (Note & { categories: NoteCategory[] })[] }) {
  const router = useRouter()
  const [notes, setNotes] = useState(initialNotes)
  const [allCats, setAllCats] = useState<NoteCategory[]>([])
  const [filteredCatId, setFilteredCatId] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [previewId, setPreviewId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    getAllNoteCategories().then(setAllCats)
  }, [])

  const filtered = notes.filter((n) => {
    const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
      (n.content?.toLowerCase().includes(search.toLowerCase()))
    const matchesCat = filteredCatId === null || n.categories.some(c => c.id === filteredCatId)
    return matchesSearch && matchesCat
  })

  async function handleCreate(form: FormData) {
    setSubmitting(true)
    try {
      const note = await createNote(form)
      setNotes((prev) => [note, ...prev])
      toast.success('Note created')
      setShowForm(false)
    } catch {
      toast.error('Failed to create note')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUpdate(id: number, form: FormData) {
    setSubmitting(true)
    try {
      await updateNote(id, form)
      toast.success('Note updated')
      setEditingId(null)
      setPreviewId(null)
      router.refresh()
    } catch {
      toast.error('Failed to update note')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this note?')) return
    try {
      await deleteNote(id)
      toast.success('Note deleted')
      setNotes((prev) => prev.filter((n) => n.id !== id))
    } catch {
      toast.error('Failed to delete note')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notes</h1>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null) }}
          className="rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors"
        >
          {showForm ? '- Cancel' : '+ New Note'}
        </button>
      </div>

      <details className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <summary className="cursor-pointer px-4 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100">
          Manage Categories ({allCats.length})
        </summary>
        <div className="px-4 pb-4 space-y-3">
          <div className="flex gap-2">
            <input
              id="manage-note-cat"
              placeholder="New category name..."
              className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={async () => {
                const input = document.getElementById('manage-note-cat') as HTMLInputElement
                const name = input?.value.trim()
                if (!name) return
                try {
                  const cat = await createNoteCategory(name)
                  setAllCats(prev => prev.some(c => c.id === cat.id) ? prev : [...prev, cat])
                  input.value = ''
                  toast.success(`Category "${cat.name}" created`)
                } catch { toast.error('Failed to create category') }
              }}
              className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              + Add
            </button>
          </div>
          {allCats.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {allCats.map((cat) => (
                <span key={cat.id} className="inline-flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded">
                  {cat.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </details>

      {showForm && (
        <form
          action={handleCreate}
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3"
        >
          <input
            name="title"
            placeholder="Note title"
            required
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            name="content"
            placeholder="Write in Markdown..."
            rows={8}
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            name="tags"
            placeholder="Tags (comma separated)"
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="space-y-1">
            <select
              name="categoryId"
              multiple
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm min-h-[60px]"
            >
              {allCats.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                id="new-note-cat"
                placeholder="New category..."
                className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  const input = document.getElementById('new-note-cat') as HTMLInputElement
                  const name = input?.value.trim()
                  if (!name) return
                  try {
                    const cat = await createNoteCategory(name)
                    setAllCats(prev => prev.some(c => c.id === cat.id) ? prev : [...prev, cat])
                    input.value = ''
                  } catch { toast.error('Failed to create category') }
                }}
                className="rounded-lg bg-zinc-800 dark:bg-zinc-200 text-white dark:text-zinc-900 px-3 py-1.5 text-xs hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors whitespace-nowrap"
              >
                + Add
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </form>
      )}

      {filtered.length > 0 && (
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[200px] rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filteredCatId ?? ''}
            onChange={(e) => setFilteredCatId(e.target.value ? Number(e.target.value) : null)}
            className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
          >
            <option value="">All categories</option>
            {allCats.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-sm text-zinc-500">
          {search ? 'No notes match your search.' : 'No notes yet. Create one!'}
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((note) => (
            <li
              key={note.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3"
            >
              {editingId === note.id ? (
                <form
                  action={(form) => handleUpdate(note.id, form)}
                  className="space-y-3"
                >
                  <input
                    name="title"
                    defaultValue={note.title}
                    required
                    className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                  />
                  <textarea
                    name="content"
                    defaultValue={note.content || ''}
                    rows={8}
                    className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm font-mono"
                  />
                  <input
                    name="tags"
                    defaultValue={note.tags || ''}
                    placeholder="Tags (comma separated)"
                    className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                  />
                  <div className="space-y-1">
                    <select
                      name="categoryId"
                      multiple
                      defaultValue={note.categories?.map(c => String(c.id)) || []}
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm min-h-[60px]"
                    >
                      {allCats.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <input
                        id={`new-note-cat-edit-${note.id}`}
                        placeholder="New category..."
                        className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const input = document.getElementById(`new-note-cat-edit-${note.id}`) as HTMLInputElement
                          const name = input?.value.trim()
                          if (!name) return
                          try {
                            const cat = await createNoteCategory(name)
                            setAllCats(prev => prev.some(c => c.id === cat.id) ? prev : [...prev, cat])
                            input.value = ''
                          } catch { toast.error('Failed to create category') }
                        }}
                        className="rounded-lg bg-zinc-800 dark:bg-zinc-200 text-white dark:text-zinc-900 px-3 py-1.5 text-xs hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors whitespace-nowrap"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-lg bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      {submitting ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEditingId(null); setPreviewId(null) }}
                      className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{note.title}</p>
                      {note.tags && (
                        <p className="text-xs text-zinc-400 mt-0.5">{note.tags}</p>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => router.push(`/notes/${note.id}`)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Open
                      </button>
                      <button
                        onClick={() => setPreviewId(previewId === note.id ? null : note.id)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        {previewId === note.id ? 'Hide preview' : 'Preview'}
                      </button>
                      <button
                        onClick={() => setEditingId(note.id)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(note.id)}
                        className="text-xs text-red-500 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  {note.categories?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {note.categories.map((cat) => (
                        <span key={cat.id} className="inline-block text-xs text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                          {cat.name}
                        </span>
                      ))}
                    </div>
                  )}
                  {previewId === note.id && note.content && (
                    <div className="mt-3 prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown rehypePlugins={[rehypeSanitize]}>
                        {note.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
