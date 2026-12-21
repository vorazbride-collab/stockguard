# Reconciliation engine core

Rule evaluation is deterministic against versioned source snapshots, mapping and configuration. Never compare stale or incomplete record sets as though absent rows mean zero.

| Pipeline | Requirements |
|---|---|
| Acquire | Close each source partition at watermark, immutable ExternalSnapshot manifest and observation references; partial not eligible |
| Map | Exact provider ID/shop/entity, approved SKU/location/UOM/currency; fuzzy candidates only advisory, no automatic factual join |
| Align | Compare same business grain, state, native currency, complete interval, compatible cutoff; freshness and grace |
| Diff | Versioned deterministic rules, bounded numeric tolerances, source authority by field, signed delta |
| Score | P0–P3, evidence confidence (exact/reviewed/tentative/insufficient), impact type and estimated range with assumptions |
| Persist | Unique open case fingerprint, append CaseEvidence, link economic cluster, optimistic revision and outbox transaction |
| Resolve | Assign, acknowledge, investigate, classify, human external action, recheck; no financial mutation. Reopen only new evidence/uncleared breach. |

```mermaid
stateDiagram-v2
 [*] --> waiting_data
 waiting_data --> eligible: complete and fresh
 eligible --> no_case: within threshold
 eligible --> open: rule breach
 open --> acknowledged
 acknowledged --> investigating
 investigating --> resolved: verified correction or reviewed reason
 investigating --> false_positive: merchant adjudication
 investigating --> snoozed: policy + until
 snoozed --> open: material change or expiry
 resolved --> open: new qualifying observation
 false_positive --> open: reviewed new evidence/version
```

## Identity, amount and confidence
Case fingerprint = hash(tenant + shop + app + rule family + source pair + canonical business key + partition grain); use stable occurrence window if independent repeated event legitimately new. Separate fingerprint from evidence revisions; unique open case under concurrent upserts. Economic cluster dedup overlaps across rules and authorized apps, ranked primary contribution; do not aggregate one payout and its same refund. Decimal money or integer minor units with ISO currency/exponent; amount unknown must be null not zero. Approved FX for conversion and date, never default. Time datetime UTC + raw timezone, local business cutoff configured.

## Run contract
Record run ID, connector/input snapshot IDs, mapping version, rule version, watermark, eligible/ineligible counts, triggers, duration and failure reason. Work queue leases with fencing; no long database transaction for external calls. Rule result persists in bounded transaction; replay idempotent, does not resend except materially new case. Rule version change re-evaluates historical sample in preview; no silent reclassification of old verified outcomes. Explain calculation inputs per case and merchant action.

[Event contract](../02-data-architecture/event-bus-and-webhook-schemas.md) · [Idempotency](../02-data-architecture/audit-log-and-idempotency-spec.md).
