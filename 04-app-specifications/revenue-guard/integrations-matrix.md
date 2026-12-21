# RevenueGuard — integration matrix

Baseline Shopify Admin GraphQL 2026-10, verified documentation 2026-12-21. Pin version and test current schema. Candidate topics must be validated against pinned webhook enum; scopes requiring Shopify approval and merchant staff permission are gates. External API access is not assumed. Cadence is scheduler target, not a vendor SLA.

| Source | Read authorization / scopes | Resource / endpoint / candidate topic | Cadence | Constraints and fallback |
| --- | --- | --- | --- | --- |
| Shopify GraphQL 2026-10 | read_orders + protected data approval; read_all_orders only separately approved; applicable read_shopify_payments_payouts/read_shopify_payments if approved; user view_payouts | Order transactions, ShopifyPaymentsBalanceTransaction, ShopifyPaymentsPayout; candidate ORDERS_UPDATED/REFUNDS_CREATE | Daily/6h/1h target, closed-period pagination; bulk only supported query | Payout access restricted; CSV fallback, no bank login. |
| Bank/GL CSV | Merchant-authorized masked account exports | Deposit trace, posted date, currency, signed net; clearing account exports | Daily or month close manifest | Bank posted vs settlement date; no payment initiation. |
| Stripe later | Authorized restricted read or Connect where permitted | Balance transaction, payout, charge/refund report; API spike | Hourly/daily when permitted | Account-level scope; no raw card data or capture. |
| PayPal later | Merchant reporting access, specific reporting scope verified | Transaction search reports; GET /v1/reporting/get-balance-net-summary where eligible | Daily closed window, statement lag | Native currencies; https://developer.paypal.com/api/transaction-search/v1/accounting-balancenetsummary-get/ |
| Square later | Seller authorized read scope per Payouts API | GET /v2/payouts and payout entries | Daily/hourly per contract | Bank destination minimized; https://developer.squareup.com/reference/square/payouts-api |
| BNPL / Razorpay / other GL | Provider-specific partner approval or merchant export | Transaction, settlement, fee CSV or certified read API | Scheduled report | Distinct fee schedules and signed currency. |

**Connector acceptance:** merchant authorization and source terms; documented scopes; real installed or sandbox access; sample normal, retry, pagination, token revoke, malformed row, partial manifest and watermark recovery; map source semantics; confirm enabled rules. Never enable unsupported capability; CSV fallback with known latency.
[Access scopes](https://shopify.dev/docs/api/usage/access-scopes) · [API cost limits](https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits) · [Bulk](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries) · [Protected data](https://shopify.dev/docs/apps/launch/protected-customer-data) · [Shared framework](../../01-shared-platform-architecture/integration-connectors-framework.md).
