# RefundGuard — integration matrix

Baseline Shopify Admin GraphQL 2026-10, verified documentation 2026-12-21. Pin version and test current schema. Candidate topics must be validated against pinned webhook enum; scopes requiring Shopify approval and merchant staff permission are gates. External API access is not assumed. Cadence is scheduler target, not a vendor SLA.

| Source | Read authorization / scopes | Resource / endpoint / candidate topic | Cadence | Constraints and fallback |
| --- | --- | --- | --- | --- |
| Shopify GraphQL 2026-10 | read_orders + protected data approval; read_returns if needed/granted; read_all_orders approval separately | Order refunds, return/RMA, fulfillment evidence; candidate REFUNDS_CREATE/ORDERS_UPDATED/return topics | Bulk baseline; webhook wake-up + scheduled comparison | Minimize customer/order fields; no shopper data in notification. |
| Warehouse RMA/receipt CSV | Merchant approved file | RMA/line ID, accepted qty/condition/location/time | Daily or tier cadence if feed supports | Missing file is unknown, not missing receipt. |
| Loop / ReturnGO / AfterShip | Authorized partner API or customer export | RMA/status, exchanges, refund refs, policy/version | Scheduled export or approved callback | No third-party internal visibility. |
| Carrier | Merchant-authorized tracking read | Shipment ID, checkpoint, proof metadata | 4–24h according to quota | Carrier delivered != warehouse accepted. |
| Payment / credit ledger | Approved payment read/export only | Refund/reversal/dispute/credit refs and signed amounts | Daily closed statement | Native currency/tender; link RevenueGuard cluster. |
| WMS/ERP later | Read-only receipt/disposition access verified | Warehouse receiving/inspection event ID | 30–120 min target; CSV fallback | Split packages, warehouse cutoffs. |

**Connector acceptance:** merchant authorization and source terms; documented scopes; real installed or sandbox access; sample normal, retry, pagination, token revoke, malformed row, partial manifest and watermark recovery; map source semantics; confirm enabled rules. Never enable unsupported capability; CSV fallback with known latency.
[Access scopes](https://shopify.dev/docs/api/usage/access-scopes) · [API cost limits](https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits) · [Bulk](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries) · [Protected data](https://shopify.dev/docs/apps/launch/protected-customer-data) · [Shared framework](../../01-shared-platform-architecture/integration-connectors-framework.md).
