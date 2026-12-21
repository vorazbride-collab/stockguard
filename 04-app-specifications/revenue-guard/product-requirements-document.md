# RevenueGuard — product requirements

**Planning v1.0; discovery-first; read-only.**

| Dimension | Specification |
|---|---|
| Promise | Independent financial close control across orders, payment providers, bank settlements and ledger exports. |
| Buyer | Controller or finance operations lead; fractional CFO/accounting practice |
| ICP | Established merchant entities with two or more payment channels/stores, separate ledger and recurring manual close exceptions; accountant approval and no requirement to replace GL. |
| Main job | Trace source-of-truth money movement and flag discrepancies with evidence, without making accounting entries or claiming missing funds merely from timing. |
| Canonical entities | CanonicalOrder, PaymentTransaction, CanonicalPayout, SettlementLine, CanonicalRefund, FeeSchedule, BankReceipt, FXRate, DiscrepancyCase |
| Pilot gate | One month of redacted files; ≥95% lines matched or explicitly quarantined, ≥90% precision on high-confidence cases, accountant sign-off and at least one material previously unresolved exception or ≥5 hours saved. |
| First data | Shopify order and Payments data where approved + bank/processor CSV exports; restricted to merchant authorized datasets |
| Non-goals | No autonomous mutations, guaranteed savings, bookkeeping replacement, formal audit certification or universal access to installed apps. |

## Personas
Merchant admin installs, manages scopes, mapping, billing; ops analyst examines and assigns cases; finance reviewer approves verified impact; agency operator works only in separately delegated shops. Server authorization checks every operation; reviewers cannot grant new permissions.

## Stories and acceptance
| ID | Story | Acceptance criteria |
| --- | --- | --- |
| RG-U01 | Connect | Admin authorizes Shopify order and Payments data where approved + bank/processor CSV exports; restricted to merchant authorized datasets; verify approved scopes, display capability and watermark; denied permission yields export fallback, no case. |
| RG-U02 | Map | Bind processor account, shop entity, transaction ID, order ID, currency and payout/settlement ID. Match bank receipts using exact trace ID where available, then approved amount/date candidates; never auto-approve ambiguous fuzzy ties. Preview 10 records and require approval; quarantine ambiguity. |
| RG-U03 | Inspect | Show Unmatched settlements by provider, Fee variance; duplicate capture; ledger tie-out; only eligible fresh complete pairs; Separate authorization, capture, void, refund, dispute, reversal, reserve and bank posting. Normalize signed net amounts; explicit fee/FX schedule, settlement clock and weekends/holidays. |
| RG-U04 | Triage | Operator filters severity, currency, materiality, age and source; case shows expected/actual, source timestamps, impact basis and confidence. |
| RG-U05 | Resolve | Assign, acknowledge, label confirmed/legitimate timing/false-positive; require reason + evidence; optimistic conflict 409; fresh recheck closes or reopens. |
| RG-U06 | ROI | Matched settlement amount in currency; unmatched material variance; verified recoveries; median close-case cycle; coverage by gateway/account; precision of flagged anomalies; verified hours saved. Verified amounts require review and unique economic cluster, estimate shown separately. |
| RG-U07 | Tune | Admin previews threshold and grace effect on prior eligible data; save version audited; P0 security events cannot be silenced. |
| RG-U08 | Offboard | Revoke source; stop jobs; authorized export; tenant deletion per policy. |

## Scope
- Discovery: paid manual pilot, incumbent-unsolved example, sanitize evidence, data feasibility, buyer authority.
- MVP: first source pair, deterministic mapping, first six eligible rule IDs, evidence queue, health, notification and export. Remaining 9 rules gated by input capability and tests.
- V1: all 15 catalog rules individually qualified; review controls, billing and audit. Expansion: Stripe, PayPal, Square, Razorpay, Klarna/Afterpay, external GL exports; explicit account approval and contract verification only after partner authorization.
- Success: Matched settlement amount in currency; unmatched material variance; verified recoveries; median close-case cycle; coverage by gateway/account; precision of flagged anomalies; verified hours saved. Report denominators and missing coverage. Halt if no paid pilots, current tools solve need, or verified value insufficient.

[Rules](detection-rules-catalog.md) · [Data flow](architecture-and-data-flow.md) · [Integrations](integrations-matrix.md) · [UX](ui-ux-and-alert-flows.md) · [Shared reconciliation](../../01-shared-platform-architecture/reconciliation-engine-core.md).
