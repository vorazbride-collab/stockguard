import { Redis } from 'ioredis';

export type ReconciliationJob = { tenantId: string; shopId: string; requestedAt: string; snapshotId: string };

export class RedisJobQueue {
  constructor(private readonly redis: Redis) {}

  async enqueue(job: ReconciliationJob): Promise<void> {
    await this.redis.lpush('stockguard:reconciliation', JSON.stringify(job));
  }

  async dequeue(blockSeconds = 1): Promise<ReconciliationJob | null> {
    const result = await this.redis.brpop('stockguard:reconciliation', blockSeconds);
    if (!result) return null;
    return JSON.parse(result[1]) as ReconciliationJob;
  }
}

export async function createRedisClient(redisUrl: string): Promise<Redis> {
  const redis = new Redis(redisUrl, { lazyConnect: true, maxRetriesPerRequest: 1 });
  await redis.connect();
  await redis.ping();
  return redis;
}
