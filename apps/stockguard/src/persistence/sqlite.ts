import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { CaseRecord } from './contracts.js';

export type CaseEvent = { id: number; caseId: string; actorId: string; eventType: string; note: string; occurredAt: string };
export type ScanRun = { id: string; tenantId: string; status: 'running' | 'completed' | 'failed'; startedAt: string; completedAt: string | null; discrepancyCount: number; error: string | null };
export type InventoryImport = { id: string; tenantId: string; filename: string; source: string; status: 'validated' | 'imported' | 'failed'; rowCount: number; error: string | null; createdAt: string };
export type InventoryRow = { sku: string; locationId: string; available: number; sourceTimestamp: string };
export type MerchantSettings = { atpDriftThreshold: number; updatedAt: string };

export class LocalSqliteStore {
  private readonly db: DatabaseSync;

  constructor(filename: string) {
    mkdirSync(dirname(filename), { recursive: true });
    this.db = new DatabaseSync(filename);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.db.exec(`
      create table if not exists tenants (id text primary key, shop_domain text not null unique, created_at text not null);
      create table if not exists reconciliation_runs (id text primary key, tenant_id text not null references tenants(id), status text not null, started_at text not null, completed_at text, discrepancy_count integer not null default 0, error text);
      create table if not exists cases (id text primary key, tenant_id text not null references tenants(id), rule_id text not null, fingerprint text not null, severity text not null, status text not null, estimated_exposure_minor integer, currency text, version integer not null default 1, evidence_json text not null, updated_at text not null);
      create table if not exists case_events (id integer primary key autoincrement, case_id text not null references cases(id), actor_id text not null, event_type text not null, note text not null, occurred_at text not null);
      create table if not exists merchant_settings (tenant_id text primary key references tenants(id), settings_json text not null, updated_at text not null);
      create table if not exists inventory_imports (id text primary key, tenant_id text not null references tenants(id), filename text not null, source text not null, status text not null, row_count integer not null default 0, error text, created_at text not null);
      create table if not exists inventory_observations (id integer primary key autoincrement, import_id text not null references inventory_imports(id), tenant_id text not null references tenants(id), sku text not null, location_id text not null, available integer not null, source_timestamp text not null);
      create index if not exists inventory_imports_tenant_idx on inventory_imports(tenant_id, created_at desc);
      create index if not exists inventory_observations_scope_idx on inventory_observations(tenant_id, sku, location_id, source_timestamp desc);
      create index if not exists cases_tenant_status_idx on cases(tenant_id, status);
      create index if not exists case_events_case_idx on case_events(case_id, occurred_at);
    `);
  }

  ensureTenant(tenantId: string, shopDomain = 'demo.myshopify.com'): void {
    this.db.prepare('insert or ignore into tenants (id, shop_domain, created_at) values (?, ?, ?)').run(tenantId, shopDomain, new Date().toISOString());
  }

  seedDemoCases(tenantId: string): void {
    this.ensureTenant(tenantId);
    const now = new Date().toISOString();
    const rows: Array<[string, string, string, string, number | null, string | null, string]> = [
      ['SG-101', 'SG-01-ATP-DRIFT', 'demo:SG-01:SKU-101:main', 'P1', 118800, 'USD', 'Trail Runner · SKU-101 · Main warehouse'],
      ['SG-102', 'SG-06-OFFER-MISMATCH', 'demo:SG-06:SKU-102:east', 'P2', 34000, 'USD', 'Canvas Pack · SKU-102 · East warehouse'],
      ['SG-103', 'SG-03-NEGATIVE-STOCK', 'demo:SG-03:SKU-103:main', 'P1', null, null, 'Merino Base Layer · SKU-103 · Main warehouse'],
    ];
    const insert = this.db.prepare('insert or ignore into cases (id, tenant_id, rule_id, fingerprint, severity, status, estimated_exposure_minor, currency, version, evidence_json, updated_at) values (?, ?, ?, ?, ?, \'open\', ?, ?, 1, ?, ?)');
    for (const [id, ruleId, fingerprint, severity, exposure, currency, reason] of rows) insert.run(id, tenantId, ruleId, fingerprint, severity, exposure, currency, JSON.stringify({ ruleId, inputs: {}, observedAt: [], reason }), now);
  }

  startScan(tenantId: string): ScanRun {
    this.ensureTenant(tenantId);
    const id = `scan-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const startedAt = new Date().toISOString();
    this.db.prepare('insert into reconciliation_runs (id, tenant_id, status, started_at, discrepancy_count) values (?, ?, \'running\', ?, 0)').run(id, tenantId, startedAt);
    return { id, tenantId, status: 'running', startedAt, completedAt: null, discrepancyCount: 0, error: null };
  }

  completeScan(runId: string, tenantId: string, discrepancyCount: number): ScanRun {
    const completedAt = new Date().toISOString();
    this.db.prepare('update reconciliation_runs set status=\'completed\', completed_at=?, discrepancy_count=? where id=? and tenant_id=?').run(completedAt, discrepancyCount, runId, tenantId);
    return this.getScan(runId, tenantId)!;
  }

  getScan(id: string, tenantId: string): ScanRun | null { return (this.db.prepare('select id, tenant_id as tenantId, status, started_at as startedAt, completed_at as completedAt, discrepancy_count as discrepancyCount, error from reconciliation_runs where id=? and tenant_id=?').get(id, tenantId) as ScanRun | undefined) ?? null; }
  listScans(tenantId: string): ScanRun[] { return this.db.prepare('select id, tenant_id as tenantId, status, started_at as startedAt, completed_at as completedAt, discrepancy_count as discrepancyCount, error from reconciliation_runs where tenant_id=? order by started_at desc').all(tenantId) as unknown as ScanRun[]; }

  saveInventoryImport(tenantId: string, filename: string, source: string, rows: InventoryRow[]): InventoryImport {
    this.ensureTenant(tenantId);
    const id = `import-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const createdAt = new Date().toISOString();
    this.db.exec('begin');
    try {
      this.db.prepare('insert into inventory_imports (id, tenant_id, filename, source, status, row_count, created_at) values (?, ?, ?, ?, \'imported\', ?, ?)').run(id, tenantId, filename, source, rows.length, createdAt);
      const insert = this.db.prepare('insert into inventory_observations (import_id, tenant_id, sku, location_id, available, source_timestamp) values (?, ?, ?, ?, ?, ?)');
      for (const row of rows) insert.run(id, tenantId, row.sku, row.locationId, row.available, row.sourceTimestamp);
      this.db.exec('commit');
    } catch (error) { this.db.exec('rollback'); throw error; }
    return this.getImport(id, tenantId)!;
  }

