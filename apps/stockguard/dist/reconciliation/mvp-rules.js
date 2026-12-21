function candidate(ruleId, base, severity, reason, inputs) {
    return { ruleId, fingerprint: `${base.tenantId}:${base.shopId}:${ruleId}:${base.sku}:${base.locationId}`, severity, estimatedExposureMinor: null, currency: null, evidence: { ruleId, inputs, observedAt: [base.observedAt.toISOString()], reason } };
}
function fresh(base, maxAgeMs = 15 * 60_000) { return base.complete && base.now.getTime() - base.observedAt.getTime() <= maxAgeMs; }
export function evaluateSg02(base) {
    if (!fresh(base))
        return null;
    const exposureUnits = Math.max(0, Math.min(base.shopifySellable, base.demandForecast) - Math.max(0, base.warehouseAtp - base.buffer));
    return exposureUnits > 0 && base.demandForecast > 0 ? candidate('SG-02', base, 'P1', 'Fresh demand and ATP indicate imminent oversell exposure.', { exposureUnits, buffer: base.buffer }) : null;
}
export function evaluateSg03(base) {
    return fresh(base, 10 * 60_000) && base.tracked && !base.backordersAllowed && base.sellable < 0 ? candidate('SG-03', base, 'P2', 'Tracked item has negative sellable inventory without a backorder exception.', { sellable: base.sellable }) : null;
}
export function evaluateSg04(base) {
    const grace = base.graceMs ?? 10 * 60_000;
    const stale = base.now.getTime() - base.observedAt.getTime() > (2 * base.cadenceMs + grace);
    return stale && base.expectedCurrent ? candidate('SG-04', base, 'P1', 'Warehouse snapshot exceeds twice the expected cadence plus grace.', { cadenceMs: base.cadenceMs, graceMs: grace }) : null;
}
export function evaluateSg05(base) {
    return base.activeLocation && !base.mapped && base.sellable > 0 && base.setupAgeMs > 24 * 60 * 60_000 ? candidate('SG-05', base, 'P2', 'Active selling location has sellable inventory without an approved mapping.', { sellable: base.sellable }) : null;
}
export function evaluateSg06(base) {
    if (base.paused || !fresh(base))
        return null;
    const threshold = base.thresholdUnits ?? Math.max(2, Math.ceil(base.allocatedAtp * 0.05));
    const excess = base.listingQuantity - base.allocatedAtp;
    return excess > threshold ? candidate('SG-06', base, 'P1', 'Marketplace offer exceeds allocated ATP beyond the configured threshold.', { excess, threshold }) : null;
}
export function evaluateSg15(base) {
    const incomplete = !base.terminal || !base.checksumValid || base.expectedRows !== base.receivedRows;
    return incomplete ? candidate('SG-15', base, 'P1', 'Inventory snapshot is incomplete; quantities remain ineligible rather than being inferred as zero.', { expectedRows: base.expectedRows, receivedRows: base.receivedRows, terminal: base.terminal, checksumValid: base.checksumValid }) : null;
}
