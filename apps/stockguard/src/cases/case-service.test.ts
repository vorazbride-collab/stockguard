import { describe, expect, it } from 'vitest';
import { CaseConflictError, InMemoryCaseService } from './case-service.js';

describe('case service', () => {
  it('supports lifecycle transitions and rejects stale updates', () => {
    const service = new InMemoryCaseService();
    const created = service.upsert({ id: 'case-1', tenantId: 't', ruleId: 'SG-01', fingerprint: 'fp', severity: 'P1', estimatedExposureMinor: 6300, currency: 'USD', evidence: { ruleId: 'SG-01', inputs: {}, observedAt: [], reason: 'test' }, status: 'open', version: 1 });
    const acknowledged = service.transition({ caseId: created.id, expectedVersion: 1, status: 'acknowledged', note: 'review started', actorId: 'user-1' });
    expect(acknowledged.version).toBe(2);
    expect(() => service.transition({ caseId: created.id, expectedVersion: 1, status: 'resolved', note: 'stale', actorId: 'user-2' })).toThrow(CaseConflictError);
    expect(service.listActivity(created.id)).toHaveLength(1);
  });
});
