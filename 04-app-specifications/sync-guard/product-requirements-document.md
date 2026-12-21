# SyncGuard — product requirements

**Planning v1.0; discovery-first; read-only.**

| Dimension | Specification |
|---|---|
| Promise | Detect data pipeline drift and silent connector failures using explicitly authorized endpoints. |
| Buyer | Head of ecommerce operations, integrations engineer or integration agency |
| ICP | Multi-system merchants with documented expected sync direction and SLA, multiple approved data endpoints, actionable failures; not a universal app-monitoring product. |
| Main job | Compare source/destination counts, entity-level state and last successful watermark; alert on gaps without inspecting third-party app internals. |
| Canonical entities | ConnectedIntegration, ConnectorCapability, SyncCursor, ExternalSnapshot, EntityObservation, DeliveryReceipt, SyncExpectation, DiscrepancyCase |
| Pilot gate | Two authorized source/destination pairs; simulate missed deliveries and replay, prove one meaningful operational case; ≥95% expected partitions fresh in controlled test. |
| First data | Shopify + approved destination export/API or explicit partner callback; observe Guard own webhook intake |
| Non-goals | No autonomous mutations, guaranteed savings, bookkeeping replacement, formal audit certification or universal access to installed apps. |

## Personas
Merchant admin installs, manages scopes, mapping, billing; ops analyst examines and assigns cases; finance reviewer approves verified impact; agency operator works only in separately delegated shops. Server authorization checks every operation; reviewers cannot grant new permissions.

## Stories and acceptance
| ID | Story | Acceptance criteria |
| --- | --- | --- |
| YG-U01 | Connect | Admin authorizes Shopify + approved destination export/API or explicit partner callback; observe Guard own webhook intake; verify approved scopes, display capability and watermark; denied permission yields export fallback, no case. |
| YG-U02 | Map | Declare entity partitions, direction, allowed transformations, expected distinct keys and coverage. Pair source and destination event-time watermarks; transforms such as rounding and filtering must be versioned. Preview 10 records and require approval; quarantine ambiguity. |
| YG-U03 | Inspect | Show Expected vs observed freshness by source pair, Missing records; pipeline errors; divergent entity values; only eligible fresh complete pairs; Differentiate stale, unobservable, paused, backfilling, partial, auth expired, and healthy. Absence of Guard webhook data is not proof another app failed; only compare authorized observations. |
| YG-U04 | Triage | Operator filters severity, currency, materiality, age and source; case shows expected/actual, source timestamps, impact basis and confidence. |
| YG-U05 | Resolve | Assign, acknowledge, label confirmed/legitimate timing/false-positive; require reason + evidence; optimistic conflict 409; fresh recheck closes or reopens. |
| YG-U06 | ROI | Fresh coverage by source pair; lag p95; attributable missing/duplicate records; checksum mismatch; incident MTTD/MTTR; verified operational impact; false positives. Verified amounts require review and unique economic cluster, estimate shown separately. |
| YG-U07 | Tune | Admin previews threshold and grace effect on prior eligible data; save version audited; P0 security events cannot be silenced. |
| YG-U08 | Offboard | Revoke source; stop jobs; authorized export; tenant deletion per policy. |

## Scope
- Discovery: paid manual pilot, incumbent-unsolved example, sanitize evidence, data feasibility, buyer authority.
- MVP: first source pair, deterministic mapping, first six eligible rule IDs, evidence queue, health, notification and export. Remaining 9 rules gated by input capability and tests.
- V1: all 15 catalog rules individually qualified; review controls, billing and audit. Expansion: ERP/3PL, marketplace, GL and partner app data only with their documented API and merchant authorization; import CSV or opt-in heartbeat only after partner authorization.
- Success: Fresh coverage by source pair; lag p95; attributable missing/duplicate records; checksum mismatch; incident MTTD/MTTR; verified operational impact; false positives. Report denominators and missing coverage. Halt if no paid pilots, current tools solve need, or verified value insufficient.

[Rules](detection-rules-catalog.md) · [Data flow](architecture-and-data-flow.md) · [Integrations](integrations-matrix.md) · [UX](ui-ux-and-alert-flows.md) · [Shared reconciliation](../../01-shared-platform-architecture/reconciliation-engine-core.md).
