'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import type { TaskKeyword } from '@/generated/prisma/client'
import { createTaskKeyword, deleteTaskKeyword } from '@/lib/actions'

export default function KeywordsClient({
  initialKeywords,
}: {
  initialKeywords: TaskKeyword[]
}) {
  const [keywords, setKeywords] = useState(initialKeywords)
  const [keyword, setKeyword] = useState('')
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleAdd() {
    if (!keyword.trim() || !text.trim()) {
      toast.error('Both keyword and text are required')
      return
    }
    setSubmitting(true)
    try {
      const tk = await createTaskKeyword(keyword, text)
      setKeywords((prev) => [...prev, tk])
      setKeyword('')
      setText('')
      toast.success('Keyword added')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to add keyword')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this keyword?')) return
    try {
      await deleteTaskKeyword(id)
      setKeywords((prev) => prev.filter((k) => k.id !== id))
      toast.success('Keyword deleted')
    } catch {
      toast.error('Failed to delete keyword')
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Tasks – Keywords</h1>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3">
        <h2 className="text-sm font-medium text-zinc-500">Add a keyword</h2>
        <div className="flex flex-wrap gap-3">
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Keyword"
            className="flex-1 min-w-[150px] rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Text to append"
            className="flex-1 min-w-[200px] rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleAdd}
            disabled={submitting}
            className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {submitting ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>

      {keywords.length === 0 ? (
        <p className="text-sm text-zinc-500">No keywords defined yet.</p>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-100 dark:bg-zinc-800 text-left">
                <th className="px-4 py-2 font-medium text-zinc-500">Keyword</th>
                <th className="px-4 py-2 font-medium text-zinc-500">Text to append</th>
                <th className="px-4 py-2 font-medium text-zinc-500 w-16">Action</th>
              </tr>
            </thead>
            <tbody>
              {keywords.map((k) => (
                <tr key={k.id} className="border-t border-zinc-200 dark:border-zinc-800">
                  <td className="px-4 py-2 font-mono text-sm">{k.keyword}</td>
                  <td className="px-4 py-2 text-sm">{k.text}</td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => handleDelete(k.id)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
