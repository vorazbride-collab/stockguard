import type { InventoryObservation } from '../domain/inventory.js';
import type { InventoryRepository } from './contracts.js';

export class MemoryInventoryRepository implements InventoryRepository {
  private readonly rows: InventoryObservation[] = [];

  async saveObservation(observation: InventoryObservation): Promise<void> {
    if (this.rows.some((row) => row.tenantId === observation.tenantId && row.shopId === observation.shopId
      && row.sku === observation.sku && row.locationId === observation.locationId
      && row.source === observation.source && row.observedAt.getTime() === observation.observedAt.getTime())) return;
    this.rows.push(observation);
  }

  async getLatest(tenantId: string, shopId: string, sku: string, locationId: string): Promise<InventoryObservation[]> {
    return this.rows
      .filter((row) => row.tenantId === tenantId && row.shopId === shopId && row.sku === sku && row.locationId === locationId)
      .sort((a, b) => b.observedAt.getTime() - a.observedAt.getTime());
  }
}
