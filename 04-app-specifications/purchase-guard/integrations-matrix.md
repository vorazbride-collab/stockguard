# PurchaseGuard — integration matrix

Baseline Shopify Admin GraphQL 2026-10, verified documentation 2026-12-21. Pin version and test current schema. Candidate topics must be validated against pinned webhook enum; scopes requiring Shopify approval and merchant staff permission are gates. External API access is not assumed. Cadence is scheduler target, not a vendor SLA.

| Source | Read authorization / scopes | Resource / endpoint / candidate topic | Cadence | Constraints and fallback |
| --- | --- | --- | --- | --- |
| Shopify GraphQL 2026-10 | read_inventory_purchase_orders and view-PO permission; read_inventory_transfers if needed; read_inventory/read_locations | inventoryPurchaseOrders / inventoryPurchaseOrder, lines/linked transfers; read only | Daily baseline, tier polls; candidate topic only after schema check | Sep 17 2026 read release; no reliance on unstable writes. https://shopify.dev/docs/api/admin-graphql/latest/queries/inventoryPurchaseOrders |
| PO/receipt CSV (MVP) | Merchant-approved upload | Revision ID, line ID, SKU, UOM, ordered qty, due, cost, currency; receipts and disposition | Daily import, manifest | Keep revision history, file fingerprint. |
| ERP NetSuite/Cin7/Katana/Odoo | Merchant-approved purchasing read role; verify exact contract | Approved PO, amendment, receiving, supplier/invoice read/export | Poll 1–6h within quota | No PO mutation, payment or supplier credentials. |
| EDI/ASN provider | Explicit partner/supplier EDI contract | 850 PO, 855 acknowledgment, 856 ASN, 810 invoice from opt-in feed | Message delivery plus daily manifest | EDI version and interchange dedup. |
| Supplier documents optional | Explicit attachment upload or opt-in forwarding | Review-only parsing, approve normalized fields | Manual import | Scan untrusted content; no automatic commitments. |
| Inventory/demand | Reuse authorized StockGuard data | ATP, demand history, accepted receipts | Daily projection/fresh data prerequisite | Uncertain forecasts, no causal loss claims. |

**Connector acceptance:** merchant authorization and source terms; documented scopes; real installed or sandbox access; sample normal, retry, pagination, token revoke, malformed row, partial manifest and watermark recovery; map source semantics; confirm enabled rules. Never enable unsupported capability; CSV fallback with known latency.
[Access scopes](https://shopify.dev/docs/api/usage/access-scopes) · [API cost limits](https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits) · [Bulk](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries) · [Protected data](https://shopify.dev/docs/apps/launch/protected-customer-data) · [Shared framework](../../01-shared-platform-architecture/integration-connectors-framework.md).
