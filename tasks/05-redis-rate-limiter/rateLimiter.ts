import { randomUUID } from 'node:crypto'
import type { RedisClient } from './client.js'

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfter?: number
}

/**
 * Sliding-window rate limiter using Redis sorted sets.
 * - ZREMRANGEBYSCORE drops timestamps older than the window
 * - ZADD records the current request
 * - EXPIRE keeps keys from leaking forever
 */
export async function rateLimiter(
  redis: RedisClient,
  userId: string,
  limit = 100,
  windowSec = 60,
): Promise<RateLimitResult> {
  const key = `rate_limit:${userId}`
  const now = Date.now()
  const windowStart = now - windowSec * 1000

  // Drop requests that fell outside the sliding window
  await redis.zRemRangeByScore(key, 0, windowStart)

  const currentCount = await redis.zCard(key)

  if (currentCount >= limit) {
    const oldest = await redis.zRangeWithScores(key, 0, 0)
    const oldestScore = oldest[0]?.score ?? now
    const retryAfterMs = oldestScore + windowSec * 1000 - now
    const retryAfter = Math.max(1, Math.ceil(retryAfterMs / 1000))

    // Refresh TTL so denied traffic still expires the key
    await redis.expire(key, windowSec)

    return { allowed: false, remaining: 0, retryAfter }
  }

  // Unique member so multiple requests in the same ms don't collide
  await redis.zAdd(key, { score: now, value: `${now}:${randomUUID()}` })
  await redis.expire(key, windowSec)

  return {
    allowed: true,
    remaining: Math.max(0, limit - currentCount - 1),
  }
}
