import { createServer } from 'node:http';
import { loadConfig } from './config.js';
import { route } from './http.js';
import { createPostgresPool } from './persistence/postgres.js';

const config = loadConfig();
const server = createServer((req, res) => {
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('x-frame-options', 'DENY');
  res.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
  res.setHeader('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  void route(req, res, config.demoMode).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'REQUEST_FAILED';
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: config.nodeEnv === 'production' ? 'REQUEST_FAILED' : message }));
  });
});

let postgresPool: Awaited<ReturnType<typeof createPostgresPool>> | undefined;
async function start(): Promise<void> {
  if (!config.demoMode && config.databaseUrl) postgresPool = await createPostgresPool(config.databaseUrl);
  server.listen(config.port, () => {
    console.log(JSON.stringify({ event: 'server_started', port: config.port, demoMode: config.demoMode, database: postgresPool ? 'postgres' : 'none' }));
  });
}
await start();

function shutdown(signal: string): void {
  console.log(JSON.stringify({ event: 'server_shutdown', signal }));
  server.close(() => {
    if (postgresPool) void postgresPool.end().finally(() => process.exit(0));
    else process.exit(0);
  });
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
