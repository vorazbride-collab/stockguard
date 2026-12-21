import { describe, expect, it } from 'vitest';
import { MemoryInventoryRepository } from './memory.js';
import type { InventoryObservation } from '../domain/inventory.js';

function row(tenantId: string): InventoryObservation {
  return { tenantId, shopId: 'shop', source: 'warehouse', externalItemId: 'x', sku: 'sku', locationId: 'loc', state: 'available', quantity: 1, observedAt: new Date('2026-12-21T12:00:00Z'), complete: true };
}

describe('tenant-scoped memory repository', () => {
  it('deduplicates idempotent observations and isolates tenants', async () => {
    const repo = new MemoryInventoryRepository();
    await repo.saveObservation(row('tenant-a'));
    await repo.saveObservation(row('tenant-a'));
    await repo.saveObservation(row('tenant-b'));
    expect((await repo.getLatest('tenant-a', 'shop', 'sku', 'loc')).length).toBe(1);
    expect((await repo.getLatest('tenant-b', 'shop', 'sku', 'loc')).length).toBe(1);
    expect((await repo.getLatest('tenant-c', 'shop', 'sku', 'loc')).length).toBe(0);
  });
});
