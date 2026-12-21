export type ExposureInput = {
  exposureUnits: number;
  demandProbability: number | null;
  contributionMarginMinor: number | null;
};

export type VerifiedOutcomeInput = {
  documentedInterventionUnits: number;
  attributableDemandAtRisk: number;
  contributionMarginMinor: number;
  approved: boolean;
};

export function estimatedExposureMinor(input: ExposureInput): number | null {
  if (!Number.isInteger(input.exposureUnits) || input.exposureUnits < 0) throw new Error('exposureUnits must be a non-negative integer');
  if (input.demandProbability === null || input.contributionMarginMinor === null) return null;
  if (input.demandProbability < 0 || input.demandProbability > 1 || input.contributionMarginMinor < 0) throw new Error('financial inputs are out of range');
  return Math.round(input.exposureUnits * input.demandProbability * input.contributionMarginMinor);
}

export function verifiedAvoidedMinor(input: VerifiedOutcomeInput): number {
  if (!input.approved) return 0;
  const units = Math.min(Math.max(0, input.documentedInterventionUnits), Math.max(0, input.attributableDemandAtRisk));
  return Math.round(units * Math.max(0, input.contributionMarginMinor));
}
