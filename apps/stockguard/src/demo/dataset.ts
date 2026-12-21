// DEMO ONLY: deterministic synthetic data for local development and screenshots.

export type DemoSource = 'shopify' | 'warehouse' | 'marketplace';
export type DemoSeverity = 'P1' | 'P2' | 'P3';
export type DemoCaseStatus = 'open' | 'investigating' | 'resolved';

export type DemoProduct = {
  id: string;
  title: string;
  handle: string;
  productType: string;
  active: boolean;
};

export type DemoVariant = {
  id: string;
  productId: string;
  sku: string;
  title: string;
  priceMinor: number;
  costMinor: number;
  barcode: string;
};

export type DemoLocation = {
  id: string;
  name: string;
  kind: 'store' | 'warehouse' | '3pl';
};

export type DemoObservation = {
  id: string;
  variantId: string;
  locationId: string;
  observedAt: string;
  source: DemoSource;
  available: number;
  committed: number;
  onHand: number;
  incoming: number;
  complete: boolean;
};

export type DemoDiscrepancyCase = {
  id: string;
  fingerprint: string;
  variantId: string;
  locationId: string;
  detectedAt: string;
  ruleId: 'SG-01-ATP-DRIFT' | 'SG-02-STALE-IMPORT' | 'SG-03-NEGATIVE-STOCK';
  severity: DemoSeverity;
  status: DemoCaseStatus;
  expectedAvailable: number;
  observedAvailable: number;
  deltaUnits: number;
  estimatedExposureMinor: number;
  currency: 'USD';
};

export type DemoSyncEvent = {
  id: string;
  occurredAt: string;
  source: DemoSource;
  status: 'succeeded' | 'partial' | 'failed';
  recordsProcessed: number;
  durationMs: number;
};

export type DemoImportEvent = {
  id: string;
  occurredAt: string;
  filename: string;
  status: 'completed' | 'completed_with_errors' | 'failed';
  rowsImported: number;
  rowsRejected: number;
};

export type DemoNotificationEvent = {
  id: string;
  occurredAt: string;
  caseId: string;
  channel: 'email' | 'slack' | 'in_app';
  status: 'sent' | 'acknowledged' | 'suppressed';
};

export type DemoFinancialOutcome = {
  id: string;
  caseId: string;
  recordedAt: string;
  interventionUnits: number;
  attributableDemandAtRisk: number;
  contributionMarginMinor: number;
  avoidedLossMinor: number;
  approved: boolean;
};

export type DemoSummaryMetrics = {
  productCount: number;
  variantCount: number;
  locationCount: number;
  observationCount: number;
  discrepancyCaseCount: number;
  syncEventCount: number;
  importEventCount: number;
  notificationEventCount: number;
  financialOutcomeCount: number;
  openCaseCount: number;
  totalEstimatedExposureMinor: number;
  totalVerifiedAvoidedLossMinor: number;
};

export type DemoDataset = {
  seed: number;
  generatedAt: string;
  products: DemoProduct[];
  variants: DemoVariant[];
  locations: DemoLocation[];
  observations: DemoObservation[];
  discrepancyCases: DemoDiscrepancyCase[];
  syncHistory: DemoSyncEvent[];
  importHistory: DemoImportEvent[];
  notificationHistory: DemoNotificationEvent[];
  financialOutcomes: DemoFinancialOutcome[];
  summary: DemoSummaryMetrics;
};

const PRODUCT_COUNT = 500;
const VARIANTS_PER_PRODUCT = 2;
const LOCATION_COUNT = 3;
const OBSERVATION_DAYS = 90;
const CASE_COUNT = 24;
const START_DATE = Date.UTC(2025, 0, 1);

function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function isoDay(day: number): string {
  return new Date(START_DATE + day * 86_400_000).toISOString();
}

function integer(random: () => number, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1));
}

function buildProducts(): DemoProduct[] {
  return Array.from({ length: PRODUCT_COUNT }, (_, index) => ({
    id: `demo-product-${String(index + 1).padStart(4, '0')}`,
    title: `Demo Product ${String(index + 1).padStart(4, '0')}`,
    handle: `demo-product-${index + 1}`,
    productType: ['Apparel', 'Home', 'Outdoor', 'Electronics'][index % 4]!,
    active: index % 17 !== 0,
  }));
}

