import type { NextFunction, Request, Response } from 'express'
import { AppError } from '../types.js'

interface HttpError extends Error {
  status?: number
  statusCode?: number
  expose?: boolean
}

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(new AppError('Route not found', 404))
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message })
    return
  }

  const httpError = err as HttpError
  const statusCode = httpError.statusCode ?? httpError.status ?? 500

  if (statusCode >= 400 && statusCode < 500) {
    res.status(statusCode).json({
      error: httpError.expose ? httpError.message : 'Bad request',
    })
    return
  }

  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
}
