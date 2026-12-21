# StockGuard MVP — first wedge

## Buyer and scope
Start inventory assurance for merchant with one Shopify storefront, mapped 3PL/WMS warehouse and one marketplace export. StockGuard is a feasibility preference, not proven commercial winner. Real-time API to every marketplace is not a six-week MVP promise. Start CSV export/approved adapter and scheduled verification; eBay candidate after seller account test; Amazon alternatively via authorized report. No writebacks.

| Pre-build week | Action | Gate |
|---|---|---|
| 0 | 15 operator interviews, last incident, manual workflow, current incumbent, decision-maker | ≥5 recent recurring unsolved incidents; 3 paid manual pilots at proposed price |
| 0 | Sanitized sample: 20 mapped SKUs, source cutoffs, warehouse ATP/Shopify available, source owner | approve data contract, sample proof, no unnecessary customer data |

| Week | Delivery |
|---|---|
| 1 | Auth and tenant isolation, install scopes read_inventory/read_products/read_locations, encrypted source store |
| 2 | Shopify baseline/polling, provider cost budget, complete snapshot ledger, profile fresh/stale |
| 3 | Warehouse CSV with manifest; one marketplace listing export; mapping UI with UOM, shared pools and conflict review |
| 4 | SG-01–SG-06 plus SG-15 completeness; safe comparison, case evidence and dedup, tests |
| 5 | Inventory Health Monitor, queue and explicit owner action, digest, coverage and estimated margin |
| 6 | Billing trial/tier, audit/export/revocation/deletion, staged pilot and ROI review |

## Example deterministic fixture
Shopify available 12, WMS ATP 5, same SKU/location and state basis, <15m since both watermarks in two consecutive observations. For SG-01 delta 7, threshold 2, margin USD18, probability 0.5 ⇒ USD63 estimated; if WMS on-hand not ATP, waiting data. For SG-02 2 unit buffer, demand forecast 8: exposure max(0,min(12,8)−max(0,5−2))=5 units, expected margin USD90 if demand already forecast; choose primary overlapping cluster, not sum. A fresh corrected quantity resolves only after re-evaluation; verified avoided units require outcome evidence.

## Pilot scorecard
 ≥95% mapped fresh coverage pilot subset; ≥90% adjudicated high-impact precision; no security/privacy or duplicate dispatch blocker; one actual material actionable case or ≥5 hours verified labor benefit; 3 paid, ≥2 renew/continue. Track onboarding/time-to-value, support cost, actual customer acquisition, retained price and qualified-market count. If missing real data, no paid pilot or incumbent already solves, stop. [StockGuard PRD](../04-app-specifications/stock-guard/product-requirements-document.md) · [Rules](../04-app-specifications/stock-guard/detection-rules-catalog.md).
