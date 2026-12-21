# SyncGuard — integration matrix

Baseline Shopify Admin GraphQL 2026-10, verified documentation 2026-12-21. Pin version and test current schema. Candidate topics must be validated against pinned webhook enum; scopes requiring Shopify approval and merchant staff permission are gates. External API access is not assumed. Cadence is scheduler target, not a vendor SLA.

| Source | Read authorization / scopes | Resource / endpoint / candidate topic | Cadence | Constraints and fallback |
| --- | --- | --- | --- | --- |
| Shopify GraphQL 2026-10 | Entity-specific scopes: read_products/read_inventory/read_locations; read_orders protected approval only if enabled | Product, inventory, order queries; Guard-owned webhook telemetry | Bulk baseline; own webhook wake-ups + scheduled anti-entropy | No access to unrelated apps internal logs, tokens or deliveries. |
| Destination CSV (MVP) | Merchant-authorized export | Source/dest ID, mapped fields, watermark, manifest | Scheduled export; stale degradation | Same closed interval and complete partition. |
| Partner callback | Explicit signed opt-in contract | Heartbeat, counts, errors, watermark, evidence IDs | Partner cadence | No universal coverage claims. |
| ERP/3PL/marketplaces | Provider-specific read scope and contract | Approved endpoints only, state/transform version | Throttled pull or CSV fallback | Verify pagination and quota. |
| GL/returns connectors | Authorized merchant exports or documented partner API | Closed-window counts, mapped refs, state | Daily/hourly within contract | PII minimization and permissions. |
| Guard telemetry | Tenant-bound internal service identity | Own inbox, job, queue outcomes | Immediate health aggregation | No raw payload logs or attribution without evidence. |

**Connector acceptance:** merchant authorization and source terms; documented scopes; real installed or sandbox access; sample normal, retry, pagination, token revoke, malformed row, partial manifest and watermark recovery; map source semantics; confirm enabled rules. Never enable unsupported capability; CSV fallback with known latency.
[Access scopes](https://shopify.dev/docs/api/usage/access-scopes) · [API cost limits](https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits) · [Bulk](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries) · [Protected data](https://shopify.dev/docs/apps/launch/protected-customer-data) · [Shared framework](../../01-shared-platform-architecture/integration-connectors-framework.md).