function buildVariants(products: DemoProduct[], random: () => number): DemoVariant[] {
  return products.flatMap((product, productIndex) => Array.from({ length: VARIANTS_PER_PRODUCT }, (_, variantIndex) => {
    const priceMinor = 1800 + integer(random, 0, 220) * 100;
    return {
      id: `demo-variant-${String(productIndex * VARIANTS_PER_PRODUCT + variantIndex + 1).padStart(4, '0')}`,
      productId: product.id,
      sku: `DEMO-${String(productIndex + 1).padStart(4, '0')}-${variantIndex + 1}`,
      title: variantIndex === 0 ? 'Standard' : 'Premium',
      priceMinor,
      costMinor: Math.round(priceMinor * (variantIndex === 0 ? 0.48 : 0.55)),
      barcode: `900000${String(productIndex * VARIANTS_PER_PRODUCT + variantIndex + 1).padStart(6, '0')}`,
    };
  }));
}

function buildLocations(): DemoLocation[] {
  return [
    { id: 'demo-location-001', name: 'Downtown Store', kind: 'store' },
    { id: 'demo-location-002', name: 'East Coast Warehouse', kind: 'warehouse' },
    { id: 'demo-location-003', name: 'West Coast 3PL', kind: '3pl' },
  ];
}

function buildObservations(variants: DemoVariant[], locations: DemoLocation[], random: () => number): DemoObservation[] {
  const observations: DemoObservation[] = [];
  for (let day = 0; day < OBSERVATION_DAYS; day += 1) {
    for (let variantIndex = 0; variantIndex < variants.length; variantIndex += 1) {
      const variant = variants[variantIndex]!;
      for (let locationIndex = 0; locationIndex < locations.length; locationIndex += 1) {
        const location = locations[locationIndex]!;
        const onHand = 18 + ((variantIndex * 7 + locationIndex * 11 + day * 3) % 83);
        const committed = (variantIndex + day + locationIndex) % 9;
        const incoming = (day + variantIndex + locationIndex) % 13 === 0 ? integer(random, 8, 30) : 0;
        const drift = (variantIndex + day + locationIndex) % 41 === 0 ? 3 : 0;
        observations.push({
          id: `demo-observation-${String(observations.length + 1).padStart(7, '0')}`,
          variantId: variant.id,
          locationId: location.id,
          observedAt: isoDay(day),
          source: (locationIndex === 0 ? 'shopify' : locationIndex === 1 ? 'warehouse' : 'marketplace'),
          available: Math.max(0, onHand - committed - drift),
          committed,
          onHand,
          incoming,
          complete: (variantIndex + day + locationIndex) % 29 !== 0,
        });
      }
    }
  }
  return observations;
}

function buildCases(variants: DemoVariant[], locations: DemoLocation[], random: () => number): DemoDiscrepancyCase[] {
  return Array.from({ length: CASE_COUNT }, (_, index) => {
    const variant = variants[(index * 37) % variants.length]!;
    const location = locations[index % locations.length]!;
    const expectedAvailable = 24 + integer(random, 0, 40);
    const deltaUnits = 2 + (index % 7);
    const observedAvailable = Math.max(0, expectedAvailable - deltaUnits);
    const severity: DemoSeverity = index % 9 === 0 ? 'P1' : index % 3 === 0 ? 'P2' : 'P3';
    const status: DemoCaseStatus = index % 5 === 0 ? 'resolved' : index % 4 === 0 ? 'investigating' : 'open';
    const ruleId = index % 7 === 0 ? 'SG-03-NEGATIVE-STOCK' : index % 4 === 0 ? 'SG-02-STALE-IMPORT' : 'SG-01-ATP-DRIFT';
    return {
      id: `demo-case-${String(index + 1).padStart(4, '0')}`,
      fingerprint: `demo:${variant.sku}:${location.id}:${ruleId}`,
      variantId: variant.id,
      locationId: location.id,
      detectedAt: isoDay(OBSERVATION_DAYS - 1 - (index % 12)),
      ruleId,
      severity,
      status,
      expectedAvailable,
      observedAvailable,
      deltaUnits,
      estimatedExposureMinor: deltaUnits * variant.costMinor,
      currency: 'USD',
    };
  });
}

