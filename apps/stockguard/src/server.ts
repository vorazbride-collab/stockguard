import { createServer } from 'node:http';
import { loadConfig } from './config.js';
import { route } from './http.js';

const config = loadConfig();
const server = createServer((req, res) => route(req, res, config.demoMode));

server.listen(config.port, () => {
  console.log(JSON.stringify({ event: 'server_started', port: config.port, demoMode: config.demoMode }));
});

function shutdown(signal: string): void {
  console.log(JSON.stringify({ event: 'server_shutdown', signal }));
  server.close(() => process.exit(0));
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
