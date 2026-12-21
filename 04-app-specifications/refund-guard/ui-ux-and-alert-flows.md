# RefundGuard — embedded UI/UX

Use App Home Polaris web components, App Bridge navigation and verified ID tokens; responsive compact original Guard layout, merchant-local time with UTC evidence available.

| Screen | Layout, interaction and acceptance |
| --- | --- |
| Onboarding | Authorize Shopify; select external source, goal, tier and data consent; resumable wizard. Denied source shows export fallback. |
| Setup mapping | Join return/RMA ID, order line ID, SKU, quantity, receipt disposition and capture/refund references; support exchanges, multiple RMA lines and post-refund policy exception codes. Show coverage, 10-row preview, conflicts and explicit approval. |
| Returns & Refund Control | Estimated exposure by currency, verified benefit, open high-impact, fresh coverage; prioritize Refunds awaiting valid receipt evidence. Example: USD 79 refund issued and no receipt after merchant policy grace; carrier delivered yesterday, warehouse cutover in two days: pending rather than loss. All example data synthetic. |
| Queue | Columns severity, Refunds awaiting valid receipt evidence, rule, estimate/status, confidence, age, owner. Filter by source, rule, mapped key and currency; grouped cluster. |
| Case detail | Side-by-side expected vs actual native values, normalized state, watermark and source IDs; formula, risk vs verified badge; assign/snooze/review/resolve with evidence. |
| ROI report | Receipt match coverage; refund accuracy; disputed case precision; recovered or avoided duplicate refunds verified; policy exception rate; resolution time. Separate verified, estimated, unknown, labor and liability; export reviewed data. |
| Integrations health | Show capability, last successful complete watermark, next attempt, partial/paused/reauth state, reconnect and revoke, no secrets. |
| Settings | Threshold/grace preview, roles, notification frequency, billing, data retention, export/delete. Server gates all actions. |

```text
+--------------------------------------------------------------+
| Returns & Refund Control                    [Source health] |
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