function buildHistory(cases: DemoDiscrepancyCase[], random: () => number): Pick<DemoDataset, 'syncHistory' | 'importHistory' | 'notificationHistory' | 'financialOutcomes'> {
  const syncHistory: DemoSyncEvent[] = Array.from({ length: 30 }, (_, index) => ({
    id: `demo-sync-${String(index + 1).padStart(3, '0')}`,
    occurredAt: isoDay(index * 3),
    source: (index % 3 === 0 ? 'shopify' : index % 3 === 1 ? 'warehouse' : 'marketplace'),
    status: index % 11 === 0 ? 'partial' : 'succeeded',
    recordsProcessed: 900 + integer(random, 0, 300),
    durationMs: 800 + integer(random, 0, 1400),
  }));
  const importHistory: DemoImportEvent[] = Array.from({ length: 12 }, (_, index) => ({
    id: `demo-import-${String(index + 1).padStart(3, '0')}`,
    occurredAt: isoDay(index * 7 + 1),
    filename: `inventory-snapshot-${String(index + 1).padStart(2, '0')}.csv`,
    status: index % 5 === 0 ? 'completed_with_errors' : 'completed',
    rowsImported: 1200 + index * 17,
    rowsRejected: index % 5 === 0 ? 3 + index : 0,
  }));
  const notificationHistory: DemoNotificationEvent[] = cases.map((item, index) => ({
    id: `demo-notification-${String(index + 1).padStart(3, '0')}`,
    occurredAt: item.detectedAt,
    caseId: item.id,
    channel: (index % 3 === 0 ? 'email' : index % 3 === 1 ? 'slack' : 'in_app'),
    status: item.status === 'resolved' ? 'acknowledged' : index % 8 === 0 ? 'suppressed' : 'sent',
  }));
  const financialOutcomes: DemoFinancialOutcome[] = cases.slice(0, 12).map((item, index) => {
    const interventionUnits = index % 4 === 0 ? 0 : Math.min(item.deltaUnits, 2 + (index % 5));
    const attributableDemandAtRisk = item.deltaUnits + (index % 3);
    const contributionMarginMinor = 650 + index * 75;
    return {
      id: `demo-outcome-${String(index + 1).padStart(3, '0')}`,
      caseId: item.id,
      recordedAt: isoDay(OBSERVATION_DAYS + index),
      interventionUnits,
      attributableDemandAtRisk,
      contributionMarginMinor,
      avoidedLossMinor: index % 4 === 0 ? 0 : interventionUnits * contributionMarginMinor,
      approved: index % 4 !== 0,
    };
  });
  return { syncHistory, importHistory, notificationHistory, financialOutcomes };
}

export function generateDemoDataset(seed = 20250301): DemoDataset {
  const random = createRandom(seed);
  const products = buildProducts();
  const variants = buildVariants(products, random);
  const locations = buildLocations();
  const observations = buildObservations(variants, locations, random);
  const discrepancyCases = buildCases(variants, locations, random);
  const history = buildHistory(discrepancyCases, random);
  const summary: DemoSummaryMetrics = {
    productCount: products.length,
    variantCount: variants.length,
    locationCount: locations.length,
    observationCount: observations.length,
    discrepancyCaseCount: discrepancyCases.length,
    syncEventCount: history.syncHistory.length,
    importEventCount: history.importHistory.length,
    notificationEventCount: history.notificationHistory.length,
    financialOutcomeCount: history.financialOutcomes.length,
    openCaseCount: discrepancyCases.filter((item) => item.status === 'open').length,
    totalEstimatedExposureMinor: discrepancyCases.reduce((total, item) => total + item.estimatedExposureMinor, 0),
    totalVerifiedAvoidedLossMinor: history.financialOutcomes.reduce((total, item) => total + item.avoidedLossMinor, 0),
  };
  return { seed, generatedAt: isoDay(OBSERVATION_DAYS), products, variants, locations, observations, discrepancyCases, ...history, summary };
}

// DEMO ONLY: a convenient stable fixture for local consumers.
export const demoDataset = generateDemoDataset();
