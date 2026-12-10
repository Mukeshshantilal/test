/**
 * Task 5 — Sliding-window rate limiter (Redis ZADD + ZREMRANGEBYSCORE)
 *
 * Usage with node-redis v4+:
 *   import { createClient } from 'redis'
 *   const redis = createClient(); await redis.connect()
 *   const result = await rateLimiter(redis, userId)
 */

async function rateLimiter(redis, userId, limit = 100, windowSec = 60) {
  const key = `rate_limit:${userId}`
  const now = Date.now()
  const window = now - windowSec * 1000

  // Remove requests older than the window
  await redis.zRemRangeByScore(key, 0, window)

  // Count current requests in window
  const count = await redis.zCard(key)

  if (count >= limit) {
    const oldest = await redis.zRangeWithScores(key, 0, 0)
    const oldestScore = oldest[0]?.score ?? now
    const retryAfter = Math.max(1, Math.ceil((oldestScore + windowSec * 1000 - now) / 1000))

    await redis.expire(key, windowSec)
    return { allowed: false, remaining: 0, retryAfter }
  }

  // Record this request and set TTL to avoid memory leaks
  await redis.zAdd(key, { score: now, value: `${now}:${Math.random()}` })
  await redis.expire(key, windowSec)

  return { allowed: true, remaining: limit - count - 1 }
}

export { rateLimiter }
