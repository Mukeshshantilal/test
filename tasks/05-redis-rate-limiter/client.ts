import { createClient } from 'redis'

export type RedisClient = ReturnType<typeof createClient>

let client: RedisClient | null = null

export async function getRedis(): Promise<RedisClient> {
  if (client?.isOpen) return client

  client = createClient({
    url: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379',
  })

  client.on('error', (err) => {
    console.error('Redis client error:', err)
  })

  await client.connect()
  return client
}
