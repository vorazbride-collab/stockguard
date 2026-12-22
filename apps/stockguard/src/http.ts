import type { IncomingMessage, ServerResponse } from 'node:http';
import { dashboardHtml } from './ui/dashboard.js';
import { integrationsHtml, loginRequiredHtml, onboardingHtml, reportsHtml, settingsHtml } from './ui/pages.js';
import { discrepancyHtml, moduleHtml } from './ui/modules.js';
import { demoDataset } from './demo/index.js';
import { join } from 'node:path';
import { LocalSqliteStore } from './persistence/sqlite.js';
import { InventoryCsvError, parseInventoryCsv } from './imports/inventory-csv.js';
import { buildInstallUrl, createOAuthState, exchangeCodeForToken, verifyOAuthState, validateShopDomain } from './shopify/oauth.js';
import { saveShopifySession } from './shopify/sessions.js';
import type { Pool } from 'pg';

const localStore = new LocalSqliteStore(process.env.STOCKGUARD_DB_PATH ?? join(process.cwd(), '.data', 'stockguard.sqlite'));
const DEMO_TENANT = 'demo-tenant';
type RouteDependencies = { postgresPool?: Pool | undefined };

export function json(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'cache-control': 'no-store'
  });
  res.end(payload);
}

export async function route(req: IncomingMessage, res: ServerResponse, demoMode: boolean, dependencies: RouteDependencies = {}): Promise<void> {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (demoMode) localStore.seedDemoCases(DEMO_TENANT);
  if (req.method === 'GET' && url.pathname === '/api/v1/reconciliation/runs') { json(res, 200, { runs: localStore.listScans(DEMO_TENANT) }); return; }
  if (req.method === 'GET' && url.pathname === '/api/v1/imports') { json(res, 200, { imports: localStore.listImports(DEMO_TENANT) }); return; }
  if (req.method === 'GET' && url.pathname === '/api/v1/inventory') { json(res, 200, { inventory: localStore.listInventory(DEMO_TENANT) }); return; }
  if (url.pathname === '/api/v1/settings' && (req.method === 'GET' || req.method === 'PUT')) {
    if (!demoMode) { json(res, 403, { error: 'AUTHENTICATION_REQUIRED' }); return; }
    try {
      if (req.method === 'GET') { json(res, 200, { settings: localStore.getSettings(DEMO_TENANT), persisted: true }); return; }
      const body = await readJson(req);
      const settings = localStore.saveSettings(DEMO_TENANT, Number(body.atpDriftThreshold));
      json(res, 200, { settings, persisted: true });
    } catch (error) { json(res, 422, { error: error instanceof Error ? error.message : 'SETTINGS_UPDATE_FAILED' }); }
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/v1/imports') {
    if (!demoMode) { json(res, 403, { error: 'AUTHENTICATION_REQUIRED' }); return; }
    try {
      const body = await readJson(req);
      const filename = String(body.filename ?? 'inventory.csv');
      const source = String(body.source ?? 'warehouse_csv');
      const csv = String(body.csv ?? '');
      if (!csv.trim()) { json(res, 400, { error: 'CSV_REQUIRED' }); return; }
      const rows = parseInventoryCsv(csv);
      const record = localStore.saveInventoryImport(DEMO_TENANT, filename, source, rows.map((row) => ({ ...row, sourceTimestamp: row.sourceTimestamp.toISOString() })));
      json(res, 201, { import: record, preview: rows.slice(0, 10), persisted: true });
    } catch (error) {
      if (error instanceof InventoryCsvError) { json(res, 422, { error: error.code, message: error.message, row: error.row, column: error.column }); return; }
      json(res, 400, { error: error instanceof Error ? error.message : 'IMPORT_FAILED' });
    }
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/v1/reconciliation/runs') {
    if (!demoMode) { json(res, 403, { error: 'LIVE_SOURCE_REQUIRED' }); return; }
    const run = localStore.startScan(DEMO_TENANT);
    const completed = localStore.completeScan(run.id, DEMO_TENANT, 3);
    json(res, 201, { run: completed, execution: { source: 'isolated_demo_fixture', rulesEvaluated: 15, persisted: true } });
    return;
  }
  const caseMatch = url.pathname.match(/^\/api\/v1\/cases\/([^/]+)(?:\/(transition|comments|events))?$/);
  if (caseMatch) {
    const caseId = decodeURIComponent(caseMatch[1]!);
    if (req.method === 'GET' && !caseMatch[2]) { const record = localStore.getCase(caseId, DEMO_TENANT); if (!record) { json(res, 404, { error: 'CASE_NOT_FOUND' }); return; } json(res, 200, { case: record }); return; }
    if (req.method === 'GET' && caseMatch[2] === 'events') { json(res, 200, { events: localStore.listEvents(caseId, DEMO_TENANT) }); return; }
    const body = await readJson(req);
    try {
      if (req.method === 'POST' && caseMatch[2] === 'transition') { const record = localStore.transitionCase(caseId, DEMO_TENANT, Number(body.expectedVersion), String(body.status) as never, String(body.note ?? ''), String(body.actorId ?? 'demo-user')); json(res, 200, { case: record }); return; }
      if (req.method === 'POST' && caseMatch[2] === 'comments') { json(res, 201, { event: localStore.addComment(caseId, DEMO_TENANT, String(body.note ?? ''), String(body.actorId ?? 'demo-user')) }); return; }
    } catch (error) { const message = error instanceof Error ? error.message : 'REQUEST_FAILED'; json(res, message === 'CASE_NOT_FOUND' ? 404 : 409, { error: message }); return; }
  }
  const merchantRoutes = new Set(['/','/dashboard','/integrations','/imports','/inventory-health','/inventory-explorer','/reconciliation','/discrepancies','/overselling','/stockouts','/sync-monitoring','/warehouses','/sku-mapping','/alerts','/cases','/financial-impact','/analytics','/activity','/billing','/help','/settings']);
  if (!demoMode && req.method === 'GET' && merchantRoutes.has(url.pathname)) { return html(res, loginRequiredHtml('No authenticated merchant session is available.')); }
  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/dashboard')) {
    const payload = dashboardHtml(demoMode, dashboardMetrics(demoMode)).replace('</body></html>', '<script>document.getElementById("scan")?.addEventListener("click",async(event)=>{event.stopImmediatePropagation();const button=event.currentTarget;button.disabled=true;button.textContent="Running scan…";const response=await fetch("/api/v1/reconciliation/runs",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});const result=await response.json();button.disabled=false;button.textContent=response.ok?"Scan completed":"Run scan";if(response.ok){window.dispatchEvent(new CustomEvent("stockguard-scan-completed",{detail:result}))}else{window.alert(result.error||"Scan failed")}});</script></body></html>');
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
  if (req.method === 'GET' && url.pathname === '/auth/login-required') { return html(res, loginRequiredHtml(url.searchParams.get('reason') ?? undefined)); }
  if (req.method === 'GET' && url.pathname === '/auth/shopify/install') {
    if (!process.env.SHOPIFY_API_KEY || !process.env.SHOPIFY_API_SECRET || !process.env.APP_URL) { return html(res, loginRequiredHtml('Configure the Shopify app credentials before starting installation.')); }
    const shop = url.searchParams.get('shop') ?? '';
    if (!validateShopDomain(shop)) { json(res, 400, { error: 'INVALID_SHOP_DOMAIN' }); return; }
    const state = createOAuthState(shop, process.env.SHOPIFY_API_SECRET);
    const installUrl = buildInstallUrl(shop, { apiKey: process.env.SHOPIFY_API_KEY, apiSecret: process.env.SHOPIFY_API_SECRET, appUrl: process.env.APP_URL }, state);
    res.writeHead(302, { location: installUrl, 'set-cookie': [`stockguard_oauth_state=${state}; HttpOnly; SameSite=Lax; Secure; Max-Age=600; Path=/auth/shopify`] }); res.end(); return;
  }
  if (req.method === 'GET' && url.pathname === '/auth/shopify/callback') {
    const shop = url.searchParams.get('shop') ?? '';
    const state = url.searchParams.get('state') ?? '';
    const cookie = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith('stockguard_oauth_state='))?.slice('stockguard_oauth_state='.length) ?? '';
    if (!process.env.SHOPIFY_API_KEY || !process.env.SHOPIFY_API_SECRET || !process.env.APP_URL || !validateShopDomain(shop) || !state || state !== cookie) { json(res, 400, { error: 'INVALID_OAUTH_CALLBACK' }); return; }
    try {
      verifyOAuthState(state, process.env.SHOPIFY_API_SECRET);
      const code = url.searchParams.get('code') ?? '';
      if (!code) { json(res, 400, { error: 'OAUTH_CODE_REQUIRED' }); return; }
      const token = await exchangeCodeForToken(shop, code, { apiKey: process.env.SHOPIFY_API_KEY, apiSecret: process.env.SHOPIFY_API_SECRET, appUrl: process.env.APP_URL });
      if (!dependencies.postgresPool || !process.env.SHOPIFY_SESSION_KEY) { json(res, 503, { error: 'SHOPIFY_CONNECTION_STORAGE_REQUIRED', message: 'OAuth succeeded, but PostgreSQL session storage and SHOPIFY_SESSION_KEY are required.' }); return; }
      const tenantId = await saveShopifySession(dependencies.postgresPool, shop, token.accessToken, token.scope, process.env.SHOPIFY_SESSION_KEY);
      json(res, 200, { connected: true, tenantId, shop });
    } catch (error) { json(res, 400, { error: error instanceof Error ? error.message : 'OAUTH_CALLBACK_FAILED' }); }
    return;
  }
  json(res, 404, { error: 'NOT_FOUND' });
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > 5 * 1024 * 1024) throw new Error('REQUEST_BODY_TOO_LARGE');
    chunks.push(buffer);
  }
  if (!chunks.length) return {};
  const value: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  return value && typeof value === 'object' ? value as Record<string, unknown> : {};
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
