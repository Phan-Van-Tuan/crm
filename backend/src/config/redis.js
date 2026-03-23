import Redis from 'ioredis'

export let redis = null

export const connectRedis = async () => {
  // Skip Redis nếu không có REDIS_URL (Railway chưa setup Redis)
  if (!process.env.REDIS_URL) {
    console.log('⚠️  REDIS_URL not set – Redis disabled, skipping connection.')
    return
  }

  try {
    redis = new Redis(process.env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 5000,
    })
    await redis.connect()
    redis.on('ready', () => console.log('✅ Redis connected'))
    redis.on('error', (err) => console.error('❌ Redis error:', err.message))
  } catch (err) {
    console.error('⚠️  Redis connection failed, continuing without Redis:', err.message)
    redis = null
  }
}
