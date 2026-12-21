# RefundGuard — product requirements

**Planning v1.0; discovery-first; read-only.**

| Dimension | Specification |
|---|---|
| Promise | Verify every material refund against return authorization, receipt and payment evidence. |
| Buyer | Returns operations manager, loss prevention lead, finance controller |
| ICP | Apparel, footwear or other higher-return-volume merchants with returns portal + WMS and recurring refund-to-receipt discrepancy. Merchant policies may permit refund-before-receipt. |
| Main job | Find missing or duplicate refund evidence, prevent avoidable policy leakage, and surface legitimate exception pathways without accusing customers of fraud. |
| Canonical entities | CanonicalOrder, OrderLine, CanonicalRefund, ReturnAuthorization, ReturnLine, ReceiptLine, Shipment, PaymentTransaction, PolicySnapshot, DiscrepancyCase |
| Pilot gate | 100 redacted returned lines with RMA and receipt records; compare adjudicated sample and demonstrate precision ≥90% for high-impact cases; never auto-refund or block a customer. |
| First data | Shopify order/refund/return records (scope approved) + RMA and warehouse return receipt CSV |
| Non-goals | No autonomous mutations, guaranteed savings, bookkeeping replacement, formal audit certification or universal access to installed apps. |

## Personas
Merchant admin installs, manages scopes, mapping, billing; ops analyst examines and assigns cases; finance reviewer approves verified impact; agency operator works only in separately delegated shops. Server authorization checks every operation; reviewers cannot grant new permissions.

## Stories and acceptance
| ID | Story | Acceptance criteria |
| --- | --- | --- |
| FG-U01 | Connect | Admin authorizes Shopify order/refund/return records (scope approved) + RMA and warehouse return receipt CSV; verify approved scopes, display capability and watermark; denied permission yields export fallback, no case. |
| FG-U02 | Map | Join return/RMA ID, order line ID, SKU, quantity, receipt disposition and capture/refund references; support exchanges, multiple RMA lines and post-refund policy exception codes. Preview 10 records and require approval; quarantine ambiguity. |
| FG-U03 | Inspect | Show Refunds awaiting valid receipt evidence, Duplicate/wrong amount; return disposition; gift-card overlap; only eligible fresh complete pairs; Keep authorize, label, in-transit, delivered, received, inspected, eligible, refunded and exchanged states separate. Gift-card credit is a separate tender; apply merchant policy at event time. |
| FG-U04 | Triage | Operator filters severity, currency, materiality, age and source; case shows expected/actual, source timestamps, impact basis and confidence. |
| FG-U05 | Resolve | Assign, acknowledge, label confirmed/legitimate timing/false-positive; require reason + evidence; optimistic conflict 409; fresh recheck closes or reopens. |
| FG-U06 | ROI | Receipt match coverage; refund accuracy; disputed case precision; recovered or avoided duplicate refunds verified; policy exception rate; resolution time. Verified amounts require review and unique economic cluster, estimate shown separately. |
| FG-U07 | Tune | Admin previews threshold and grace effect on prior eligible data; save version audited; P0 security events cannot be silenced. |
| FG-U08 | Offboard | Revoke source; stop jobs; authorized export; tenant deletion per policy. |

## Scope
- Discovery: paid manual pilot, incumbent-unsolved example, sanitize evidence, data feasibility, buyer authority.
- MVP: first source pair, deterministic mapping, first six eligible rule IDs, evidence queue, health, notification and export. Remaining 9 rules gated by input capability and tests.
- V1: all 15 catalog rules individually qualified; review controls, billing and audit. Expansion: Loop, ReturnGO, AfterShip, carrier tracking, authorized WMS receipt feeds, gateway settlement exports only after partner authorization.
- Success: Receipt match coverage; refund accuracy; disputed case precision; recovered or avoided duplicate refunds verified; policy exception rate; resolution time. Report denominators and missing coverage. Halt if no paid pilots, current tools solve need, or verified value insufficient.

[Rules](detection-rules-catalog.md) · [Data flow](architecture-and-data-flow.md) · [Integrations](integrations-matrix.md) · [UX](ui-ux-and-alert-flows.md) · [Shared reconciliation](../../01-shared-platform-architecture/reconciliation-engine-core.md).
