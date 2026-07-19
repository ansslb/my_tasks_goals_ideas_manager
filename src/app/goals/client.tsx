'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { Task, Goal, Category } from '@/generated/prisma/client'
import {
  createGoal, updateGoalProgress, updateGoal, deleteGoal, getAllCategories, createCategory, createTask,
  updateTask, updateTaskDueDate, updateTaskStatus,
} from '@/lib/actions'

export default function GoalsClient({
  initialGoals,
}: {
  initialGoals: (Goal & { tasks: Task[]; categories: Category[] })[]
}) {
  const router = useRouter()
  const [goals, setGoals] = useState(initialGoals)
  const [allCats, setAllCats] = useState<Category[]>([])
  const [selectedCatId, setSelectedCatId] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showTaskForm, setShowTaskForm] = useState<Record<number, boolean>>({})
  const [taskSubmitting, setTaskSubmitting] = useState<Record<number, boolean>>({})
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null)
  const [editingTaskDateId, setEditingTaskDateId] = useState<number | null>(null)

  useEffect(() => {
    getAllCategories().then(setAllCats)
  }, [])

  const filtered = goals.filter((g) => {
    const matchesSearch = g.title.toLowerCase().includes(search.toLowerCase())
    const matchesCat = selectedCatId === null || g.categories.some(c => c.id === selectedCatId)
    return matchesSearch && matchesCat
  })

  async function handleCreate(form: FormData) {
    setSubmitting(true)
    try {
      const goal = await createGoal(form)
      setGoals((prev) => [goal, ...prev])
      toast.success('Goal created')
      setShowForm(false)
    } catch {
      toast.error('Failed to create goal')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleProgressChange(id: number, progress: number) {
    try {
      await updateGoalProgress(id, progress)
      setGoals((prev) =>
        prev.map((g) => (g.id === id ? { ...g, progress, status: progress >= 100 ? 'done' : 'active' } : g))
      )
    } catch {
      toast.error('Failed to update progress')
    }
  }

  async function handleUpdate(id: number, form: FormData) {
    setSubmitting(true)
    try {
      await updateGoal(id, form)
      toast.success('Goal updated')
      setEditingId(null)
      router.refresh()
    } catch {
      toast.error('Failed to update goal')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this goal? This will unlink its tasks.')) return
    try {
      await deleteGoal(id)
      toast.success('Goal deleted')
      setGoals((prev) => prev.filter((g) => g.id !== id))
    } catch {
      toast.error('Failed to delete goal')
    }
  }

  async function handleCreateTask(goalId: number, form: FormData) {
    setTaskSubmitting((prev) => ({ ...prev, [goalId]: true }))
    try {
      const task = await createTask(form)
      setGoals((prev) =>
        prev.map((g) =>
          g.id === goalId ? { ...g, tasks: [task, ...g.tasks] } : g
        )
      )
      toast.success('Task added')
      setShowTaskForm((prev) => ({ ...prev, [goalId]: false }))
    } catch {
      toast.error('Failed to create task')
    } finally {
      setTaskSubmitting((prev) => ({ ...prev, [goalId]: false }))
    }
  }

  async function handleTaskTitleUpdate(task: Task, form: FormData) {
    try {
      await updateTask(task.id, form)
      const title = form.get('title') as string
      setGoals((prev) =>
        prev.map((g) => ({
          ...g,
          tasks: g.tasks.map((t) => (t.id === task.id ? { ...t, title: title.trim() } : t)),
        }))
      )
      setEditingTaskId(null)
      toast.success('Task updated')
    } catch {
      toast.error('Failed to update task')
    }
  }

  async function handleTaskDateChange(task: Task, date: string) {
    try {
      await updateTaskDueDate(task.id, date || null)
      setEditingTaskDateId(null)
      setGoals((prev) =>
        prev.map((g) => ({
          ...g,
          tasks: g.tasks.map((t) => (t.id === task.id ? { ...t, dueDate: date || null } : t)),
        }))
      )
    } catch {
      toast.error('Failed to update date')
    }
  }

  async function handleTaskToggleDone(task: Task) {
    const newStatus = task.status === 'done' ? 'todo' : 'done'
    try {
      await updateTaskStatus(task.id, newStatus)
      setGoals((prev) =>
        prev.map((g) => ({
          ...g,
          tasks: g.tasks.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t)),
        }))
      )
    } catch {
      toast.error('Failed to update task')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Goals</h1>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null) }}
          disabled={showForm}
          className="rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors disabled:opacity-50"
        >
          + New Goal
        </button>
      </div>

      {showForm && (
        <form
          action={handleCreate}
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3"
        >
          <input
            name="title"
            placeholder="Goal title"
            required
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            name="description"
            placeholder="Description (optional)"
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="space-y-1">
            <select
              name="categoryId"
              multiple
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm min-h-[80px]"
            >
              {allCats.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                id="new-cat-create"
                placeholder="New category..."
                className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  const input = document.getElementById('new-cat-create') as HTMLInputElement
                  const name = input?.value.trim()
                  if (!name) return
                  try {
                    const cat = await createCategory(name)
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

      {(filtered.length > 0 || allCats.length > 0) && (
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search goals..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {allCats.length > 0 && (
            <select
              value={selectedCatId ?? ''}
              onChange={(e) => setSelectedCatId(e.target.value ? Number(e.target.value) : null)}
              className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            >
              <option value="">All categories</option>
              {allCats.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-sm text-zinc-500">
          {search ? 'No goals match your search.' : 'No goals yet. Create one!'}
        </p>
      ) : (
        <ul className="space-y-4">
          {filtered.map((goal) => (
            <li
              key={goal.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 border-t-4 border-t-amber-200"
            >
              {editingId === goal.id ? (
                <form
                  action={(form) => handleUpdate(goal.id, form)}
                  className="space-y-3"
                >
                  <input
                    name="title"
                    defaultValue={goal.title}
                    required
                    className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                  />
                  <input
                    name="description"
                    defaultValue={goal.description || ''}
                    placeholder="Description"
                    className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                  />
                  <div className="space-y-1">
                    <select
                      name="categoryId"
                      multiple
                      defaultValue={goal.categories?.map(c => String(c.id)) || []}
                      className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm min-h-[80px]"
                    >
                      {allCats.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <input
                        id={`new-cat-edit-${goal.id}`}
                        placeholder="New category..."
                        className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const input = document.getElementById(`new-cat-edit-${goal.id}`) as HTMLInputElement
                          const name = input?.value.trim()
                          if (!name) return
                          try {
                            const cat = await createCategory(name)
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
                      onClick={() => setEditingId(null)}
                      className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{goal.title}</p>
                      {goal.description && (
                        <p className="text-xs text-zinc-500">{goal.description}</p>
                      )}
                      {goal.categories?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {goal.categories.map((cat) => (
                            <span key={cat.id} className="inline-block text-xs text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                              {cat.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      goal.status === 'done' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                      goal.status === 'paused' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' :
                      'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    }`}>
                      {goal.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex-1 h-2 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-500 transition-all"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                    <span className="text-xs text-zinc-500 w-10 text-right">{goal.progress}%</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={goal.progress}
                      onChange={(e) => handleProgressChange(goal.id, Number(e.target.value))}
                      className="w-24"
                    />
                    <button
                      onClick={() => setEditingId(goal.id)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(goal.id)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>

                  <div className="border-t border-zinc-200 dark:border-zinc-700 pt-2 mt-2">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Tasks</p>
                      <button
                        onClick={() =>
                          setShowTaskForm((prev) => ({ ...prev, [goal.id]: !prev[goal.id] }))
                        }
                        className="text-xs text-blue-600 hover:underline"
                      >
                        {showTaskForm[goal.id] ? 'Cancel' : '+ Add Task'}
                      </button>
                    </div>

                    {showTaskForm[goal.id] && (
                      <form
                        action={(form) => handleCreateTask(goal.id, form)}
                        className="space-y-2 mb-3 p-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50"
                      >
                        <input type="hidden" name="goalId" value={goal.id} />
                        <input
                          name="title"
                          placeholder="Task title"
                          required
                          className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex flex-wrap gap-2">
                          <select
                            name="priority"
                            defaultValue="medium"
                            className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-1.5 text-xs"
                          >
                            {['critical', 'high', 'medium', 'low'].map((p) => (
                              <option key={p} value={p}>{p}</option>
                            ))}
                          </select>
                          <select
                            name="status"
                            defaultValue="todo"
                            className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-1.5 text-xs"
                          >
                            {['inbox', 'todo', 'in_progress', 'done'].map((s) => (
                              <option key={s} value={s}>{s.replace('_', ' ')}</option>
                            ))}
                          </select>
                          <input
                            name="dueDate"
                            type="date"
                            className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-1.5 text-xs"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={taskSubmitting[goal.id]}
                          className="rounded-lg bg-blue-600 text-white px-3 py-1.5 text-xs font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                        >
                          {taskSubmitting[goal.id] ? 'Saving...' : 'Save Task'}
                        </button>
                      </form>
                    )}

                    {goal.tasks.length > 0 && (
                      <ul className="space-y-1">
                        {goal.tasks.map((task) => (
                          <li key={task.id} className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={task.status === 'done'}
                              onChange={() => handleTaskToggleDone(task)}
                              className="accent-blue-600 cursor-pointer shrink-0"
                            />
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              task.priority === 'critical' ? 'bg-red-500' :
                              task.priority === 'high' ? 'bg-orange-500' :
                              task.priority === 'medium' ? 'bg-blue-500' : 'bg-zinc-400'
                            }`} />
                            {editingTaskId === task.id ? (
                              <form
                                action={(form) => handleTaskTitleUpdate(task, form)}
                                className="flex-1 flex items-center gap-1"
                              >
                                <input
                                  name="title"
                                  defaultValue={task.title}
                                  required
                                  autoFocus
                                  className="flex-1 rounded border border-zinc-300 dark:border-zinc-700 bg-transparent px-1 py-0.5 text-xs"
                                  onBlur={(e) => {
                                    if (e.currentTarget.value && e.currentTarget.value !== task.title) {
                                      e.currentTarget.form?.requestSubmit()
                                    } else {
                                      setEditingTaskId(null)
                                    }
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Escape') setEditingTaskId(null)
                                  }}
                                />
                                <button
                                  type="submit"
                                  className="text-xs text-blue-600 hover:underline"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingTaskId(null)}
                                  className="text-xs text-zinc-500 hover:underline"
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <button
                                onClick={() => setEditingTaskId(task.id)}
                                className={`text-left flex-1 min-w-0 ${
                                  task.status === 'done' ? 'line-through text-zinc-400' : ''
                                }`}
                              >
                                {task.title}
                              </button>
                            )}
                            {editingTaskDateId === task.id ? (
                              <input
                                type="date"
                                defaultValue={task.dueDate || ''}
                                autoFocus
                                className="text-xs rounded border border-zinc-300 dark:border-zinc-700 bg-transparent px-1 py-0.5 w-28"
                                onBlur={(e) => handleTaskDateChange(task, e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleTaskDateChange(task, (e.target as HTMLInputElement).value)
                                  if (e.key === 'Escape') setEditingTaskDateId(null)
                                }}
                              />
                            ) : (
                              <button
                                onClick={() => setEditingTaskDateId(task.id)}
                                className="text-xs text-zinc-400 ml-auto whitespace-nowrap"
                              >
                                {task.dueDate || 'Set date'}
                              </button>
                            )}
                            <span className="text-xs text-zinc-400 capitalize shrink-0">{task.status.replace(/_/g, ' ')}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
