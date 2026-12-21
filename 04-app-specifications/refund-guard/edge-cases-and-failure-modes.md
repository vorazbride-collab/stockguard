# RefundGuard — failure modes

| Failure mode | Detection and safe recovery |
| --- | --- |
| 429 / 5xx / timeout | Retry-After or capped jitter; durable page checkpoint; stale when freshness breached; fair schedule. |
| Revoked token | Stop pulls; redact secret; reconnect or export fallback; no stale comparisons. |
| Duplicate event/import | Dedupe provider event + source record/version/hash; stable case and dispatch. |
| Incomplete snapshot | Manifest/cursor incomplete; previous snapshot labeled stale, no inference of zero. |
| Clock skew/out-of-order | Provider revision precedence, source vs arrival time; quarantine conflicts, resnapshot. |
| Currency mismatch | Separate native amounts; no FX conversion without approved basis. |
| Refund-first policy, returnless refunds, exchange credit, partial returns/refunds, split packages, delayed carrier updates, replacements, gift card, chargeback, broken sku mapping. | Use FG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |

## App-specific regression fixtures
| Scenario | Test expectation |
| --- | --- |
| Duplicate refund | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Split tender | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Returned one of two units | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Returnless authorization | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| In transit | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Exchange credit | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Gateway delayed | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Policy changed | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Duplicate rma | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |

During outage show degraded coverage, not healthy zero. Backfill by bounded interval with replay reason, preserve original and latest rule version, notifications guarded against storms. Do not reclassify estimate as verified without human evidence. [Operational runbooks](../../08-go-to-market-and-operations/support-escalation-and-runbooks.md).

## Concrete synthetic rule fixtures

Each positive and negative runs through the same canonical fixture harness. Values are synthetic, and where grace is mentioned all other prerequisites are fulfilled. Replay each positive twice; assert one open logical case, immutable evidence and one dispatch (if routed), no business-system mutation.

| Rule | Positive inputs | Expected result | Negative / legitimate boundary |
|---|---|---|---|
| FG-01 | Successful $79 refund, receipt-required policy, grace expired; no receipt from complete feed | $79 unsubstantiated exposure | Approved returnless refund or in grace |
| FG-02 | Eligible $79, distinct completed refunds $79+$79 | $79 excess P0 | Partial valid $40+$39 |
| FG-03 | Allowed net/tax/shipping $50, refunded $55 | $5 excess | Approved goodwill exception reflected |
| FG-04 | Accepted eligible receipt $40, no refund or credit past SLA | $40 liability not merchant savings | Exchange completed |
| FG-05 | Fulfilled 2 units, refunded 3, eligible unit $30 | $30 excess | Two separate partial refunds total 2 |
| FG-06 | Original gift credit, policy only same tender, cash refund $20 | $20 unexpected tender exposure | Approved exception |
| FG-07 | Eligible $100, cash $100 and store credit $30 | $30 overlap | Credit reversed before reporting |
| FG-08 | Carrier delivered 3 business days ago, no warehouse receipt complete | Item landed value or refund exposure once | Inside 2 business-day SLA |
| FG-09 | Carrier handoff, checkpoint stale beyond agreed SLA, $40 eligible refund | $40 in-transit exposure; not lost proof | Only shipping label created |
| FG-10 | Recorded rejected disposition, issued $60, no override | $60 possible leakage | Authorized goodwill override $60 |
| FG-11 | Confirmed $40 refund, no matched signed statement after cycle | $40 unmatched; link RG05 if authorized | Refund pending |
| FG-12 | RMA 2 units, receiver records 3 accepted, landed unit $10 | $10 stock exposure | Split packages total 2 |
| FG-13 | Principal $100, refund $100 and final dispute debit $100, no credit | $100 overlap | Dispute reversal $100 matched |
| FG-14 | Old policy used although current-at-initiation policy differs | Review, quantify only paid amount beyond approved alternative | Grandfathered rule valid |
| FG-15 | Warehouse export missing site partition | Health only; suppress missing receipt | Complete manifest and aligned watermark |
