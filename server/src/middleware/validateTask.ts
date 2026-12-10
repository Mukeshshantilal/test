import type { NextFunction, Request, Response } from 'express'
import { AppError, TASK_STATUSES, type TaskStatus } from '../types.js'

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === 'string' && (TASK_STATUSES as readonly string[]).includes(value)
}

export function validateCreateTask(req: Request, _res: Response, next: NextFunction): void {
  const { title, description, status } = req.body ?? {}

  if (!isNonEmptyString(title)) {
    next(new AppError('title is required and must be a non-empty string', 400))
    return
  }

  if (!isNonEmptyString(description)) {
    next(new AppError('description is required and must be a non-empty string', 400))
    return
  }

  if (status !== undefined && !isTaskStatus(status)) {
    next(new AppError(`status must be one of: ${TASK_STATUSES.join(', ')}`, 400))
    return
  }

  req.body = {
    title: title.trim(),
    description: description.trim(),
    status: (status as TaskStatus | undefined) ?? 'todo',
  }

  next()
}

export function validateUpdateStatus(req: Request, _res: Response, next: NextFunction): void {
  const { status } = req.body ?? {}

  if (status === undefined) {
    next(new AppError('status is required', 400))
    return
  }

  if (!isTaskStatus(status)) {
    next(new AppError(`status must be one of: ${TASK_STATUSES.join(', ')}`, 400))
    return
  }

  req.body = { status }
  next()
}
