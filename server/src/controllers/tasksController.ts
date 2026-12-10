import type { Request, Response } from 'express'
import {
  createTask,
  deleteTask,
  getAllTasks,
  getTaskById,
  updateTaskStatus,
} from '../data/tasksStore.js'
import { AppError, type TaskStatus } from '../types.js'

export async function listTasks(_req: Request, res: Response): Promise<void> {
  res.status(200).json(getAllTasks())
}

export async function createTaskHandler(req: Request, res: Response): Promise<void> {
  const { title, description, status } = req.body as {
    title: string
    description: string
    status: TaskStatus
  }

  const task = createTask({ title, description, status })
  res.status(201).json(task)
}

function getParamId(id: string | string[] | undefined): string {
  const value = Array.isArray(id) ? id[0] : id
  if (!value) {
    throw new AppError('Task id is required', 400)
  }
  return value
}

export async function updateTaskStatusHandler(req: Request, res: Response): Promise<void> {
  const id = getParamId(req.params.id)
  const { status } = req.body as { status: TaskStatus }

  const existing = getTaskById(id)
  if (!existing) {
    throw new AppError('Task not found', 404)
  }

  const updated = updateTaskStatus(id, status)
  res.status(200).json(updated)
}

export async function deleteTaskHandler(req: Request, res: Response): Promise<void> {
  const id = getParamId(req.params.id)

  const removed = deleteTask(id)
  if (!removed) {
    throw new AppError('Task not found', 404)
  }

  res.status(204).send()
}
