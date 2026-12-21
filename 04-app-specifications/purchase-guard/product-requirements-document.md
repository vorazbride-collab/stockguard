# PurchaseGuard — product requirements

**Planning v1.0; discovery-first; read-only.**

| Dimension | Specification |
|---|---|
| Promise | Expose supplier and receiving exceptions before shortages or overpayments become costly. |
| Buyer | Procurement lead or supply-chain operations manager; CFO budget owner |
| ICP | Merchants with repeat replenishment, lead-time variability, active purchase orders, multiple suppliers/receiving locations and demonstrable short ships or cost deviations. |
| Main job | Track approved PO commitments, expected receipts, actual receiving and demand exposure; reconcile quantities and prices without generating or editing POs initially. |
| Canonical entities | CanonicalPurchaseOrder, PurchaseOrderLine, Supplier, Warehouse, ASN, ReceiptLine, SupplierInvoiceLine, CanonicalInventoryItem, DemandObservation |
| Pilot gate | Two suppliers and 30 open PO lines; reconcile sample with signed receiving evidence; prove two repeatable material discrepancies and buyer willingness to pay. |
| First data | Merchant-approved PO CSV and receipt CSV; optional Shopify purchase-order read scope + transfers |
| Non-goals | No autonomous mutations, guaranteed savings, bookkeeping replacement, formal audit certification or universal access to installed apps. |

## Personas
Merchant admin installs, manages scopes, mapping, billing; ops analyst examines and assigns cases; finance reviewer approves verified impact; agency operator works only in separately delegated shops. Server authorization checks every operation; reviewers cannot grant new permissions.

## Stories and acceptance
| ID | Story | Acceptance criteria |
| --- | --- | --- |
| PG-U01 | Connect | Admin authorizes Merchant-approved PO CSV and receipt CSV; optional Shopify purchase-order read scope + transfers; verify approved scopes, display capability and watermark; denied permission yields export fallback, no case. |
| PG-U02 | Map | Map supplier identifiers, PO revisions, line IDs, destination locations, SKUs, pack unit conversion and approved contract currency; preserve amendment history. Preview 10 records and require approval; quarantine ambiguity. |
| PG-U03 | Inspect | Show Late / short purchase order lines, Projected shortage; invoice price variance; unmatched receipts; only eligible fresh complete pairs; Distinguish ordered, acknowledged, dispatched/ASN, accepted, damaged, returned, canceled and open quantities. Use latest accepted revision effective before receipt; partial deliveries do not close lines. |
| PG-U04 | Triage | Operator filters severity, currency, materiality, age and source; case shows expected/actual, source timestamps, impact basis and confidence. |
| PG-U05 | Resolve | Assign, acknowledge, label confirmed/legitimate timing/false-positive; require reason + evidence; optimistic conflict 409; fresh recheck closes or reopens. |
| PG-U06 | ROI | On-time in-full receipt rate; short-receipt value; price variance verified; expected shortage margin; exception resolution time; supplier coverage; confirmed savings. Verified amounts require review and unique economic cluster, estimate shown separately. |
| PG-U07 | Tune | Admin previews threshold and grace effect on prior eligible data; save version audited; P0 security events cannot be silenced. |
| PG-U08 | Offboard | Revoke source; stop jobs; authorized export; tenant deletion per policy. |

## Scope
- Discovery: paid manual pilot, incumbent-unsolved example, sanitize evidence, data feasibility, buyer authority.
- MVP: first source pair, deterministic mapping, first six eligible rule IDs, evidence queue, health, notification and export. Remaining 9 rules gated by input capability and tests.
- V1: all 15 catalog rules individually qualified; review controls, billing and audit. Expansion: ERP purchasing (NetSuite, Cin7, Katana, Odoo), supplier EDI 850/855/856/810 via partner, inbound documents as review-only only after partner authorization.
- Success: On-time in-full receipt rate; short-receipt value; price variance verified; expected shortage margin; exception resolution time; supplier coverage; confirmed savings. Report denominators and missing coverage. Halt if no paid pilots, current tools solve need, or verified value insufficient.

[Rules](detection-rules-catalog.md) · [Data flow](architecture-and-data-flow.md) · [Integrations](integrations-matrix.md) · [UX](ui-ux-and-alert-flows.md) · [Shared reconciliation](../../01-shared-platform-architecture/reconciliation-engine-core.md).
