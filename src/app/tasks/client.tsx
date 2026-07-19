'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { Task, Goal } from '@/generated/prisma/client'
import {
  createTask, updateTaskStatus, updateTask, updateTaskDueDate, deleteTask, batchUpdateTaskDueDate,
} from '@/lib/actions'

const priorities = ['critical', 'high', 'medium', 'low'] as const
const statuses = ['inbox', 'todo', 'in_progress', 'done'] as const

const priorityColors: Record<string, string> = {
  critical: 'bg-red-500',
  high: 'bg-orange-500',
  medium: 'bg-blue-500',
  low: 'bg-zinc-400',
}

export default function TasksClient({
  initialTasks,
  goals,
}: {
  initialTasks: (Task & { goal: Goal | null })[]
  goals: (Goal & { tasks: Task[] })[]
}) {
  const router = useRouter()
  const [tasks, setTasks] = useState(initialTasks)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingDateId, setEditingDateId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [monthsBack, setMonthsBack] = useState(0)
  const [showUndated, setShowUndated] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [postponeDate, setPostponeDate] = useState('')

  const sortedGoals = [...goals].sort((a, b) => a.title.localeCompare(b.title))
  const today = new Date().toISOString().split('T')[0]

  const cutoffDate = (() => {
    if (monthsBack === 0) return today
    const d = new Date()
    d.setMonth(d.getMonth() - monthsBack)
    return d.toISOString().split('T')[0]
  })()

  const filtered = tasks.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase())
  )

  const visible = filtered.filter((t) => {
    if (t.dueDate) return t.dueDate >= cutoffDate
    return showUndated
  })

  const dated = visible.filter((t) => t.dueDate)
  const undated = visible.filter((t) => !t.dueDate)

  async function handleCreate(form: FormData) {
    setSubmitting(true)
    try {
      const task = await createTask(form)
      setTasks((prev) => [task, ...prev])
      toast.success('Task created')
      setShowForm(false)
    } catch {
      toast.error('Failed to create task')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleStatusChange(id: number, status: string) {
    try {
      await updateTaskStatus(id, status)
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      )
    } catch {
      toast.error('Failed to update status')
    }
  }

  async function handleUpdate(id: number, form: FormData) {
    setSubmitting(true)
    try {
      await updateTask(id, form)
      toast.success('Task updated')
      setEditingId(null)
      router.refresh()
    } catch {
      toast.error('Failed to update task')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDateChange(id: number, date: string) {
    try {
      await updateTaskDueDate(id, date || null)
      setEditingDateId(null)
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, dueDate: date || null } : t))
      )
      router.refresh()
    } catch {
      toast.error('Failed to update date')
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this task?')) return
    try {
      await deleteTask(id)
      toast.success('Task deleted')
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch {
      toast.error('Failed to delete task')
    }
  }

  function toggleSelect(id: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleSelectAll() {
    const visibleIds = visible.map((t) => t.id)
    if (visibleIds.every((id) => selectedIds.has(id))) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(visibleIds))
    }
  }

  async function handleBatchPostpone() {
    if (!postponeDate || selectedIds.size === 0) return
    try {
      await batchUpdateTaskDueDate(Array.from(selectedIds), postponeDate)
      toast.success(`${selectedIds.size} tasks postponed to ${postponeDate}`)
      setSelectedIds(new Set())
      setPostponeDate('')
      router.refresh()
    } catch {
      toast.error('Failed to postpone tasks')
    }
  }

  function renderTask(task: Task & { goal: Goal | null }, bgClass?: string) {
    return (
      <li
        key={task.id}
        className={`rounded-xl border border-zinc-200 dark:border-zinc-800 px-4 py-3 ${bgClass || 'bg-white dark:bg-zinc-900'}`}
      >
        {editingId === task.id ? (
          <form
            action={(form) => handleUpdate(task.id, form)}
            className="space-y-3"
          >
            <input
              name="title"
              defaultValue={task.title}
              required
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              name="description"
              defaultValue={task.description || ''}
              placeholder="Description"
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            />
            <div className="flex flex-wrap gap-3">
              <select
                name="priority"
                defaultValue={task.priority}
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <select
                name="status"
                defaultValue={task.status}
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </select>
              <input
                name="dueDate"
                type="date"
                defaultValue={task.dueDate || ''}
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
              <select
                name="goalId"
                defaultValue={task.goalId?.toString() || ''}
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              >
                <option value="">No goal</option>
                {sortedGoals.map((g) => (
                  <option key={g.id} value={g.id}>{g.title}</option>
                ))}
              </select>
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
                onClick={() => setEditingId(null)}
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className={`flex items-center gap-3 ${selectedIds.has(task.id) ? 'ring-2 ring-blue-500 rounded-lg -mx-2 px-2 py-1' : ''}`}>
            <input
              type="checkbox"
              checked={selectedIds.has(task.id)}
              onChange={() => toggleSelect(task.id)}
              className="accent-blue-600 cursor-pointer"
            />
            <span className={`w-2 h-2 rounded-full ${priorityColors[task.priority] || 'bg-zinc-400'}`} />
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-zinc-400' : ''}`}>
                {task.title}
              </p>
              {task.description && (
                <p className="text-xs text-zinc-500 truncate">{task.description}</p>
              )}
              <div className="flex gap-2 mt-1 flex-wrap">
                {editingDateId === task.id ? (
                  <input
                    type="date"
                    defaultValue={task.dueDate || ''}
                    autoFocus
                    className="text-xs rounded border border-zinc-300 dark:border-zinc-700 bg-transparent px-1 py-0.5 w-32"
                    onBlur={(e) => handleDateChange(task.id, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleDateChange(task.id, (e.target as HTMLInputElement).value)
                      if (e.key === 'Escape') setEditingDateId(null)
                    }}
                  />
                ) : (
                  <button
                    onClick={() => setEditingDateId(task.id)}
                    className={`text-xs text-left ${task.dueDate ? (task.dueDate < new Date().toISOString().split('T')[0] && task.status !== 'done' ? 'text-red-500 font-medium' : 'text-zinc-400') : 'text-zinc-500 italic'}`}
                  >
                    {task.dueDate || 'Set date'}
                  </button>
                )}
                <span className="text-xs text-zinc-400 capitalize">{task.status.replace(/_/g, ' ')}</span>
                {task.goal && (
                  <span className="text-xs text-blue-500 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded">
                    {task.goal.title}
                  </span>
                )}
              </div>
            </div>
            <select
              value={task.status}
              onChange={(e) => handleStatusChange(task.id, e.target.value)}
              className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1 text-xs"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
            <button
              onClick={() => setEditingId(task.id)}
              className="text-xs text-blue-600 hover:underline"
            >
              Edit
            </button>
            <button
              onClick={() => handleDelete(task.id)}
              className="text-xs text-red-500 hover:underline"
            >
              Delete
            </button>
          </div>
        )}
      </li>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">Tasks</h1>
          {filtered.length > 0 && (
            <label className="flex items-center gap-1.5 text-xs text-zinc-500 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filtered.length > 0 && visible.every((t) => selectedIds.has(t.id))}
                onChange={toggleSelectAll}
                className="accent-blue-600"
              />
              Select all
            </label>
          )}
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null) }}
          disabled={showForm}
          className="rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors disabled:opacity-50"
        >
          + New Task
        </button>
      </div>

      {showForm && (
        <form
          action={handleCreate}
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3"
        >
          <input
            name="title"
            placeholder="Task title"
            required
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            name="description"
            placeholder="Description (optional)"
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex flex-wrap gap-3">
            <select
              name="priority"
              defaultValue="medium"
              className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            >
              {priorities.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              name="status"
              defaultValue="inbox"
              className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
            <input
              name="dueDate"
              type="date"
              className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            />
            <select
              name="goalId"
              defaultValue=""
              className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            >
              <option value="">No goal</option>
              {sortedGoals.map((g) => (
                <option key={g.id} value={g.id}>{g.title}</option>
              ))}
            </select>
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
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      )}

      {selectedIds.size > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 px-4 py-2.5">
          <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
            {selectedIds.size} selected
          </span>
          <input
            type="date"
            value={postponeDate}
            onChange={(e) => setPostponeDate(e.target.value)}
            className="rounded-lg border border-blue-300 dark:border-blue-700 bg-transparent px-2 py-1 text-xs"
          />
          <button
            onClick={handleBatchPostpone}
            disabled={!postponeDate}
            className="rounded-lg bg-blue-600 text-white px-3 py-1.5 text-xs font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            Postpone to this date
          </button>
          <button
            onClick={() => { setSelectedIds(new Set()); setPostponeDate('') }}
            className="text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 ml-auto"
          >
            Cancel
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-sm text-zinc-500">
          {search ? 'No tasks match your search.' : 'No tasks yet. Create one!'}
        </p>
      ) : (
        <div className="space-y-2">
          {(dated.length > 0 || monthsBack === 0) && (
            <div>
              <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">With date</p>
              {monthsBack === 0 && !dated.some((t) => t.dueDate === today) && (
                <li className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-4 py-3 bg-white dark:bg-zinc-900 list-none">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" disabled className="accent-blue-600 opacity-40 cursor-not-allowed" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-zinc-500">
                        for today, nothing todo
                      </p>
                    </div>
                  </div>
                </li>
              )}
              {Array.from(
                  new Map(dated.map((t) => [t.dueDate, t.dueDate])).keys()
                ).map((date, i) => {
                  const bg = i % 2 === 0 ? 'bg-white dark:bg-zinc-900' : 'bg-zinc-100 dark:bg-zinc-800'
                  return dated.filter((t) => t.dueDate === date).map((t) => renderTask(t, bg))
                })}
            </div>
          )}
          {undated.length > 0 && (
            <div>
              <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2 mt-4">No date</p>
              {undated.map((t) => renderTask(t, 'bg-zinc-100 dark:bg-zinc-800'))}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
        <button
          onClick={() => setMonthsBack(monthsBack + 1)}
          className="text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          {monthsBack === 0
            ? 'Show last month'
            : `Show last ${monthsBack + 1} months`}
        </button>
        {monthsBack > 0 && (
          <button
            onClick={() => setMonthsBack(0)}
            className="text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Show only today + future
          </button>
        )}
        <button
          onClick={() => setShowUndated(!showUndated)}
          className={`text-xs rounded-lg border px-3 py-1.5 transition-colors ${
            showUndated
              ? 'bg-blue-100 dark:bg-blue-900 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300'
              : 'border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          {showUndated ? 'Hide no-date tasks' : 'Show no-date tasks'}
        </button>
      </div>
    </div>
  )
}
