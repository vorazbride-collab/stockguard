# Onboarding flows per app

Shared sequence: install → Shopify verified token → merchant chooses goal and approved tier → select authorized external source → scope/data-purpose consent → import sample → review mapping and state semantics → certify coverage/preview findings → configure owner and channels → activate eligible rules. Save progress server-side per installation. Denied source offers import fallback and blocks dependent rules. No real alert until accepted sample and active grant.

| App | Setup choices | Mapping exercise | Pilot acceptance |
| --- | --- | --- | --- |
| StockGuard | Shopify inventory levels + one complete WMS/3PL snapshot + marketplace inventory export | Map Shopify inventory item GID to merchant-approved external SKU or item ID, unit of measure, channel listing ID and location group. Compare available-to-promise only with same stock basis and compatible scope; shared stock pools must be netted once. | 20 mapped SKUs with known history; validate 100% of one-location fixture pairs, ≥95% mapping coverage on pilot subset and ≥90% precision on adjudicated high-impact cases; not a claim of real-world performance. |
| RevenueGuard | Shopify order and Payments data where approved + bank/processor CSV exports; restricted to merchant authorized datasets | Bind processor account, shop entity, transaction ID, order ID, currency and payout/settlement ID. Match bank receipts using exact trace ID where available, then approved amount/date candidates; never auto-approve ambiguous fuzzy ties. | One month of redacted files; ≥95% lines matched or explicitly quarantined, ≥90% precision on high-confidence cases, accountant sign-off and at least one material previously unresolved exception or ≥5 hours saved. |
| PurchaseGuard | Merchant-approved PO CSV and receipt CSV; optional Shopify purchase-order read scope + transfers | Map supplier identifiers, PO revisions, line IDs, destination locations, SKUs, pack unit conversion and approved contract currency; preserve amendment history. | Two suppliers and 30 open PO lines; reconcile sample with signed receiving evidence; prove two repeatable material discrepancies and buyer willingness to pay. |
| RefundGuard | Shopify order/refund/return records (scope approved) + RMA and warehouse return receipt CSV | Join return/RMA ID, order line ID, SKU, quantity, receipt disposition and capture/refund references; support exchanges, multiple RMA lines and post-refund policy exception codes. | 100 redacted returned lines with RMA and receipt records; compare adjudicated sample and demonstrate precision ≥90% for high-impact cases; never auto-refund or block a customer. |
| SyncGuard | Shopify + approved destination export/API or explicit partner callback; observe Guard own webhook intake | Declare entity partitions, direction, allowed transformations, expected distinct keys and coverage. Pair source and destination event-time watermarks; transforms such as rounding and filtering must be versioned. | Two authorized source/destination pairs; simulate missed deliveries and replay, prove one meaningful operational case; ≥95% expected partitions fresh in controlled test. |

## Screen states
1. Explain problem and read-only promise; display plan target/cap; no invented savings.
2. Shopify authorization in host, show granted scope and approved fields; consent and revoke route.
3. External integration card, authorized API or CSV template fields, cadence and expected coverage.
4. Sample preview with invalid rows count, eligible denominator, state definitions; approve mapping version.
5. Preview case and formula, choose materiality, timezone, grace and recipients. Unquantified possible; no data means waiting.
6. Dashboard with source health and sample diagnosis, select owner and turn on monitoring only after review. Agency adds separate verified grants per shop.

[StockGuard first plan](../07-development-roadmap/stock-guard-mvp-first-wedge-plan.md) · [Migration playbook](../08-go-to-market-and-operations/onboarding-and-data-migration-playbook.md).
