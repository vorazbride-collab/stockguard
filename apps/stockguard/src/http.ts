import type { IncomingMessage, ServerResponse } from 'node:http';
import { dashboardHtml } from './ui/dashboard.js';
import { integrationsHtml, onboardingHtml, reportsHtml, settingsHtml } from './ui/pages.js';
import { discrepancyHtml, moduleHtml } from './ui/modules.js';
import { demoDataset } from './demo/index.js';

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
    const payload = dashboardHtml(demoMode, dashboardMetrics(demoMode));
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-length': Buffer.byteLength(payload), 'cache-control': 'no-store' });
    res.end(payload);
    return;
  }
  if (req.method === 'GET' && (url.pathname === '/onboarding' || url.pathname === '/getting-started')) return html(res, onboardingHtml(demoMode));
  if (req.method === 'GET' && url.pathname === '/integrations') return html(res, integrationsHtml(demoMode));
  if (req.method === 'GET' && url.pathname === '/reports') return html(res, reportsHtml(demoMode));
  if (req.method === 'GET' && url.pathname === '/settings') return html(res, settingsHtml(demoMode));
  if (req.method === 'GET' && url.pathname.startsWith('/discrepancy/')) return html(res, discrepancyHtml(url.pathname.split('/').at(-1) ?? 'unknown', demoMode));
  if (req.method === 'GET' && ['/inventory-health','/inventory-explorer','/reconciliation','/discrepancies','/overselling','/stockouts','/sync-monitoring','/warehouses','/sku-mapping','/imports','/alerts','/cases','/financial-impact','/analytics','/activity','/billing','/help'].includes(url.pathname)) return html(res, moduleHtml(url.pathname, demoMode));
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

function dashboardMetrics(demoMode: boolean) {
  if (!demoMode) return { healthScore: 0, revenueRisk: 'Unavailable', openIssues: 0, skusChecked: 0, accuracy: 'Unavailable', overselling: 0, stockouts: 0 };
  const summary = demoDataset.summary;
  const complete = demoDataset.observations.filter((row) => row.complete).length;
  return {
    healthScore: 94,
    revenueRisk: `$${(summary.totalEstimatedExposureMinor / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
    openIssues: summary.openCaseCount,
    skusChecked: summary.variantCount,
    accuracy: `${((complete / summary.observationCount) * 100).toFixed(1)}%`,
    overselling: demoDataset.discrepancyCases.filter((item) => item.ruleId === 'SG-01-ATP-DRIFT').length,
    stockouts: demoDataset.discrepancyCases.filter((item) => item.ruleId === 'SG-03-NEGATIVE-STOCK').length,
  };
}
