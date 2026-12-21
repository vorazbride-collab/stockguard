# Unified alert center

Case list is the source of truth, not email. Filter authorized app/shop only; optional consolidated view across explicitly approved shops with currency separate. Risk cluster groups overlapping inventory/revenue/refund/sync cases; one primary economic contribution, linked secondary evidence. A merchant may see related case only if separate authorization permits.

| Interaction | Behavior |
|---|---|
| Sort | P0→P3 then attributable estimated amount within currency, confidence, age and ID; unknown grouped separately; no cross-currency rank without approved conversion |
| Filter | status, rule, source pair, app, severity, coverage, assigned, age, currency; persist per authorized shop |
| Group | risk cluster + source pair + time window; display case count and primary impact not sum duplicates |
| Snooze | finite until/owner/reason; material severity or new evidence may reopen; critical security not suppressed |
| Bulk | acknowledge/assign eligible cases, show count; no bulk financial verification or source mutation |
| Case detail | side-by-side evidence, mapped grain, native and normalized values, source as-of and formula; timeline, reason, recommendation |
| Resolve | select confirmed corrected, legitimate, false positive, accepted risk; require reason, verify impact by finance reviewer; fresh recheck |
| Notifications | in-app persistent, tier/email/Slack/webhook routing, severity digest rules; delivery failures visible |

Alert fatigue measurement: notifications per active owner/day, duplicate suppression %, action rate, false-positive %, time-to-ack; weekly tuning; approval and rule version stored. Default digest P2, P1 group 15m, P0 immediate, P3 inbox. Portfolio status never implies universal health: show fresh eligible sources/expected and unobservable count. [Alert policy](../01-shared-platform-architecture/alerting-and-notification-system.md).
