import type { DiscrepancyCandidate, InventoryObservation, SkuLocationMap } from '../domain/inventory.js';

const MAX_WATERMARK_AGE_MS = 15 * 60 * 1000;

export type AtpDriftInput = {
  now: Date;
  shopify: InventoryObservation[];
  warehouse: InventoryObservation[];
  mapping: SkuLocationMap;
  thresholdUnits?: number;
  unitContributionMarginMinor?: number;
  demandProbability?: number;
  currency?: string;
};

export function evaluateSg01(input: AtpDriftInput): DiscrepancyCandidate | null {
  if (!input.mapping.approved || input.mapping.stateBasis !== 'available_to_promise') return null;
  const shopify = latestEligible(input.shopify, input.now, input.mapping);
  const warehouse = latestEligible(input.warehouse, input.now, input.mapping);
  if (!shopify || !warehouse) return null;

  const delta = shopify.quantity - warehouse.quantity;
  const defaultThreshold = Math.max(2, Math.ceil(Math.max(Math.abs(shopify.quantity), Math.abs(warehouse.quantity)) * 0.05));
  const threshold = input.thresholdUnits ?? defaultThreshold;
  if (Math.abs(delta) <= threshold) return null;

  const margin = input.unitContributionMarginMinor;
  const probability = input.demandProbability;
  const estimatedExposureMinor = margin === undefined || probability === undefined || delta <= 0
    ? null
    : Math.round(delta * margin * probability);

  return {
    ruleId: 'SG-01',
    fingerprint: `${input.mapping.tenantId}:${input.mapping.shopId}:SG-01:${input.mapping.sku}:${input.mapping.locationId}`,
    severity: 'P1',
    estimatedExposureMinor,
    currency: estimatedExposureMinor === null ? null : input.currency ?? null,
    evidence: {
      ruleId: 'SG-01',
      inputs: { shopifyAvailable: shopify.quantity, warehouseAtp: warehouse.quantity, delta, threshold },
      observedAt: [shopify.observedAt.toISOString(), warehouse.observedAt.toISOString()],
      reason: 'Fresh, complete, approved ATP observations exceed the configured drift threshold.'
    }
  };
}

function latestEligible(
  observations: InventoryObservation[],
  now: Date,
  mapping: SkuLocationMap
): InventoryObservation | null {
  return observations
    .filter((observation) => observation.tenantId === mapping.tenantId
      && observation.shopId === mapping.shopId
      && observation.sku === mapping.sku
      && observation.locationId === mapping.locationId
      && observation.state === 'available'
      && observation.complete
      && now.getTime() - observation.observedAt.getTime() <= MAX_WATERMARK_AGE_MS)
    .sort((a, b) => b.observedAt.getTime() - a.observedAt.getTime())[0] ?? null;
}
