# PurchaseGuard — embedded UI/UX

Use App Home Polaris web components, App Bridge navigation and verified ID tokens; responsive compact original Guard layout, merchant-local time with UTC evidence available.

| Screen | Layout, interaction and acceptance |
| --- | --- |
| Onboarding | Authorize Shopify; select external source, goal, tier and data consent; resumable wizard. Denied source shows export fallback. |
| Setup mapping | Map supplier identifiers, PO revisions, line IDs, destination locations, SKUs, pack unit conversion and approved contract currency; preserve amendment history. Show coverage, 10-row preview, conflicts and explicit approval. |
| Supplier & Receiving Control | Estimated exposure by currency, verified benefit, open high-impact, fresh coverage; prioritize Late / short purchase order lines. Example: PO-102 promises 120 units; 90 accepted, 10 rejected and 20 outstanding after tolerance window. 30 units open for investigation. All example data synthetic. |
| Queue | Columns severity, Late / short purchase order lines, rule, estimate/status, confidence, age, owner. Filter by source, rule, mapped key and currency; grouped cluster. |
| Case detail | Side-by-side expected vs actual native values, normalized state, watermark and source IDs; formula, risk vs verified badge; assign/snooze/review/resolve with evidence. |
| ROI report | On-time in-full receipt rate; short-receipt value; price variance verified; expected shortage margin; exception resolution time; supplier coverage; confirmed savings. Separate verified, estimated, unknown, labor and liability; export reviewed data. |
| Integrations health | Show capability, last successful complete watermark, next attempt, partial/paused/reauth state, reconnect and revoke, no secrets. |
| Settings | Threshold/grace preview, roles, notification frequency, billing, data retention, export/delete. Server gates all actions. |

```text
+--------------------------------------------------------------+
| Supplier & Receiving Control                [Source health] |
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
