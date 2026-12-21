import { describe, expect, it } from 'vitest';
import { estimatedExposureMinor, verifiedAvoidedMinor } from './impact.js';
describe('financial impact', () => {
    it('keeps estimated exposure separate from verified outcomes', () => {
        expect(estimatedExposureMinor({ exposureUnits: 5, demandProbability: 0.5, contributionMarginMinor: 1800 })).toBe(4500);
        expect(verifiedAvoidedMinor({ documentedInterventionUnits: 9, attributableDemandAtRisk: 2, contributionMarginMinor: 1800, approved: true })).toBe(3600);
    });
    it('returns unknown exposure when required financial evidence is missing', () => {
        expect(estimatedExposureMinor({ exposureUnits: 5, demandProbability: null, contributionMarginMinor: 1800 })).toBeNull();
        expect(verifiedAvoidedMinor({ documentedInterventionUnits: 9, attributableDemandAtRisk: 2, contributionMarginMinor: 1800, approved: false })).toBe(0);
    });
});
