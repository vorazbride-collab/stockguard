import type { CaseRecord } from '../persistence/contracts.js';

export type CaseTransition = { caseId: string; expectedVersion: number; status: CaseRecord['status']; note: string; actorId: string };

export class CaseConflictError extends Error { readonly code = 'CASE_VERSION_CONFLICT'; }

export class InMemoryCaseService {
  private readonly cases = new Map<string, CaseRecord>();
  private readonly activity: Array<CaseTransition & { occurredAt: Date }> = [];

  upsert(caseRecord: CaseRecord): CaseRecord {
    const current = this.cases.get(caseRecord.id ?? caseRecord.fingerprint);
    if (current) return current;
    const id = caseRecord.id ?? caseRecord.fingerprint;
    const stored = { ...caseRecord, id, version: 1 } as CaseRecord;
    this.cases.set(id, stored);
    return stored;
  }

  transition(input: CaseTransition): CaseRecord {
    const current = this.cases.get(input.caseId);
    if (!current) throw new Error('CASE_NOT_FOUND');
    if (current.version !== input.expectedVersion) throw new CaseConflictError('Case changed since it was loaded');
    const next = { ...current, status: input.status, version: current.version + 1 };
    this.cases.set(input.caseId, next);
    this.activity.push({ ...input, occurredAt: new Date() });
    return next;
  }

  listActivity(caseId: string): Array<CaseTransition & { occurredAt: Date }> { return this.activity.filter((item) => item.caseId === caseId); }
}