  getImport(id: string, tenantId: string): InventoryImport | null { return (this.db.prepare('select id, tenant_id as tenantId, filename, source, status, row_count as rowCount, error, created_at as createdAt from inventory_imports where id=? and tenant_id=?').get(id, tenantId) as InventoryImport | undefined) ?? null; }
  listImports(tenantId: string): InventoryImport[] { return this.db.prepare('select id, tenant_id as tenantId, filename, source, status, row_count as rowCount, error, created_at as createdAt from inventory_imports where tenant_id=? order by created_at desc').all(tenantId) as unknown as InventoryImport[]; }
  listInventory(tenantId: string): InventoryRow[] { return this.db.prepare('select sku, location_id as locationId, available, source_timestamp as sourceTimestamp from inventory_observations where tenant_id=? order by source_timestamp desc').all(tenantId) as unknown as InventoryRow[]; }

  getSettings(tenantId: string): MerchantSettings {
    this.ensureTenant(tenantId);
    const row = this.db.prepare('select settings_json as settingsJson, updated_at as updatedAt from merchant_settings where tenant_id=?').get(tenantId) as { settingsJson: string; updatedAt: string } | undefined;
    if (!row) return { atpDriftThreshold: 2, updatedAt: new Date(0).toISOString() };
    const parsed = JSON.parse(row.settingsJson) as { atpDriftThreshold?: unknown };
    return { atpDriftThreshold: Number(parsed.atpDriftThreshold) || 2, updatedAt: row.updatedAt };
  }

  saveSettings(tenantId: string, atpDriftThreshold: number): MerchantSettings {
    this.ensureTenant(tenantId);
    if (!Number.isInteger(atpDriftThreshold) || atpDriftThreshold < 1 || atpDriftThreshold > 100000) throw new Error('INVALID_ATP_DRIFT_THRESHOLD');
    const updatedAt = new Date().toISOString();
    this.db.prepare('insert into merchant_settings (tenant_id, settings_json, updated_at) values (?, ?, ?) on conflict(tenant_id) do update set settings_json=excluded.settings_json, updated_at=excluded.updated_at').run(tenantId, JSON.stringify({ atpDriftThreshold }), updatedAt);
    return { atpDriftThreshold, updatedAt };
  }

  getCase(id: string, tenantId: string): CaseRecord | null {
    const row = this.db.prepare('select id, tenant_id as tenantId, rule_id as ruleId, fingerprint, severity, status, estimated_exposure_minor as estimatedExposureMinor, currency, version, evidence_json as evidenceJson from cases where id=? and tenant_id=?').get(id, tenantId) as (Omit<CaseRecord, 'evidence'> & { evidenceJson: string }) | undefined;
    return row ? { ...row, evidence: JSON.parse(row.evidenceJson) } as CaseRecord : null;
  }

  transitionCase(id: string, tenantId: string, expectedVersion: number, status: CaseRecord['status'], note: string, actorId: string): CaseRecord {
    const current = this.getCase(id, tenantId);
    if (!current) throw new Error('CASE_NOT_FOUND');
    if (current.version !== expectedVersion) throw new Error('CASE_VERSION_CONFLICT');
    if (current.status === 'resolved' && status !== 'open') throw new Error('INVALID_CASE_TRANSITION');
    const nextVersion = current.version + 1;
    const now = new Date().toISOString();
    this.db.exec('begin');
    try {
      this.db.prepare('update cases set status=?, version=?, updated_at=? where id=? and tenant_id=? and version=?').run(status, nextVersion, now, id, tenantId, expectedVersion);
      this.db.prepare('insert into case_events (case_id, actor_id, event_type, note, occurred_at) values (?, ?, ?, ?, ?)').run(id, actorId, 'status_changed', note, now);
      this.db.exec('commit');
    } catch (error) { this.db.exec('rollback'); throw error; }
    return this.getCase(id, tenantId)!;
  }

  addComment(id: string, tenantId: string, note: string, actorId: string): CaseEvent {
    if (!this.getCase(id, tenantId)) throw new Error('CASE_NOT_FOUND');
    const occurredAt = new Date().toISOString();
    const result = this.db.prepare('insert into case_events (case_id, actor_id, event_type, note, occurred_at) values (?, ?, \'comment\', ?, ?)').run(id, actorId, note, occurredAt);
    return { id: Number(result.lastInsertRowid), caseId: id, actorId, eventType: 'comment', note, occurredAt };
  }

  listEvents(id: string, tenantId: string): CaseEvent[] { if (!this.getCase(id, tenantId)) throw new Error('CASE_NOT_FOUND'); return this.db.prepare('select id, case_id as caseId, actor_id as actorId, event_type as eventType, note, occurred_at as occurredAt from case_events where case_id=? order by occurred_at asc').all(id) as unknown as CaseEvent[]; }
}
