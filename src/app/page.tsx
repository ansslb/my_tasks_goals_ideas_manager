import Link from 'next/link'
import { getStats, getTodayTasks } from '@/lib/actions'
import PlanToday from './plan-today'

export default async function DashboardPage() {
  const [stats, tasks] = await Promise.all([getStats(), getTodayTasks()])

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <PlanToday />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <p className="text-sm text-zinc-500">Today&apos;s Tasks</p>
          <p className="text-3xl font-bold mt-1">{stats.todayTasks}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <p className="text-sm text-zinc-500">Active Goals</p>
          <p className="text-3xl font-bold mt-1">{stats.activeGoals}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <p className="text-sm text-zinc-500">Total Notes</p>
          <p className="text-3xl font-bold mt-1">{stats.totalNotes}</p>
        </div>
      </div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Today&apos;s Tasks</h2>
          <Link href="/tasks" className="text-sm text-blue-600 hover:underline">
            View all
          </Link>
        </div>
        {tasks.length === 0 ? (
          <p className="text-sm text-zinc-500">No tasks due today. Enjoy your day!</p>
        ) : (
          <ul className="space-y-2">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 text-sm"
              >
                <span className={`w-2 h-2 rounded-full ${
                  task.priority === 'critical' ? 'bg-red-500' :
                  task.priority === 'high' ? 'bg-orange-500' :
                  task.priority === 'medium' ? 'bg-blue-500' : 'bg-zinc-400'
                }`} />
                <span>{task.title}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex gap-3">
        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors"
        >
          + Add Task
        </Link>
        <Link
          href="/goals"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          + Add Goal
        </Link>
        <Link
          href="/notes"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          + Add Note
        </Link>
      </div>
    </div>
  )
}
