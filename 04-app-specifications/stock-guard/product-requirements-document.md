# StockGuard — product requirements

**Planning v1.0; discovery-first; read-only.**

| Dimension | Specification |
|---|---|
| Promise | Detect inventory drift and oversell exposure before fulfillment breaks. |
| Buyer | Inventory or ecommerce operations manager; controller approves budget |
| ICP | Merchants with 2+ inventory systems, multiple locations, 1,000+ monthly orders or high-value SKUs and demonstrable recurring drift. Start with one warehouse CSV and one eBay or Amazon report; validate before API expansion. |
| Main job | Compare state-aligned, fresh sellable quantities, identify actionable discrepancies, and prioritize by expected gross-margin exposure. |
| Canonical entities | CanonicalInventoryItem, InventoryObservation, InventoryMovement, Warehouse, SKUMap, CanonicalOrder, OrderLine, DiscrepancyCase |
| Pilot gate | 20 mapped SKUs with known history; validate 100% of one-location fixture pairs, ≥95% mapping coverage on pilot subset and ≥90% precision on adjudicated high-impact cases; not a claim of real-world performance. |
| First data | Shopify inventory levels + one complete WMS/3PL snapshot + marketplace inventory export |
| Non-goals | No autonomous mutations, guaranteed savings, bookkeeping replacement, formal audit certification or universal access to installed apps. |

## Personas
Merchant admin installs, manages scopes, mapping, billing; ops analyst examines and assigns cases; finance reviewer approves verified impact; agency operator works only in separately delegated shops. Server authorization checks every operation; reviewers cannot grant new permissions.

## Stories and acceptance
| ID | Story | Acceptance criteria |
| --- | --- | --- |
| SG-U01 | Connect | Admin authorizes Shopify inventory levels + one complete WMS/3PL snapshot + marketplace inventory export; verify approved scopes, display capability and watermark; denied permission yields export fallback, no case. |
| SG-U02 | Map | Map Shopify inventory item GID to merchant-approved external SKU or item ID, unit of measure, channel listing ID and location group. Compare available-to-promise only with same stock basis and compatible scope; shared stock pools must be netted once. Preview 10 records and require approval; quarantine ambiguity. |
| SG-U03 | Inspect | Show Inventory mismatch by SKU/location, Oversell risk; stale inventory; unmapped SKU; only eligible fresh complete pairs; Track available, committed, on-hand, incoming, unavailable and source-specific reserves separately. Never add incoming to sellable until authoritative receipt. Do not subtract committed twice if ATP already excludes it. |
| SG-U04 | Triage | Operator filters severity, currency, materiality, age and source; case shows expected/actual, source timestamps, impact basis and confidence. |
| SG-U05 | Resolve | Assign, acknowledge, label confirmed/legitimate timing/false-positive; require reason + evidence; optimistic conflict 409; fresh recheck closes or reopens. |
| SG-U06 | ROI | Drift incidence per 1,000 eligible SKU-location observations; median and p90 time to acknowledge/resolve; confirmed oversell avoided units; net prevented margin; mapped SKU coverage; fresh coverage; false-positive rate. Verified amounts require review and unique economic cluster, estimate shown separately. |
| SG-U07 | Tune | Admin previews threshold and grace effect on prior eligible data; save version audited; P0 security events cannot be silenced. |
| SG-U08 | Offboard | Revoke source; stop jobs; authorized export; tenant deletion per policy. |

## Scope
- Discovery: paid manual pilot, incumbent-unsolved example, sanitize evidence, data feasibility, buyer authority.
- MVP: first source pair, deterministic mapping, first six eligible rule IDs, evidence queue, health, notification and export. Remaining 9 rules gated by input capability and tests.
- V1: all 15 catalog rules individually qualified; review controls, billing and audit. Expansion: NetSuite, Cin7, Katana, Odoo, Amazon SP-API, eBay Sell Inventory, Walmart, TikTok Shop; gated by seller permissions and mapping only after partner authorization.
- Success: Drift incidence per 1,000 eligible SKU-location observations; median and p90 time to acknowledge/resolve; confirmed oversell avoided units; net prevented margin; mapped SKU coverage; fresh coverage; false-positive rate. Report denominators and missing coverage. Halt if no paid pilots, current tools solve need, or verified value insufficient.

[Rules](detection-rules-catalog.md) · [Data flow](architecture-and-data-flow.md) · [Integrations](integrations-matrix.md) · [UX](ui-ux-and-alert-flows.md) · [Shared reconciliation](../../01-shared-platform-architecture/reconciliation-engine-core.md).
