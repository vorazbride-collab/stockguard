import type { DiscrepancyCandidate } from '../domain/inventory.js';

type RuleBase = { tenantId: string; shopId: string; sku: string; locationId: string; now: Date; observedAt: Date; complete: boolean };

function candidate(ruleId: string, base: RuleBase, severity: DiscrepancyCandidate['severity'], reason: string, inputs: Record<string, number | string | boolean>): DiscrepancyCandidate {
  return { ruleId, fingerprint: `${base.tenantId}:${base.shopId}:${ruleId}:${base.sku}:${base.locationId}`, severity, estimatedExposureMinor: null, currency: null, evidence: { ruleId, inputs, observedAt: [base.observedAt.toISOString()], reason } };
}

function fresh(base: RuleBase, maxAgeMs = 15 * 60_000): boolean { return base.complete && base.now.getTime() - base.observedAt.getTime() <= maxAgeMs; }

export function evaluateSg02(base: RuleBase & { shopifySellable: number; warehouseAtp: number; buffer: number; demandForecast: number }): DiscrepancyCandidate | null {
  if (!fresh(base)) return null;
  const exposureUnits = Math.max(0, Math.min(base.shopifySellable, base.demandForecast) - Math.max(0, base.warehouseAtp - base.buffer));
  return exposureUnits > 0 && base.demandForecast > 0 ? candidate('SG-02', base, 'P1', 'Fresh demand and ATP indicate imminent oversell exposure.', { exposureUnits, buffer: base.buffer }) : null;
}

export function evaluateSg03(base: RuleBase & { sellable: number; tracked: boolean; backordersAllowed: boolean }): DiscrepancyCandidate | null {
  return fresh(base, 10 * 60_000) && base.tracked && !base.backordersAllowed && base.sellable < 0 ? candidate('SG-03', base, 'P2', 'Tracked item has negative sellable inventory without a backorder exception.', { sellable: base.sellable }) : null;
}

export function evaluateSg04(base: RuleBase & { cadenceMs: number; expectedCurrent: boolean; graceMs?: number }): DiscrepancyCandidate | null {
  const grace = base.graceMs ?? 10 * 60_000;
  const stale = base.now.getTime() - base.observedAt.getTime() > (2 * base.cadenceMs + grace);
  return stale && base.expectedCurrent ? candidate('SG-04', base, 'P1', 'Warehouse snapshot exceeds twice the expected cadence plus grace.', { cadenceMs: base.cadenceMs, graceMs: grace }) : null;
}

export function evaluateSg05(base: RuleBase & { activeLocation: boolean; sellable: number; mapped: boolean; setupAgeMs: number }): DiscrepancyCandidate | null {
  return base.activeLocation && !base.mapped && base.sellable > 0 && base.setupAgeMs > 24 * 60 * 60_000 ? candidate('SG-05', base, 'P2', 'Active selling location has sellable inventory without an approved mapping.', { sellable: base.sellable }) : null;
}

export function evaluateSg06(base: RuleBase & { listingQuantity: number; allocatedAtp: number; paused: boolean; thresholdUnits?: number }): DiscrepancyCandidate | null {
  if (base.paused || !fresh(base)) return null;
  const threshold = base.thresholdUnits ?? Math.max(2, Math.ceil(base.allocatedAtp * 0.05));
  const excess = base.listingQuantity - base.allocatedAtp;
  return excess > threshold ? candidate('SG-06', base, 'P1', 'Marketplace offer exceeds allocated ATP beyond the configured threshold.', { excess, threshold }) : null;
}

export function evaluateSg15(base: RuleBase & { expectedRows: number; receivedRows: number; terminal: boolean; checksumValid: boolean }): DiscrepancyCandidate | null {
  const incomplete = !base.terminal || !base.checksumValid || base.expectedRows !== base.receivedRows;
  return incomplete ? candidate('SG-15', base, 'P1', 'Inventory snapshot is incomplete; quantities remain ineligible rather than being inferred as zero.', { expectedRows: base.expectedRows, receivedRows: base.receivedRows, terminal: base.terminal, checksumValid: base.checksumValid }) : null;
}

