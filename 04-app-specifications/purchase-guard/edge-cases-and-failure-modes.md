# PurchaseGuard — failure modes

| Failure mode | Detection and safe recovery |
| --- | --- |
| 429 / 5xx / timeout | Retry-After or capped jitter; durable page checkpoint; stale when freshness breached; fair schedule. |
| Revoked token | Stop pulls; redact secret; reconnect or export fallback; no stale comparisons. |
| Duplicate event/import | Dedupe provider event + source record/version/hash; stable case and dispatch. |
| Incomplete snapshot | Manifest/cursor incomplete; previous snapshot labeled stale, no inference of zero. |
| Clock skew/out-of-order | Provider revision precedence, source vs arrival time; quarantine conflicts, resnapshot. |
| Currency mismatch | Separate native amounts; no FX conversion without approved basis. |
| Partial shipment, overdelivery tolerance, revised dates, invoice vs landed cost, moq, pack conversions, closed or cancel po, supplier backorders, late asn, lead-time shifts. | Use PG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |

## App-specific regression fixtures
| Scenario | Test expectation |
| --- | --- |
| Partial delivery | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Revised po | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Over delivery | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Invoice mismatch | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Delayed asn | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Kit uom | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Split shipment | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Cancellation | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Currency mismatch | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |

During outage show degraded coverage, not healthy zero. Backfill by bounded interval with replay reason, preserve original and latest rule version, notifications guarded against storms. Do not reclassify estimate as verified without human evidence. [Operational runbooks](../../08-go-to-market-and-operations/support-escalation-and-runbooks.md).

## Concrete synthetic rule fixtures

Each positive and negative runs through the same canonical fixture harness. Values are synthetic, and where grace is mentioned all other prerequisites are fulfilled. Replay each positive twice; assert one open logical case, immutable evidence and one dispatch (if routed), no business-system mutation.

| Rule | Positive inputs | Expected result | Negative / legitimate boundary |
|---|---|---|---|
| PG-01 | PO 100, accepted 75, canceled 5, due 3 business days ago | 20 open, risk based on shortage probability | Approved due revision in future |
| PG-02 | ASN dispatched 100; accepted 90, no in-transit, past cutoff | 10 short × landed cost | 10 still in documented transit |
| PG-03 | Approved ordered 100, delivered 105, tolerance 2%, unit $8 | 3 above tolerance; excess over ordered 5 tracked, $40 exposure | 101 delivered within tolerance |
| PG-04 | PO line item A, 4 received mapped B under same line, cost $5 | $20 exposure | Approved substitution revision |
| PG-05 | PO unit $8, invoice $9, eligible 10 units | $10 potential overcharge | Tax/freight excluded per cost basis |
| PG-06 | Billed 20, accepted eligible 15, unit $8 | $40 before allowed prepayment | Terms approve staged invoice |
| PG-07 | Receipt 4 units, no PO/line after grace, cost $6 | $24 receipt classification not loss | Approved internal transfer |
| PG-08 | Same supplier invoice reference, distinct duplicate rows $50 | $50 potential duplicate billed | Legitimate distinct lines under invoice |
| PG-09 | ATP 10, daily forecast 6 for three days, next confirmed receipt day 4 | Projected deficit day 2; 8 unmet units by day 3 | Receipt day 2 20 units prevents deficit |
| PG-10 | Trailing lead median 10 days, recent median 14, ≥5 comparable | 4-day deterioration; estimate only with projection | Only 2 recent lines → insufficient |
| PG-11 | Issued PO 30, acknowledgement SLA expired, none | Open commitment case, estimate only supported demand | Supplier contract implicit acknowledgement |
| PG-12 | ASN required by yesterday, no ASN/tracking | Overdue ASN, unquantified if missing value | Optional ASN explicitly exempt |
| PG-13 | Rejected 5 of 20 units, landed $9, confirmed credit $10 | $35 exposure net credit | Inspection hold, not rejected |
| PG-14 | Approved unit cost $8, unapproved revision $9, 20 units | $20 possible cost delta | Approved revised price effective before invoice |
| PG-15 | Scheduled supplier feed incomplete partition | Health only, dependent rules suspended | Manifest complete and fresh |
