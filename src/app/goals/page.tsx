import { getGoals } from '@/lib/actions'
import GoalsClient from './client'

export const dynamic = 'force-dynamic'

export default async function GoalsPage() {
  const goals = await getGoals()
  return <GoalsClient initialGoals={goals} />
}
