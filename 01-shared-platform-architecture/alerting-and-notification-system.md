# Alerting and notification system

| Severity | Criteria | Delivery | Default target after eligible detection |
|---|---|---|---|
| P0 | Confirmed critical high-risk duplicate or security incident; human review | In-app + configured immediate email/Slack; incident escalation | within 2 min p95 |
| P1 | Actionable material operational discrepancy or degraded critical source | Group by cluster within 15 min, route owner; email/Slack plan | 15 min |
| P2 | Moderate variance / review or setup issue | Daily digest and inbox | next daily digest |
| P3 | Informational health, low materiality | Inbox only unless subscribed digest | daily |

Every notification carries case ID, rule version, safe reference, severity, timestamp, freshness/coverage, estimated native-currency exposure or "unquantified", confidence, owner, link. No customer identity, raw payment/bank or sensitive line data outside app. Channels: in-app persistent inbox; transactional email with verified recipients; Slack installation and channel scope; signed outbound webhook with merchant-configured HTTPS endpoint (SSRF allowlist, DNS/IP checks); no generic arbitrary URLs.

Dedup key case_id, occurrence/revision, channel, recipient, policy version. Atomic case/outbox; dispatch claim lease, provider idempotency if supported, retry transient with jitter, record uncertain outcomes and avoid blindly re-sending critical notifications. Group alerts by risk cluster/source and grace; snooze until time/Risk material change; P0 security never silently suppressed. Quiet hours merchant timezone, exempt critical with explicit consent. Notification failure creates health/ops event, does not erase case.

| Test | Pass |
|---|---|
| 100 duplicate events | One case and one logical dispatch per configured route; retries distinguish attempts |
| Severity changes after snooze | Record policy; qualifying escalation delivered, ordinary duplicates held |
| Channel revoked | Stop sending, in-app case remains, health action visible |
| Financial unknown | Text explicitly unquantified; no USD zero or recovered claim |

[Unified alert center](../05-frontend-and-ux-architecture/unified-alert-center-spec.md) · [Event schemas](../02-data-architecture/event-bus-and-webhook-schemas.md).
