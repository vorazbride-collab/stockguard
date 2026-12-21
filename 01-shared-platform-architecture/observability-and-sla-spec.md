# Observability and service-level objectives

Internal proposed targets, not contractual SLA until measurement and staffed coverage. Provider freshness separately reported; a third-party outage is not counted as an eligible comparison. Measure per tenant/source and aggregate without sensitive identifiers.

| SLI | Definition | MVP target |
|---|---|---|
| Embedded API availability | authorized valid requests returning expected success / eligible requests | 99.5% monthly; exclude invalid client requests |
| UI latency | p95 dashboard API for cached scoped read model | < 1.5 s |
| Webhook acceptance | verified delivery durably persisted / eligible received | ≥99.9%, p95 < 1s, under provider timeout |
| Job lag | now − oldest eligible queued_at | p95 < 5 min, no starvation across tenants |
| Reconciliation | eligible snapshot ready → committed run | p95 < 10 min for ≤2,500 keys |
| Alert | eligible committed case → dispatch attempt | P0 p95 ≤2m; P1 ≤15m |
| Source coverage | fresh complete mapped keys / expected | ≥95% pilot; unknown denominator separately |
| Recovery | disaster restore RPO and RTO | RPO ≤15m; RTO ≤4h in tested exercise |

Trace request/job/run/case through correlation ID, tenant pseudo-ID, integration ID, app, rule version; never raw webhooks/customer details, tokens or full financial data. Metrics queue age/throughput/retry/DLQ, scope auth failures, rate-limit cost, stale counts, partial files, data rejection, matching coverage, alert suppression, case counts and provider errors. Structured logs with retention 30 days, sampling and alert thresholds; restricted logs. Synthetic health checks use synthetic data.

Incident alerts: queue age > target two intervals, DLQ spike, isolation breach immediate, successful webhook rate drop, stale source exceeding twice cadence. Circuit breakers for provider outages, fair queues; merchant status clear (healthy/degraded/reauth/partial/unobservable). On restore, re-run interval and validate no duplicate cases. Backups encrypted, restore isolate and reapply deletion ledger before exposure. [Runbooks](../08-go-to-market-and-operations/support-escalation-and-runbooks.md).