export function evaluateSg07(base: RuleBase & { poolAtp: number; exclusiveAllocations: number; reservationsOutsideAtp: number }): DiscrepancyCandidate | null {
  const excess = base.exclusiveAllocations + base.reservationsOutsideAtp - base.poolAtp;
  return excess > 0 ? candidate('SG-07', base, 'P1', 'Exclusive channel allocations and external reservations exceed the shared pool ATP.', { excess, poolAtp: base.poolAtp }) : null;
}

export function evaluateSg08(base: RuleBase & { activeMappings: number; approvedAlias: boolean }): DiscrepancyCandidate | null {
  return base.activeMappings > 1 && !base.approvedAlias ? candidate('SG-08', base, 'P2', 'One active external identifier maps to multiple distinct items without an approved alias.', { activeMappings: base.activeMappings }) : null;
}

export function evaluateSg09(base: RuleBase & { tracked: boolean; externalTracked: boolean; positiveOrders: number; digitalOrService: boolean }): DiscrepancyCandidate | null {
  return !base.tracked && base.externalTracked && base.positiveOrders > 0 && !base.digitalOrService ? candidate('SG-09', base, 'P2', 'Selling variant is untracked while the external source and orders indicate physical inventory.', { positiveOrders: base.positiveOrders }) : null;
}

export function evaluateSg10(base: RuleBase & { current: number; prior: number; knownNetMovements: number; movementCoverage: boolean }): DiscrepancyCandidate | null {
  if (!base.movementCoverage) return null;
  const unexplained = Math.abs(base.current - base.prior - base.knownNetMovements);
  const threshold = Math.max(10, Math.ceil(Math.abs(base.prior) * 0.2));
  return unexplained > threshold ? candidate('SG-10', base, 'P2', 'Aligned stock movement coverage leaves an unexplained quantity swing.', { unexplained, threshold }) : null;
}

export function evaluateSg11(base: RuleBase & { allocatedAtp: number; channelSellable: number; demandForecast: number; active: boolean; thresholdUnits?: number }): DiscrepancyCandidate | null {
  if (!base.active) return null;
  const underlisted = Math.max(0, base.allocatedAtp - base.channelSellable);
  const threshold = base.thresholdUnits ?? Math.max(2, Math.ceil(base.allocatedAtp * 0.05));
  return underlisted > threshold ? candidate('SG-11', base, 'P2', 'Active channel offer lists less stock than allocated ATP beyond the threshold.', { underlisted, threshold, demandForecast: base.demandForecast }) : null;
}

export function evaluateSg12(base: RuleBase & { offerQuantity: number; componentAtp: number[]; componentUnits: number[]; approvedBom: boolean }): DiscrepancyCandidate | null {
  if (!base.approvedBom || base.componentAtp.length === 0 || base.componentAtp.length !== base.componentUnits.length || base.componentUnits.some((units) => units <= 0)) return null;
  const capacity = Math.min(...base.componentAtp.map((atp, index) => Math.floor(atp / (base.componentUnits[index] ?? 1))));
  return base.offerQuantity > capacity ? candidate('SG-12', base, 'P1', 'Approved bundle offer exceeds the capacity of at least one component.', { offerQuantity: base.offerQuantity, capacity }) : null;
}

export function evaluateSg13(base: RuleBase & { receiptQuantity: number; observedIncrease: number; consumption: number; graceElapsed: boolean; movementCoverage: boolean }): DiscrepancyCandidate | null {
  const variance = base.receiptQuantity - (base.observedIncrease + base.consumption);
  return base.graceElapsed && base.movementCoverage && variance > 0 ? candidate('SG-13', base, 'P2', 'Accepted receipt quantity is not reflected after the configured grace period.', { variance }) : null;
}

export function evaluateSg14(base: RuleBase & { atp: number; confirmedDemand: number; safetyStock: number }): DiscrepancyCandidate | null {
  const shortfall = base.safetyStock - (base.atp - base.confirmedDemand);
  return shortfall > 0 ? candidate('SG-14', base, 'P2', 'ATP after confirmed demand is below the configured safety stock.', { shortfall, safetyStock: base.safetyStock }) : null;
}
