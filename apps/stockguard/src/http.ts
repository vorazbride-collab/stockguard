import type { IncomingMessage, ServerResponse } from 'node:http';
import { dashboardHtml } from './ui/dashboard.js';
import { onboardingHtml, reportsHtml, settingsHtml } from './ui/pages.js';

export function json(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'cache-control': 'no-store'
  });
  res.end(payload);
}

export function route(req: IncomingMessage, res: ServerResponse, demoMode: boolean): void {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/dashboard')) {
    const payload = dashboardHtml(demoMode);
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-length': Buffer.byteLength(payload), 'cache-control': 'no-store' });
    res.end(payload);
    return;
  }
  if (req.method === 'GET' && url.pathname === '/onboarding') return html(res, onboardingHtml(demoMode));
  if (req.method === 'GET' && url.pathname === '/reports') return html(res, reportsHtml());
  if (req.method === 'GET' && url.pathname === '/settings') return html(res, settingsHtml());
  if (req.method === 'GET' && url.pathname === '/health') {
    json(res, 200, { status: 'ok', service: 'stockguard', demoMode });
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/v1/session') {
    if (!demoMode) {
      json(res, 401, { error: 'AUTHENTICATION_REQUIRED' });
      return;
    }
    json(res, 200, { mode: 'demo', tenant: { id: 'demo-tenant', name: 'Demo Merchant' } });
    return;
  }
  json(res, 404, { error: 'NOT_FOUND' });
}

function html(res: ServerResponse, payload: string): void {
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-length': Buffer.byteLength(payload), 'cache-control': 'no-store' });
  res.end(payload);
}
