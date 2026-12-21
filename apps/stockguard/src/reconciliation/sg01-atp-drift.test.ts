import { describe, expect, it } from 'vitest';
import { evaluateSg01 } from './sg01-atp-drift.js';
import type { InventoryObservation, SkuLocationMap } from '../domain/inventory.js';

const now = new Date('2026-12-21T12:00:00.000Z');
const mapping: SkuLocationMap = { tenantId: 't1', shopId: 's1', sku: 'SKU-1', locationId: 'loc-1', approved: true, stateBasis: 'available_to_promise' };
function observation(source: InventoryObservation['source'], quantity: number, minutesAgo = 5): InventoryObservation {
  return { tenantId: 't1', shopId: 's1', source, externalItemId: source, sku: 'SKU-1', locationId: 'loc-1', state: 'available', quantity, observedAt: new Date(now.getTime() - minutesAgo * 60_000), complete: true };
}

describe('SG-01 ATP drift', () => {
  it('matches the blueprint fixture and calculates estimated exposure', () => {
    const result = evaluateSg01({ now, shopify: [observation('shopify', 12)], warehouse: [observation('warehouse', 5)], mapping, unitContributionMarginMinor: 1800, demandProbability: 0.5, currency: 'USD' });
    expect(result?.ruleId).toBe('SG-01');
    expect(result?.estimatedExposureMinor).toBe(6300);
  });

  it('does not compare stale or incomplete observations', () => {
    expect(evaluateSg01({ now, shopify: [observation('shopify', 12, 16)], warehouse: [observation('warehouse', 5)], mapping })).toBeNull();
    const incomplete = { ...observation('shopify', 12), complete: false };
    expect(evaluateSg01({ now, shopify: [incomplete], warehouse: [observation('warehouse', 5)], mapping })).toBeNull();
  });

  it('does not flag the equality boundary or unapproved mappings', () => {
    expect(evaluateSg01({ now, shopify: [observation('shopify', 7)], warehouse: [observation('warehouse', 5)], mapping })).toBeNull();
    expect(evaluateSg01({ now, shopify: [observation('shopify', 12)], warehouse: [observation('warehouse', 5)], mapping: { ...mapping, approved: false } })).toBeNull();
  });
});
