# StockGuard — failure modes

| Failure mode | Detection and safe recovery |
| --- | --- |
| 429 / 5xx / timeout | Retry-After or capped jitter; durable page checkpoint; stale when freshness breached; fair schedule. |
| Revoked token | Stop pulls; redact secret; reconnect or export fallback; no stale comparisons. |
| Duplicate event/import | Dedupe provider event + source record/version/hash; stable case and dispatch. |
| Incomplete snapshot | Manifest/cursor incomplete; previous snapshot labeled stale, no inference of zero. |
| Clock skew/out-of-order | Provider revision precedence, source vs arrival time; quarantine conflicts, resnapshot. |
| Currency mismatch | Separate native amounts; no FX conversion without approved basis. |
| State definition mismatch | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |
| Bundles/kit boms | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |
| Duplicate skus | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |
| Reservations | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |
| Oversell preorders | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |
| Split warehouses | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |
| Timezone cutoffs | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |
| Stale source | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |
| Missing stock feeds | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |
| Discontinued items | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |
| Shared pools. | Use SG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |

## App-specific regression fixtures
| Scenario | Test expectation |
| --- | --- |
| Oversell | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Shared pool | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Delayed feed | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Backdated snapshot | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Bogus duplicate sku | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Unit conversion | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Sku rename | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Zero-stock | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Preorder exception | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Bundle mapping | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |

During outage show degraded coverage, not healthy zero. Backfill by bounded interval with replay reason, preserve original and latest rule version, notifications guarded against storms. Do not reclassify estimate as verified without human evidence. [Operational runbooks](../../08-go-to-market-and-operations/support-escalation-and-runbooks.md).

## Concrete synthetic rule fixtures

Each positive and negative runs through the same canonical fixture harness. Values are synthetic, and where grace is mentioned all other prerequisites are fulfilled. Replay each positive twice; assert one open logical case, immutable evidence and one dispatch (if routed), no business-system mutation.

| Rule | Positive inputs | Expected result | Negative / legitimate boundary |
|---|---|---|---|
| SG-01 | Available 12, ATP 5 on two consecutive eligible observations; threshold 2, p=.5, margin $18 | 1 case; delta 7, $63 estimate | On-hand 12 includes commitments; no aligned ATP → waiting |
| SG-02 | Offer 12, ATP 5, buffer 2, forecast 8, margin $18 | 5 risk units, $90 estimate | Merchant-approved preorder excluded |
| SG-03 | Tracked sellable −4, no backorder, margin $10, repeat fresh | 4 risk units, $40 estimate | Backorder allowed → no breach |
| SG-04 | Cadence 15m, grace 10m, last complete 45m ago | Stale health and suspend affected comparisons; unknown if no order data | Last complete 25m ago → inside default window |
| SG-05 | Unmapped East location active with 3 sellable units, setup 2d old | Mapping issue, unquantified | Inactive location excluded |
| SG-06 | Listing offer 9, exclusive allocation 4, forecast 5, margin $12 | 5 excess units, $60 estimated | Mirrored shared offer excluded unless allocation contract |
| SG-07 | Pool ATP 10, exclusive channel allocations 8+6, cancellation cost $3/margin $12 | 4 excess, avoid double count across listing cases | Independent mirrors not exclusive |
| SG-08 | External sku123 maps two active items without bundle mapping | One mapping collision, quarantine, unknown impact | Approved alias maps same canonical item |
| SG-09 | Active nontracked physical item, WMS tracked, recent 2 orders | Tracking mismatch; estimate only with demand and margin | Digital item intentional untracked |
| SG-10 | Prior 100, known movements −10, current 70; abs residual 20; threshold 20 | Boundary no case; current 69 produces residual 21 | Incomplete movement watermark → waiting |
| SG-11 | Allocated ATP 12, listing 3, active offer, forecast 5, margin $8 | 5 opportunity units, $40 opportunity | Channel intentionally paused |
| SG-12 | Component A ATP 8 needs 2, B ATP 9 needs 3, bundle offer 5 | Capacity 3, excess 2; capped by forecast | Unapproved BOM → waiting |
| SG-13 | Accepted receipt 20, no consumption, level increase 13 after 4h | 7 unreflected; impact only demand basis | Movement feed incomplete |
| SG-14 | ATP 8, confirmed demand 6, buffer 5, forecast 4, margin $10 | 3 shortfall, $30 estimated; cluster with SG02 | Planned receipt not accepted; don't add |
| SG-15 | Expected 3 partitions, 2 received; no terminal complete | Health case, dependent rules suspended | All 3, manifest matches → eligible |
