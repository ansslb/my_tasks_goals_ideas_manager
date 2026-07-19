import { getTasks, getGoals } from '@/lib/actions'
import TasksClient from './client'

export const dynamic = 'force-dynamic'

export default async function TasksPage() {
  const [tasks, goals] = await Promise.all([getTasks(), getGoals()])
  return <TasksClient initialTasks={tasks} goals={goals} />
}
