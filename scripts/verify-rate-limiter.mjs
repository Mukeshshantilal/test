/** In-memory Redis stub to exercise the sliding-window rate limiter logic. */

function createFakeRedis() {
  /** @type {Map<string, Map<string, number>>} */
  const zsets = new Map()
  /** @type {Map<string, number>} */
  const ttls = new Map()

  return {
    async zRemRangeByScore(key, min, max) {
      const set = zsets.get(key)
      if (!set) return 0
      for (const [member, score] of set) {
        if (score >= min && score <= max) set.delete(member)
      }
      return 0
    },
    async zCard(key) {
      return zsets.get(key)?.size ?? 0
    },
    async zRangeWithScores(key, start, stop) {
      const set = zsets.get(key)
      if (!set) return []
      const sorted = [...set.entries()]
        .sort((a, b) => a[1] - b[1])
        .slice(start, stop + 1)
        .map(([value, score]) => ({ value, score }))
      return sorted
    },
    async zAdd(key, entry) {
      if (!zsets.has(key)) zsets.set(key, new Map())
      zsets.get(key).set(entry.value, entry.score)
      return 1
    },
    async expire(key, seconds) {
      ttls.set(key, seconds)
      return true
    },
    ttls,
  }
}

async function rateLimiter(redis, userId, limit = 3, windowSec = 60) {
  const key = `rate_limit:${userId}`
  const now = Date.now()
  const windowStart = now - windowSec * 1000

  await redis.zRemRangeByScore(key, 0, windowStart)
  const currentCount = await redis.zCard(key)

  if (currentCount >= limit) {
    const oldest = await redis.zRangeWithScores(key, 0, 0)
    const oldestScore = oldest[0]?.score ?? now
    const retryAfter = Math.max(1, Math.ceil((oldestScore + windowSec * 1000 - now) / 1000))
    await redis.expire(key, windowSec)
    return { allowed: false, remaining: 0, retryAfter }
  }

  await redis.zAdd(key, { score: now, value: `${now}:${Math.random()}` })
  await redis.expire(key, windowSec)
  return { allowed: true, remaining: Math.max(0, limit - currentCount - 1) }
}

const redis = createFakeRedis()
const a = await rateLimiter(redis, 'u1', 3)
const b = await rateLimiter(redis, 'u1', 3)
const c = await rateLimiter(redis, 'u1', 3)
const d = await rateLimiter(redis, 'u1', 3)

if (!a.allowed || a.remaining !== 2) throw new Error(`first fail ${JSON.stringify(a)}`)
if (!b.allowed || b.remaining !== 1) throw new Error(`second fail ${JSON.stringify(b)}`)
if (!c.allowed || c.remaining !== 0) throw new Error(`third fail ${JSON.stringify(c)}`)
if (d.allowed || d.remaining !== 0 || !d.retryAfter) throw new Error(`fourth should deny ${JSON.stringify(d)}`)
if (redis.ttls.get('rate_limit:u1') !== 60) throw new Error('TTL not set')

console.log('PASS Task5 rate limiter sliding window (limit 3)')
