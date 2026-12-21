# RevenueGuard — embedded UI/UX

Use App Home Polaris web components, App Bridge navigation and verified ID tokens; responsive compact original Guard layout, merchant-local time with UTC evidence available.

| Screen | Layout, interaction and acceptance |
| --- | --- |
| Onboarding | Authorize Shopify; select external source, goal, tier and data consent; resumable wizard. Denied source shows export fallback. |
| Setup mapping | Bind processor account, shop entity, transaction ID, order ID, currency and payout/settlement ID. Match bank receipts using exact trace ID where available, then approved amount/date candidates; never auto-approve ambiguous fuzzy ties. Show coverage, 10-row preview, conflicts and explicit approval. |
| Settlement Control | Estimated exposure by currency, verified benefit, open high-impact, fresh coverage; prioritize Unmatched settlements by provider. Example: payout expected USD 10,000 net, bank USD 9,900 after approved posting grace; USD 100 unexplained variance, not confirmed loss. All example data synthetic. |
| Queue | Columns severity, Unmatched settlements by provider, rule, estimate/status, confidence, age, owner. Filter by source, rule, mapped key and currency; grouped cluster. |
| Case detail | Side-by-side expected vs actual native values, normalized state, watermark and source IDs; formula, risk vs verified badge; assign/snooze/review/resolve with evidence. |
| ROI report | Matched settlement amount in currency; unmatched material variance; verified recoveries; median close-case cycle; coverage by gateway/account; precision of flagged anomalies; verified hours saved. Separate verified, estimated, unknown, labor and liability; export reviewed data. |
| Integrations health | Show capability, last successful complete watermark, next attempt, partial/paused/reauth state, reconnect and revoke, no secrets. |
| Settings | Threshold/grace preview, roles, notification frequency, billing, data retention, export/delete. Server gates all actions. |

```text
+--------------------------------------------------------------+
| Settlement Control                          [Source health] |
| Exposure (estimate) | Verified benefit | High cases | Fresh % |
| Filters: period / source / status / currency                  |
| Queue: severity | reference | impact | owner | age            |
| [Evidence detail] [Rule settings] [Export report]             |
+--------------------------------------------------------------+
```

```mermaid
flowchart TD
 A[Authorize] --> M[Map and preview]
 M --> V{Complete eligible coverage?}
 V -->|No| E[Resolve mapping/source]
 E --> M
 V -->|Yes| D[Dashboard]
 D --> Q[Queue and case evidence]
 Q --> R[External human action / approved outcome]
 R --> D
 R --> P[Verified ROI report]
```

P0 immediate, P1 grouped 15 min, P2 daily, P3 inbox. Alert includes rule, safe business ID, freshness, severity, native-currency impact basis or unquantified, owner and deep link; no shopper PII in email/Slack. Suppress duplicate until material change/snooze expiry. Distinguish stale and zero. Keyboard navigation, accessible labels, no color-only status; filters persist. Resolving case doesn't change merchant records. [Alert centre](../../05-frontend-and-ux-architecture/unified-alert-center-spec.md).
