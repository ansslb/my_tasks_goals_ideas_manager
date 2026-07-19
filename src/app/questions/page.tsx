import { getQuestions } from '@/lib/actions'
import QuestionsClient from './client'

export default async function QuestionsPage() {
  const questions = await getQuestions()
  return <QuestionsClient initialQuestions={questions} />
}
