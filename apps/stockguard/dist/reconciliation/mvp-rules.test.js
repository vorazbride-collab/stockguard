import { describe, expect, it } from 'vitest';
import { evaluateSg02, evaluateSg03, evaluateSg04, evaluateSg05, evaluateSg06, evaluateSg15 } from './mvp-rules.js';
const now = new Date('2026-12-21T12:00:00Z');
const base = { tenantId: 't', shopId: 's', sku: 'sku', locationId: 'loc', now, observedAt: new Date('2026-12-21T11:55:00Z'), complete: true };
describe('StockGuard MVP rules', () => {
    it('evaluates SG-02 and SG-03 with their exception controls', () => {
        expect(evaluateSg02({ ...base, shopifySellable: 12, warehouseAtp: 5, buffer: 2, demandForecast: 8 })?.ruleId).toBe('SG-02');
        expect(evaluateSg03({ ...base, sellable: -1, tracked: true, backordersAllowed: false })?.ruleId).toBe('SG-03');
        expect(evaluateSg03({ ...base, sellable: -1, tracked: true, backordersAllowed: true })).toBeNull();
    });
    it('detects stale, unmapped and marketplace mismatch states', () => {
        expect(evaluateSg04({ ...base, observedAt: new Date('2026-12-21T10:00:00Z'), cadenceMs: 30 * 60_000, expectedCurrent: true })?.ruleId).toBe('SG-04');
        expect(evaluateSg05({ ...base, activeLocation: true, mapped: false, sellable: 4, setupAgeMs: 25 * 60 * 60_000 })?.ruleId).toBe('SG-05');
        expect(evaluateSg06({ ...base, listingQuantity: 20, allocatedAtp: 10, paused: false })?.ruleId).toBe('SG-06');
    });
    it('keeps incomplete snapshots ineligible', () => {
        expect(evaluateSg15({ ...base, expectedRows: 10, receivedRows: 9, terminal: true, checksumValid: true })?.ruleId).toBe('SG-15');
        expect(evaluateSg15({ ...base, expectedRows: 10, receivedRows: 10, terminal: true, checksumValid: true })).toBeNull();
    });
});
