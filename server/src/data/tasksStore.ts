import { randomUUID } from 'node:crypto'
import type { Task, TaskStatus } from '../types.js'

const tasks: Task[] = [
  {
    id: randomUUID(),
    title: 'Set up project',
    description: 'Initialize the task manager API',
    status: 'done',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: 'Write endpoints',
    description: 'Implement CRUD routes for tasks',
    status: 'in-progress',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

export function getAllTasks(): Task[] {
  return tasks
}

export function getTaskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id)
}

export function createTask(input: {
  title: string
  description: string
  status: TaskStatus
}): Task {
  const now = new Date().toISOString()
  const task: Task = {
    id: randomUUID(),
    title: input.title,
    description: input.description,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  }
  tasks.push(task)
  return task
}

export function updateTaskStatus(id: string, status: TaskStatus): Task | undefined {
  const task = getTaskById(id)
  if (!task) return undefined

  task.status = status
  task.updatedAt = new Date().toISOString()
  return task
}

export function deleteTask(id: string): boolean {
  const index = tasks.findIndex((task) => task.id === id)
  if (index === -1) return false
  tasks.splice(index, 1)
  return true
}
