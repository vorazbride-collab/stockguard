export type QuantityState = 'available' | 'committed' | 'on_hand' | 'incoming' | 'unavailable' | 'reserved';
export type SourceKind = 'shopify' | 'warehouse' | 'marketplace';

export type InventoryObservation = {
  tenantId: string;
  shopId: string;
  source: SourceKind;
  externalItemId: string;
  sku: string;
  locationId: string;
  state: QuantityState;
  quantity: number;
  observedAt: Date;
  complete: boolean;
};

export type SkuLocationMap = {
  tenantId: string;
  shopId: string;
  sku: string;
  locationId: string;
  approved: boolean;
  stateBasis: 'available_to_promise';
};

export type RuleEvidence = {
  ruleId: string;
  inputs: Record<string, number | string | boolean>;
  observedAt: string[];
  reason: string;
};

export type DiscrepancyCandidate = {
  ruleId: string;
  fingerprint: string;
  severity: 'P1' | 'P2' | 'P3';
  estimatedExposureMinor: number | null;
  currency: string | null;
  evidence: RuleEvidence;
};
