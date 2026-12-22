import type { DiscrepancyCandidate, InventoryObservation, SkuLocationMap } from '../domain/inventory.js';

export type TenantRecord = { id: string; shopDomain: string; createdAt: Date; revokedAt: Date | null };
export type CaseRecord = DiscrepancyCandidate & { id: string; tenantId: string; status: 'open' | 'acknowledged' | 'investigating' | 'snoozed' | 'resolved' | 'false_positive'; version: number };

export interface InventoryRepository {
  saveObservation(observation: InventoryObservation): Promise<void>;
  getLatest(tenantId: string, shopId: string, sku: string, locationId: string): Promise<InventoryObservation[]>;
}

export interface MappingRepository {
  getApproved(tenantId: string, shopId: string, sku: string, locationId: string): Promise<SkuLocationMap | null>;
}

export interface CaseRepository {
  upsertByFingerprint(candidate: DiscrepancyCandidate, tenantId: string): Promise<CaseRecord>;
  transition(id: string, expectedVersion: number, status: CaseRecord['status'], note: string): Promise<CaseRecord>;
}

export const POSTGRES_MIGRATION_BASELINE = `
create extension if not exists pgcrypto;
create table if not exists tenants (
  id uuid primary key,
  shop_domain text not null unique,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create table if not exists inventory_observations (
  id uuid primary key,
  tenant_id uuid not null references tenants(id),
  shop_id text not null,
  sku text not null,
  location_id text not null,
  source text not null,
  state text not null,
  quantity integer not null,
  observed_at timestamptz not null,
  complete boolean not null,
  unique (tenant_id, shop_id, sku, location_id, source, observed_at)
);
create index if not exists inventory_observations_scope_idx on inventory_observations (tenant_id, shop_id, sku, location_id, observed_at desc);
create table if not exists inventory_imports (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  filename text not null,
  source text not null,
  status text not null,
  row_count integer not null default 0,
  error text,
  created_at timestamptz not null default now()
);
create table if not exists reconciliation_runs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  status text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  discrepancy_count integer not null default 0,
  error text
);
create table if not exists cases (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  rule_id text not null,
  fingerprint text not null,
  severity text not null,
  status text not null,
  estimated_exposure_minor bigint,
  currency text,
  version integer not null default 1,
  evidence_json jsonb not null,
  updated_at timestamptz not null default now(),
  unique (tenant_id, fingerprint)
);
create table if not exists case_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases(id),
  actor_id text not null,
  event_type text not null,
  note text not null,
  occurred_at timestamptz not null default now()
);
create table if not exists merchant_settings (
  tenant_id uuid primary key references tenants(id),
  settings_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists shopify_sessions (
  tenant_id uuid primary key references tenants(id),
  shop_domain text not null unique references tenants(shop_domain),
  encrypted_access_token text not null,
  scope text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table tenants enable row level security;
alter table inventory_observations enable row level security;
alter table inventory_imports enable row level security;
alter table reconciliation_runs enable row level security;
alter table cases enable row level security;
alter table case_events enable row level security;
alter table merchant_settings enable row level security;
alter table shopify_sessions enable row level security;
create or replace function stockguard_current_tenant() returns uuid language sql stable as $$
  select nullif(current_setting('app.tenant_id', true), '')::uuid
$$;
drop policy if exists tenants_isolation on tenants;
drop policy if exists inventory_observations_isolation on inventory_observations;
drop policy if exists inventory_imports_isolation on inventory_imports;
drop policy if exists reconciliation_runs_isolation on reconciliation_runs;
drop policy if exists cases_isolation on cases;
drop policy if exists case_events_isolation on case_events;
drop policy if exists merchant_settings_isolation on merchant_settings;
drop policy if exists shopify_sessions_isolation on shopify_sessions;
create policy tenants_isolation on tenants using (id = stockguard_current_tenant());
create policy inventory_observations_isolation on inventory_observations using (tenant_id = stockguard_current_tenant());
create policy inventory_imports_isolation on inventory_imports using (tenant_id = stockguard_current_tenant());
create policy reconciliation_runs_isolation on reconciliation_runs using (tenant_id = stockguard_current_tenant());
create policy cases_isolation on cases using (tenant_id = stockguard_current_tenant());
create policy case_events_isolation on case_events using (case_id in (select id from cases where tenant_id = stockguard_current_tenant()));
create policy merchant_settings_isolation on merchant_settings using (tenant_id = stockguard_current_tenant());
create policy shopify_sessions_isolation on shopify_sessions using (tenant_id = stockguard_current_tenant());
`;
