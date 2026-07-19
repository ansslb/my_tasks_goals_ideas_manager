'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import ReactMarkdown from 'react-markdown'
import rehypeSanitize from 'rehype-sanitize'
import type { Note, NoteAnswer, Question, NoteCategory } from '@/generated/prisma/client'
import { getRandomQuestion, saveAnswer } from '@/lib/actions'

interface NoteWithAnswers extends Note {
  answers: (NoteAnswer & { question: Question })[]
  categories: NoteCategory[]
}

export default function NoteDetailClient({ note }: { note: NoteWithAnswers }) {
  const router = useRouter()
  const [answers, setAnswers] = useState(note.answers)
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [answerText, setAnswerText] = useState('')
  const [loading, setLoading] = useState(false)

  const urls = useMemo(() => {
    if (!note.content) return []
    const urlRegex = /https?:\/\/[^\s)"]+/g
    return [...new Set(note.content.match(urlRegex) || [])]
  }, [note.content])

  async function handlePickQuestion() {
    setLoading(true)
    try {
      const q = await getRandomQuestion()
      if (!q) {
        toast.error('No questions available. Add some in the Questions section.')
        return
      }
      setCurrentQuestion(q)
      setAnswerText('')
    } catch {
      toast.error('Failed to pick a question')
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveAnswer() {
    if (!currentQuestion || !answerText.trim()) return
    try {
      const a = await saveAnswer(note.id, currentQuestion.id, answerText)
      setAnswers((prev) => [a, ...prev])
      setCurrentQuestion(null)
      setAnswerText('')
      toast.success('Answer saved')
    } catch {
      toast.error('Failed to save answer')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button
        onClick={() => router.back()}
        className="text-sm text-blue-600 hover:underline"
      >
        &larr; Back to notes
      </button>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3">
        <h1 className="text-xl font-bold mb-1">{note.title}</h1>
        {note.tags && (
          <p className="text-xs text-zinc-400 mb-1">{note.tags}</p>
        )}
        {note.categories?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {note.categories.map((cat) => (
              <span key={cat.id} className="inline-block text-xs text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                {cat.name}
              </span>
            ))}
          </div>
        )}
        {note.content && (
          <div className="mt-3 prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown rehypePlugins={[rehypeSanitize]}>
              {note.content}
            </ReactMarkdown>
          </div>
        )}
        {urls.length > 0 && (
          <div className="mt-3 space-y-2">
            {urls.map((url) => (
              <div
                key={url}
                className="flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
              >
                <span className="flex-1 truncate text-blue-600 dark:text-blue-400">{url}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(url)
                    toast.success('URL copied')
                  }}
                  className="shrink-0 rounded-md border border-zinc-300 dark:border-zinc-600 px-2 py-1 text-xs font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 space-y-3">
        <h2 className="text-sm font-semibold">Q&A</h2>

        <button
          onClick={handlePickQuestion}
          disabled={loading}
          className="rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors disabled:opacity-50"
        >
          {loading ? 'Picking...' : '🎲 Random Question'}
        </button>

        {currentQuestion && (
          <div className="space-y-2 border border-zinc-200 dark:border-zinc-700 rounded-lg p-3">
            <p className="text-sm font-medium">{currentQuestion.text}</p>
            <textarea
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              rows={3}
              placeholder="Your answer..."
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSaveAnswer}
                disabled={!answerText.trim()}
                className="rounded-lg bg-blue-600 text-white px-3 py-1.5 text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                Save Answer
              </button>
              <button
                onClick={() => setCurrentQuestion(null)}
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {answers.length === 0 ? (
          <p className="text-sm text-zinc-500">No answers yet.</p>
        ) : (
          <ul className="space-y-3">
            {answers.map((a) => (
              <li
                key={a.id}
                className="border border-zinc-200 dark:border-zinc-700 rounded-lg p-3"
              >
                <p className="text-xs text-zinc-400 mb-1">
                  {new Date(a.createdAt).toLocaleString()}
                </p>
                <p className="text-sm font-medium mb-1">{a.question.text}</p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{a.answer}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
