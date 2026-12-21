# StockGuard — embedded UI/UX

Use App Home Polaris web components, App Bridge navigation and verified ID tokens; responsive compact original Guard layout, merchant-local time with UTC evidence available.

| Screen | Layout, interaction and acceptance |
| --- | --- |
| Onboarding | Authorize Shopify; select external source, goal, tier and data consent; resumable wizard. Denied source shows export fallback. |
| Setup mapping | Map Shopify inventory item GID to merchant-approved external SKU or item ID, unit of measure, channel listing ID and location group. Compare available-to-promise only with same stock basis and compatible scope; shared stock pools must be netted once. Show coverage, 10-row preview, conflicts and explicit approval. |
| Shopify Inventory Health Monitor | Estimated exposure by currency, verified benefit, open high-impact, fresh coverage; prioritize Inventory mismatch by SKU/location. Example: SKU A-42 at warehouse East, Shopify sellable 12, WMS ATP 5, 2-unit buffer, expected availability 3; 9-unit exposure (not 9 confirmed lost sales). All example data synthetic. |
| Queue | Columns severity, Inventory mismatch by SKU/location, rule, estimate/status, confidence, age, owner. Filter by source, rule, mapped key and currency; grouped cluster. |
| Case detail | Side-by-side expected vs actual native values, normalized state, watermark and source IDs; formula, risk vs verified badge; assign/snooze/review/resolve with evidence. |
| ROI report | Drift incidence per 1,000 eligible SKU-location observations; median and p90 time to acknowledge/resolve; confirmed oversell avoided units; net prevented margin; mapped SKU coverage; fresh coverage; false-positive rate. Separate verified, estimated, unknown, labor and liability; export reviewed data. |
| Integrations health | Show capability, last successful complete watermark, next attempt, partial/paused/reauth state, reconnect and revoke, no secrets. |
| Settings | Threshold/grace preview, roles, notification frequency, billing, data retention, export/delete. Server gates all actions. |

```text
+--------------------------------------------------------------+
| Shopify Inventory Health Monitor            [Source health] |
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
