import { getTaskKeywords } from '@/lib/actions'
import KeywordsClient from './client'

export const dynamic = 'force-dynamic'

export default async function KeywordsPage() {
  const keywords = await getTaskKeywords()
  return <KeywordsClient initialKeywords={keywords} />
}
