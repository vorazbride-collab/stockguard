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
`;
