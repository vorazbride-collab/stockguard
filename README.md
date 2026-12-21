# Guard Suite — planning and architectural blueprint

**Architecture baseline:** 2026-12-21 | Planning-only, no executable application implementation | Status: discovery before build.

Guard Suite is a family of read-only Shopify operational assurance products. Each compares authorized independent records, quantifies explainable exposure, and gives a human owner evidence to resolve exceptions. A mismatch is not inherently a loss. The first wedge is StockGuard because its initial integration and domain burden is potentially lower than finance; RevenueGuard led prior commercial research but had substantial incumbent overlap. None has a proven USD 1M MRR market. The six-month roadmap is a conditional multi-person program, not a promise that a solo founder can ship all products in six months.

## How to use this repository
| Order | Document group | Decision |
|---|---|---|
| 1 | [Strategy](00-strategy/executive-overview.md) | Validate narrow market, paid pilots, build/no-build |
| 2 | [Platform](01-shared-platform-architecture/system-architecture-overview.md) | Modular monolith, per-shop auth, connector/reconciliation |
| 3 | [Data](02-data-architecture/canonical-data-model.md) | Identity, schema, event and privacy contracts |
| 4 | [API](03-api-and-contracts/internal-api-design-standards.md) | [OpenAPI](03-api-and-contracts/openapi-shared-core.yaml), billing, ingestion |
| 5 | [StockGuard](04-app-specifications/stock-guard/product-requirements-document.md) | First candidate, Shopify + warehouse + one marketplace |
| 6 | [RevenueGuard](04-app-specifications/revenue-guard/product-requirements-document.md), [PurchaseGuard](04-app-specifications/purchase-guard/product-requirements-document.md), [RefundGuard](04-app-specifications/refund-guard/product-requirements-document.md), [SyncGuard](04-app-specifications/sync-guard/product-requirements-document.md) | Separate gate for each; share canonical core |
| 7 | [UX](05-frontend-and-ux-architecture/shopify-embedded-app-ux-standards.md) | Merchant evidence workflow and accessible layout |
| 8 | [Engineering](06-repo-and-engineering-standards/future-monorepo-structure-plan.md) | How future team implements and tests |
| 9 | [Roadmap](07-development-roadmap/phased-delivery-plan.md) | Exit criteria, staffing and dependencies |
| 10 | [Operations](08-go-to-market-and-operations/onboarding-and-data-migration-playbook.md) | Onboard, tune and support |

## Normative conventions
MUST denotes acceptance gate, SHOULD a recommended target. All times UTC internally; business calendars explicit. Native currency and units retained. Estimates, verified recovered, verified avoided, customer liability, labor and unknown are separate. No autonomously issuing refunds, changing inventory, moving funds, posting ledger entries or modifying POs. No merchant data in telemetry or cross-tenant access. App titles and prices are working hypotheses.

## Primary platform source register (checked 2026-12-21)
| Source | Design consequence |
|---|---|
| [Shopify ID tokens](https://shopify.dev/docs/apps/build/authentication-authorization/id-tokens) / [React Router authentication](https://shopify.dev/docs/api/shopify-app-react-router/latest/guide-admin) | Embedded requests authenticate via short-lived App Bridge ID token; backend exchanges appropriately; no third-party cookie dependency. |
| [App Bridge web components](https://shopify.dev/docs/api/app-home/latest/app-bridge-web-components) | Use current App Home/Polaris components and host navigation. |
| [API access scopes](https://shopify.dev/docs/api/usage/access-scopes) | Scope approval and least privilege precede enablement. |
| [Inventory quantity](https://shopify.dev/docs/api/admin-graphql/latest/objects/inventoryquantity) / [location scope](https://shopify.dev/docs/apps/build/inventory-management-apps/migrate-to-read-locations) | Inventory states separate, read_locations for location fields. |
| [Order object](https://shopify.dev/docs/api/admin-graphql/latest/objects/order) / [protected data](https://shopify.dev/docs/apps/launch/protected-customer-data) | Orders require approved protected data access; minimize fields. |
| [Shopify Payments transactions](https://shopify.dev/docs/api/admin-graphql/latest/objects/ShopifyPaymentsBalanceTransaction) / [payout](https://shopify.dev/docs/api/admin-graphql/latest/objects/ShopifyPaymentsPayout) | Explicit payout permission and scope; bank matching not assumed. |
| [Purchase order API release](https://shopify.dev/changelog/posts/purchase-order-read-api) | 2026-10 read queries, separate read_inventory_purchase_orders scope; not stable PO write access. |
| [GraphQL rate limits](https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits) / [bulk operations](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries) | Adaptive cost budget, page checkpoint, version constraints. |
| [Webhook subscription](https://shopify.dev/docs/api/admin-graphql/latest/objects/WebhookSubscription) / [delivery verification](https://shopify.dev/docs/apps/build/events/verify-deliveries) | Signed raw delivery intake and event dedup; confirm precise version-specific headers and topics. |
| [Privacy compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance) | Mandatory compliance requests; shop deletion by applicable deadline, generally within 30 days following uninstall. |
| [Shopify App Pricing](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing) / [Billing API](https://shopify.dev/docs/apps/launch/billing/manual-pricing/subscription-billing) | Hosted pricing preferred for supported public app models; manual API for supported outliers. |
| [eBay Sell Inventory](https://developer.ebay.com/api-docs/sell/inventory/overview.html) | Candidate marketplace adapter, verify inventory coverage. |
| [PayPal reporting](https://developer.paypal.com/api/transaction-search/v1/accounting-balancenetsummary-get/) / [Square Payouts](https://developer.squareup.com/reference/square/payouts-api) | Candidate permission-gated finance data sources. |

External API terms, approvals, entitlements, scope availability, and version-specific GraphQL schema require fresh implementation-time contract tests. Third-party vendor integration matrices deliberately state capability hypotheses instead of inventing exact unverified endpoints. Architecture decisions are proposals, not claims of deployed capability.

## Repository integrity
78 files: 77 Markdown specs and one OpenAPI YAML contract; no implementation or executable migration. All 5 apps have 8 specs and 15 named rules each. Code-like JSON/YAML/Mermaid content is declarative documentation. Use the roadmap and release checklist as implementation gates, not a command to implement everything.
