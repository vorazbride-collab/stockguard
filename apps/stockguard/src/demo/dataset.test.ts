import { describe, expect, it } from 'vitest';
import { demoDataset, generateDemoDataset } from './dataset.js';

describe('synthetic demo dataset', () => {
  it('has the requested deterministic shape', () => {
    expect(demoDataset.products).toHaveLength(500);
    expect(demoDataset.variants).toHaveLength(1_000);
    expect(demoDataset.locations).toHaveLength(3);
    expect(demoDataset.observations).toHaveLength(1_000 * 3 * 90);
    expect(demoDataset.discrepancyCases).toHaveLength(24);
    expect(demoDataset.syncHistory).toHaveLength(30);
    expect(demoDataset.importHistory).toHaveLength(12);
    expect(demoDataset.notificationHistory).toHaveLength(24);
    expect(demoDataset.financialOutcomes).toHaveLength(12);
  });

  it('repeats exactly for the same seed and changes for a different seed', () => {
    expect(generateDemoDataset(1234)).toEqual(generateDemoDataset(1234));
    expect(generateDemoDataset(1234).variants).not.toEqual(generateDemoDataset(1235).variants);
  });

  it('publishes summary metrics that reconcile with the generated records', () => {
    const { summary } = demoDataset;
    expect(summary.productCount).toBe(demoDataset.products.length);
    expect(summary.variantCount).toBe(demoDataset.variants.length);
    expect(summary.observationCount).toBe(demoDataset.observations.length);
    expect(summary.openCaseCount).toBe(demoDataset.discrepancyCases.filter((item) => item.status === 'open').length);
    expect(summary.totalEstimatedExposureMinor).toBe(
      demoDataset.discrepancyCases.reduce((total, item) => total + item.estimatedExposureMinor, 0),
    );
    expect(summary.totalVerifiedAvoidedLossMinor).toBe(
      demoDataset.financialOutcomes.reduce((total, item) => total + item.avoidedLossMinor, 0),
    );
  });

  it('keeps generated identifiers and references internally consistent', () => {
    const variantIds = new Set(demoDataset.variants.map((item) => item.id));
    const locationIds = new Set(demoDataset.locations.map((item) => item.id));
    const caseIds = new Set(demoDataset.discrepancyCases.map((item) => item.id));
    expect(new Set(demoDataset.products.map((item) => item.id)).size).toBe(500);
    expect(new Set(demoDataset.variants.map((item) => item.sku)).size).toBe(1_000);
    expect(demoDataset.observations.every((item) => variantIds.has(item.variantId) && locationIds.has(item.locationId))).toBe(true);
    expect(demoDataset.financialOutcomes.every((item) => caseIds.has(item.caseId))).toBe(true);
  });
});
