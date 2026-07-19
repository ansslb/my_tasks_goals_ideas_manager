'use server'

import { prisma } from './prisma'
import { revalidatePath } from 'next/cache'

const today = () => new Date().toISOString().split('T')[0]

export async function getTasks() {
  const tasks = await prisma.task.findMany({
    include: { goal: true },
    orderBy: { createdAt: 'desc' },
  })
  tasks.sort((a, b) => {
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate)
    if (a.dueDate) return -1
    if (b.dueDate) return 1
    return 0
  })
  return tasks
}

export async function getTodayTasks() {
  const tasks = await prisma.task.findMany({
    where: { dueDate: today(), status: { not: 'done' } },
    include: { goal: true },
    orderBy: { priority: 'desc' },
  })
  return tasks
}

export async function createTask(formData: FormData) {
  const title = formData.get('title') as string
  if (!title?.trim()) throw new Error('Title is required')
  const goalId = formData.get('goalId') as string
  const finalTitle = await applyTaskKeywords(title.trim())
  const task = await prisma.task.create({
    data: {
      title: finalTitle,
      description: (formData.get('description') as string) || null,
      priority: (formData.get('priority') as string) || 'medium',
      status: (formData.get('status') as string) || 'inbox',
      dueDate: (formData.get('dueDate') as string) || null,
      goalId: goalId ? Number(goalId) : null,
    },
    include: { goal: true },
  })
  revalidatePath('/')
  revalidatePath('/tasks')
  revalidatePath('/goals')
  return task
}

export async function updateTaskStatus(id: number, status: string) {
  await prisma.task.update({ where: { id }, data: { status } })
  revalidatePath('/')
  revalidatePath('/tasks')
  revalidatePath('/goals')
}

export async function updateTaskDueDate(id: number, dueDate: string | null) {
  await prisma.task.update({ where: { id }, data: { dueDate } })
  revalidatePath('/')
  revalidatePath('/tasks')
  revalidatePath('/goals')
}

export async function updateTask(id: number, formData: FormData) {
  const title = formData.get('title') as string
  if (!title?.trim()) throw new Error('Title is required')
  const goalId = formData.get('goalId') as string
  await prisma.task.update({
    where: { id },
    data: {
      title: title.trim(),
      description: (formData.get('description') as string) || null,
      priority: (formData.get('priority') as string) || 'medium',
      status: (formData.get('status') as string) || 'inbox',
      dueDate: (formData.get('dueDate') as string) || null,
      goalId: goalId ? Number(goalId) : null,
    },
  })
  revalidatePath('/')
  revalidatePath('/tasks')
  revalidatePath('/goals')
}

export async function batchUpdateTaskDueDate(ids: number[], dueDate: string | null) {
  await prisma.task.updateMany({
    where: { id: { in: ids }, status: { not: 'done' } },
    data: { dueDate },
  })
  revalidatePath('/')
  revalidatePath('/tasks')
  revalidatePath('/goals')
}

export async function deleteTask(id: number) {
  await prisma.task.delete({ where: { id } })
  revalidatePath('/')
  revalidatePath('/tasks')
  revalidatePath('/goals')
}

