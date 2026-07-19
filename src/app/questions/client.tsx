'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import type { Question } from '@/generated/prisma/client'
import { createQuestion, deleteQuestion } from '@/lib/actions'

export default function QuestionsClient({ initialQuestions }: { initialQuestions: Question[] }) {
  const [questions, setQuestions] = useState(initialQuestions)
  const [newText, setNewText] = useState('')

  async function handleAdd() {
    const text = newText.trim()
    if (!text) return
    try {
      const q = await createQuestion(text)
      setQuestions((prev) => [...prev, q])
      setNewText('')
      toast.success('Question added')
    } catch {
      toast.error('Failed to add question')
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this question?')) return
    try {
      await deleteQuestion(id)
      setQuestions((prev) => prev.filter((q) => q.id !== id))
      toast.success('Question deleted')
    } catch {
      toast.error('Failed to delete question')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Questions</h1>

      <div className="flex gap-2">
        <input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="New question..."
          className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAdd() } }}
        />
        <button
          onClick={handleAdd}
          disabled={!newText.trim()}
          className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          Add
        </button>
      </div>

      {questions.length === 0 ? (
        <p className="text-sm text-zinc-500">No questions yet. Add one above.</p>
      ) : (
        <ul className="space-y-2">
          {questions.map((q) => (
            <li
              key={q.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 flex items-center justify-between"
            >
              <p className="text-sm">{q.text}</p>
              <button
                onClick={() => handleDelete(q.id)}
                className="text-xs text-red-500 hover:underline shrink-0 ml-4"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
