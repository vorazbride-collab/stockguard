# RevenueGuard — failure modes

| Failure mode | Detection and safe recovery |
| --- | --- |
| 429 / 5xx / timeout | Retry-After or capped jitter; durable page checkpoint; stale when freshness breached; fair schedule. |
| Revoked token | Stop pulls; redact secret; reconnect or export fallback; no stale comparisons. |
| Duplicate event/import | Dedupe provider event + source record/version/hash; stable case and dispatch. |
| Incomplete snapshot | Manifest/cursor incomplete; previous snapshot labeled stale, no inference of zero. |
| Clock skew/out-of-order | Provider revision precedence, source vs arrival time; quarantine conflicts, resnapshot. |
| Currency mismatch | Separate native amounts; no FX conversion without approved basis. |
| Settlement delays, batching, reserve adjustments, payment installments, refunds across month close, multi-currency fx, taxes, partial captures, chargebacks, gift cards, duplicated exports. | Use RG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |

## App-specific regression fixtures
| Scenario | Test expectation |
| --- | --- |
| Split payout | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Refund after close | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Foreign currency | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Matching duplicate amount | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Settlement late | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Bank charge | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Reserve release | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Partial capture | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Duplicate export | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |

During outage show degraded coverage, not healthy zero. Backfill by bounded interval with replay reason, preserve original and latest rule version, notifications guarded against storms. Do not reclassify estimate as verified without human evidence. [Operational runbooks](../../08-go-to-market-and-operations/support-escalation-and-runbooks.md).

## Concrete synthetic rule fixtures

Each positive and negative runs through the same canonical fixture harness. Values are synthetic, and where grace is mentioned all other prerequisites are fulfilled. Replay each positive twice; assert one open logical case, immutable evidence and one dispatch (if routed), no business-system mutation.

| Rule | Positive inputs | Expected result | Negative / legitimate boundary |
|---|---|---|---|
| RG-01 | Due 3 business days ago, expected +$900 net, no provider payout | $900 unreconciled exposure | Provider documented reserve hold |
| RG-02 | Trace matches USD 10,000 payout, bank 9,900, after grace | $100 absolute unexplained variance | Inside posting grace; waiting |
| RG-03 | USD 100 capture, fee terms 2.5%+$0.30, actual $3.10 | $0.30 variance after minor tolerance | Unknown fee schedule → unquantified/hold |
| RG-04 | Authorized $100, successful unique captures $100+$100, one tender | $100 excess P0 | Approved two partial captures $60+$40 |
| RG-05 | Successful refund $40; no signed settlement after cycle+grace | $40 pending reconciliation | Provider pending/failed refund |
| RG-06 | Distinct statement lines repeat same $50 movement in batch, no reversal | $50 duplicate magnitude; one case | Identical replay same line dedup |
| RG-07 | Provider capture $33 with no trusted order after grace | $33 unmatched net if fee zero | Approved unrelated POS transaction |
| RG-08 | Paid order $70, no capture/authorized manual tender after 1 business day | $70 unsupported payable | Cash POS or approved terms |
| RG-09 | Expected tender $120, capture $125 no tips/order edit | $5 signed overvariance | Authorized tip makes expected $125 |
| RG-10 | EUR settlement expected EUR 90 with verified provider rate, actual 88 | EUR 2 difference | Unknown rate no cross-currency variance |
| RG-11 | Opening 0, movements +200, transfers 180, close 0 | $20 clearing residual | Close shows approved timing residual 20 |
| RG-12 | Reserve $200 expected release past due, no credit | $200 tied-up cash | No contractual release date, pending |
| RG-13 | Confirmed won dispute credit $70, only $20 matched after grace | $50 outstanding expected reversal | Dispute still open, no verified credit |
| RG-14 | Installment amount due $80, matched $60 after grace | $20 due unexplained | Future installment not due |
| RG-15 | Manifest expects 50 rows; 49 accepted | Health; all dependent matching held | 50 verified, totals tie → eligible |
