import type { NextFunction, Request, Response } from 'express'
import { getRedis } from './client.js'
import { rateLimiter } from './rateLimiter.js'

const LIMIT = 100
const WINDOW_SEC = 60

function resolveUserId(req: Request): string {
  const header = req.header('x-user-id')
  if (header && header.trim()) return header.trim()
  return req.ip ?? 'anonymous'
}

/** Optional Express middleware wrapper around the Redis sliding-window limiter. */
export async function rateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const redis = await getRedis()
    const userId = resolveUserId(req)
    const result = await rateLimiter(redis, userId, LIMIT, WINDOW_SEC)

    res.setHeader('X-RateLimit-Limit', String(LIMIT))
    res.setHeader('X-RateLimit-Remaining', String(result.remaining))

    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfter ?? WINDOW_SEC))
      res.status(429).json({ error: 'Too Many Requests' })
      return
    }

    next()
  } catch (err) {
    next(err)
  }
}
