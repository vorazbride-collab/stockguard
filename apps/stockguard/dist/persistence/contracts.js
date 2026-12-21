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