export async function getGoals() {
  return prisma.goal.findMany({
    include: {
      tasks: {
        orderBy: { createdAt: 'desc' },
      },
      categories: true,
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function getAllCategories() {
  return prisma.category.findMany({ orderBy: { name: 'asc' } })
}

export async function createCategory(name: string) {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('Category name is required')
  const existing = await prisma.category.findUnique({ where: { name: trimmed } })
  if (existing) return existing
  const cat = await prisma.category.create({ data: { name: trimmed } })
  revalidatePath('/goals')
  return cat
}

export async function createGoal(formData: FormData) {
  const title = formData.get('title') as string
  if (!title?.trim()) throw new Error('Title is required')
  const catIds = formData.getAll('categoryId').map(Number).filter(Boolean)
  const goal = await prisma.goal.create({
    data: {
      title: title.trim(),
      description: (formData.get('description') as string) || null,
      progress: Number(formData.get('progress')) || 0,
      categories: catIds.length > 0 ? { connect: catIds.map(id => ({ id })) } : undefined,
    },
    include: { tasks: true, categories: true },
  })
  revalidatePath('/')
  revalidatePath('/goals')
  return goal
}

export async function updateGoalProgress(id: number, progress: number) {
  const status = progress >= 100 ? 'done' : 'active'
  await prisma.goal.update({ where: { id }, data: { progress, status } })
  revalidatePath('/')
  revalidatePath('/goals')
}

export async function updateGoal(id: number, formData: FormData) {
  const title = formData.get('title') as string
  if (!title?.trim()) throw new Error('Title is required')
  const catIds = formData.getAll('categoryId').map(Number).filter(Boolean)
  await prisma.goal.update({
    where: { id },
    data: {
      title: title.trim(),
      description: (formData.get('description') as string) || null,
      categories: { set: catIds.map(id => ({ id })) },
    },
  })
  revalidatePath('/')
  revalidatePath('/goals')
}

export async function deleteGoal(id: number) {
  await prisma.goal.delete({ where: { id } })
  revalidatePath('/')
  revalidatePath('/goals')
}

export async function getNotes() {
  return prisma.note.findMany({
    include: { categories: true },
    orderBy: { createdAt: 'desc' },
  })
}

export async function createNote(formData: FormData) {
  const title = formData.get('title') as string
  if (!title?.trim()) throw new Error('Title is required')
  const catIds = formData.getAll('categoryId').map(Number).filter(Boolean)
  const note = await prisma.note.create({
    data: {
      title: title.trim(),
      content: (formData.get('content') as string) || null,
      tags: (formData.get('tags') as string) || null,
      categories: catIds.length > 0 ? { connect: catIds.map(id => ({ id })) } : undefined,
    },
    include: { categories: true },
  })
  revalidatePath('/notes')
  return note
}

export async function updateNote(id: number, formData: FormData) {
  const title = formData.get('title') as string
  if (!title?.trim()) throw new Error('Title is required')
  const catIds = formData.getAll('categoryId').map(Number).filter(Boolean)
  await prisma.note.update({
    where: { id },
    data: {
      title: title.trim(),
      content: (formData.get('content') as string) || null,
      tags: (formData.get('tags') as string) || null,
      categories: { set: catIds.map(id => ({ id })) },
    },
  })
  revalidatePath('/notes')
}

export async function deleteNote(id: number) {
  await prisma.note.delete({ where: { id } })
  revalidatePath('/notes')
}

export async function getNote(id: number) {
  return prisma.note.findUnique({
    where: { id },
    include: {
      answers: {
        include: { question: true },
        orderBy: { createdAt: 'desc' },
      },
      categories: true,
    },
  })
}

export async function getAllNoteCategories() {
  return prisma.noteCategory.findMany({ orderBy: { name: 'asc' } })
}

export async function createNoteCategory(name: string) {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('Category name is required')
  const existing = await prisma.noteCategory.findUnique({ where: { name: trimmed } })
  if (existing) return existing
  const cat = await prisma.noteCategory.create({ data: { name: trimmed } })
  revalidatePath('/notes')
  return cat
}

export async function getQuestions() {
  return prisma.question.findMany({ orderBy: { text: 'asc' } })
}

export async function createQuestion(text: string) {
  const trimmed = text.trim()
  if (!trimmed) throw new Error('Question text is required')
  const q = await prisma.question.create({ data: { text: trimmed } })
  revalidatePath('/questions')
  return q
}

export async function deleteQuestion(id: number) {
  await prisma.question.delete({ where: { id } })
  revalidatePath('/questions')
}

export async function getRandomQuestion() {
  const count = await prisma.question.count()
  if (count === 0) return null
  const skip = Math.floor(Math.random() * count)
  const [question] = await prisma.question.findMany({ take: 1, skip })
  return question
}

export async function saveAnswer(noteId: number, questionId: number, answer: string) {
  if (!answer.trim()) throw new Error('Answer is required')
  const a = await prisma.noteAnswer.create({
    data: {
      noteId,
      questionId,
      answer: answer.trim(),
    },
    include: { question: true },
  })
  revalidatePath(`/notes/${noteId}`)
  return a
}

export async function getStats() {
  const [todayTasks, activeGoals, totalNotes] = await Promise.all([
    prisma.task.count({ where: { dueDate: today(), status: { not: 'done' } } }),
    prisma.goal.count({ where: { status: 'active' } }),
    prisma.note.count(),
  ])
  return { todayTasks, activeGoals, totalNotes }
}

export async function getNoteRelations() {
  return prisma.noteRelation.findMany({
    include: {
      noteFrom: true,
      noteTo: true,
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function createNoteRelation(noteFromId: number, noteToId: number, comment: string) {
  if (!comment.trim()) throw new Error('Comment is required')
  const r = await prisma.noteRelation.create({
    data: {
      noteFromId,
      noteToId,
      comment: comment.trim(),
    },
    include: {
      noteFrom: true,
      noteTo: true,
    },
  })
  revalidatePath('/relations')
  return r
}

export async function deleteNoteRelation(id: number) {
  await prisma.noteRelation.delete({ where: { id } })
  revalidatePath('/relations')
}

async function applyTaskKeywords(title: string): Promise<string> {
  const keywords = await prisma.taskKeyword.findMany()
  const matched = keywords.find(
    (k) => k.keyword.length > 3 && title.toLowerCase().includes(k.keyword.toLowerCase())
  )
  return matched ? `${title} ${matched.text}` : title
}

export async function getTaskKeywords() {
  return prisma.taskKeyword.findMany({ orderBy: { keyword: 'asc' } })
}

export async function createTaskKeyword(keyword: string, text: string) {
  const kw = keyword.trim()
  const txt = text.trim()
  if (!kw || !txt) throw new Error('Keyword and text are required')
  const existing = await prisma.taskKeyword.findUnique({ where: { keyword: kw } })
  if (existing) throw new Error('Keyword already exists')
  const tk = await prisma.taskKeyword.create({ data: { keyword: kw, text: txt } })
  revalidatePath('/tasks/keywords')
  return tk
}

export async function deleteTaskKeyword(id: number) {
  await prisma.taskKeyword.delete({ where: { id } })
  revalidatePath('/tasks/keywords')
}

export async function getRandomNotePair() {
  const count = await prisma.note.count()
  if (count < 2) return null
  const notes = await prisma.note.findMany({ select: { id: true, title: true } })
  const shuffled = notes.sort(() => Math.random() - 0.5)
  return { noteA: shuffled[0], noteB: shuffled[1] }
}
