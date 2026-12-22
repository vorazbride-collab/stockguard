import { createServer } from 'node:http';
import { loadConfig } from './config.js';
import { route } from './http.js';
import { createPostgresPool } from './persistence/postgres.js';
import { createRedisClient, RedisJobQueue } from './queue/redis.js';

const config = loadConfig();
const server = createServer((req, res) => {
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('x-frame-options', 'DENY');
  res.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
  res.setHeader('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  void route(req, res, config.demoMode, { postgresPool }).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'REQUEST_FAILED';
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: config.nodeEnv === 'production' ? 'REQUEST_FAILED' : message }));
  });
});

let postgresPool: Awaited<ReturnType<typeof createPostgresPool>> | undefined;
let redisClient: Awaited<ReturnType<typeof createRedisClient>> | undefined;
let workerRunning = false;
async function start(): Promise<void> {
  if (!config.demoMode && config.databaseUrl) postgresPool = await createPostgresPool(config.databaseUrl);
  if (!config.demoMode && config.redisUrl) {
    redisClient = await createRedisClient(config.redisUrl);
    workerRunning = true;
    void runReconciliationWorker(redisClient);
  }
  server.listen(config.port, () => {
    console.log(JSON.stringify({ event: 'server_started', port: config.port, demoMode: config.demoMode, database: postgresPool ? 'postgres' : 'none', queue: redisClient ? 'redis' : 'none' }));
  });
}
await start();

function shutdown(signal: string): void {
  console.log(JSON.stringify({ event: 'server_shutdown', signal }));
  workerRunning = false;
  server.close(() => {
    void Promise.all([postgresPool?.end(), redisClient?.quit()]).finally(() => process.exit(0));
  });
}

async function runReconciliationWorker(redis: NonNullable<typeof redisClient>): Promise<void> {
  const queue = new RedisJobQueue(redis);
  while (workerRunning) {
    try {
      const job = await queue.dequeue(2);
      if (job) console.log(JSON.stringify({ event: 'reconciliation_job_received', tenantId: job.tenantId, shopId: job.shopId, snapshotId: job.snapshotId }));
    } catch (error) {
      console.error(JSON.stringify({ event: 'reconciliation_worker_error', error: error instanceof Error ? error.message : 'UNKNOWN' }));
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
