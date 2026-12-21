import { Pool } from 'pg';
import type { InventoryObservation } from '../domain/inventory.js';
import type { InventoryRepository } from './contracts.js';

export class PostgresInventoryRepository implements InventoryRepository {
  constructor(private readonly pool: Pool) {}

  async saveObservation(observation: InventoryObservation): Promise<void> {
    await this.pool.query(`
      insert into inventory_observations (id, tenant_id, shop_id, sku, location_id, source, state, quantity, observed_at, complete)
      values (gen_random_uuid(), $1::uuid, $2, $3, $4, $5, $6, $7, $8, $9)
      on conflict (tenant_id, shop_id, sku, location_id, source, observed_at) do nothing
    `, [observation.tenantId, observation.shopId, observation.sku, observation.locationId, observation.source, observation.state, observation.quantity, observation.observedAt, observation.complete]);
  }

  async getLatest(tenantId: string, shopId: string, sku: string, locationId: string): Promise<InventoryObservation[]> {
    const result = await this.pool.query(`
      select tenant_id as "tenantId", shop_id as "shopId", sku, location_id as "locationId", source,
             state, quantity, observed_at as "observedAt", complete, sku as "externalItemId"
      from inventory_observations where tenant_id = $1::uuid and shop_id = $2 and sku = $3 and location_id = $4
      order by observed_at desc
    `, [tenantId, shopId, sku, locationId]);
    return result.rows.map((row) => ({ ...row, observedAt: new Date(row.observedAt) })) as InventoryObservation[];
  }
}

export async function createPostgresPool(databaseUrl: string): Promise<Pool> {
  const pool = new Pool({ connectionString: databaseUrl, max: 5 });
  await pool.query('select 1');
  return pool;
}
