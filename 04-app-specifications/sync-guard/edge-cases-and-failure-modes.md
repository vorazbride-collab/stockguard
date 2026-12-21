# SyncGuard — failure modes

| Failure mode | Detection and safe recovery |
| --- | --- |
| 429 / 5xx / timeout | Retry-After or capped jitter; durable page checkpoint; stale when freshness breached; fair schedule. |
| Revoked token | Stop pulls; redact secret; reconnect or export fallback; no stale comparisons. |
| Duplicate event/import | Dedupe provider event + source record/version/hash; stable case and dispatch. |
| Incomplete snapshot | Manifest/cursor incomplete; previous snapshot labeled stale, no inference of zero. |
| Clock skew/out-of-order | Provider revision precedence, source vs arrival time; quarantine conflicts, resnapshot. |
| Currency mismatch | Separate native amounts; no FX conversion without approved basis. |
| Expected filters, partial sync, delayed backfill, clock skew, duplicate delivery, api auth lapse, transform migrations, rate limits, data deletion, partner coverage gaps. | Use YG rule-specific exception and eligibility checks; review aligned authoritative evidence, suppress dependent assertion until fresh corrected inputs, retain health and audit history. |

## App-specific regression fixtures
| Scenario | Test expectation |
| --- | --- |
| Out-of-order events | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Missing record | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Count same but checksum differs | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Schema drift | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Paused sync | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Token revoked | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Old watermark | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Partial export | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |
| Replay | Construct normal and exception comparison, assert only eligible rule triggers, evidence and formula correct, retry keeps one case and no source mutation. |

During outage show degraded coverage, not healthy zero. Backfill by bounded interval with replay reason, preserve original and latest rule version, notifications guarded against storms. Do not reclassify estimate as verified without human evidence. [Operational runbooks](../../08-go-to-market-and-operations/support-escalation-and-runbooks.md).

## Concrete synthetic rule fixtures

Each positive and negative runs through the same canonical fixture harness. Values are synthetic, and where grace is mentioned all other prerequisites are fulfilled. Replay each positive twice; assert one open logical case, immutable evidence and one dispatch (if routed), no business-system mutation.

| Rule | Positive inputs | Expected result | Negative / legitimate boundary |
|---|---|---|---|
| YG-01 | Closed source 12:00, dest 11:20, SLA 15m + grace 5m | 40m lag health and impact only if known | Planned backfill/paused |
| YG-02 | Source keys A B C, dest A B, closed interval, threshold 1 critical key C | C missing, one case | C filtered by approved transform |
| YG-03 | Mirror source A B, dest A B D after tombstone expiry | Unexpected D, unknown impact without cost | Independent permitted D |
| YG-04 | Source A maps to dest A1,A2; expected 1, same $30 transaction | Potential $30 duplicate exposure | Approved one-to-many mapping |
| YG-05 | Mapped price USD 10.00 vs 10.03, one-unit tolerance, 5 units | $0.15 field-level difference | Approved currency rounding within tolerance |
| YG-06 | Same closed keys but canonical field hash differs | Partition mismatch, drilldown; impact unknown | Approved transform produces equal normalized hash |
| YG-07 | Guard-owned 12 DLQ events, baseline 4, threshold max(5,8) | Spike case; exclude already recovered from impact | No observed partner telemetry, cannot claim their DLQ |
| YG-08 | Opt-in heartbeat cadence 10m, last 30m plus grace passed | Heartbeat missing, source unobservable | Pause schedule active |
| YG-09 | Required entity field removed, 20 rows affected | Schema mismatch, quarantine 20 | New optional field accepted |
| YG-10 | Refresh returns nontransient invalid grant | Reauth health, stop connector | Transient 429 retry |
| YG-11 | Oldest queued 40m vs 15m SLA, 3 sustained throttle cycles | Backlog alert; causal attribution constrained | One isolated retry within SLA |
| YG-12 | Revision 7 accepted, arrives revision 6 conflicting | Quarantine stale event, preserve 7 | Same version/hash replay ignored |
| YG-13 | Manifest 100, 95 accepted, final page absent | Partial batch health only | Intentional delta declared and valid |
| YG-14 | Source fulfilled, dest pending past agreed SLA, $100 order | Lifecycle drift; $100 exposure only | Mapped allowed status transition pending within SLA |
| YG-15 | Comparable median 100, observed destination 20, source 100, ≥5 windows | Volume drop, confirm missing-key diff prior to quantification | Both source and dest 20 seasonal |
