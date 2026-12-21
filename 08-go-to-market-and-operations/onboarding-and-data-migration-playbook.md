# Onboarding and data migration playbook

## Design partner workflow

| Step | Owner | Evidence / action |
|---|---|---|
| Qualify | Founder | Last real incident, operational loss/labor, existing tool and unresolved case; budget owner, price and scope |
| Consent | Merchant admin | Written purpose, retention, authorized source, data handling; verify app/shop authorization |
| Sample | Merchant operator | Redacted minimal sample plus manifest, timezone, state, identifiers, expected row count and freshness |
| Validate | Connector engineer | File integrity, completeness, field map, reject reasons; no raw customer data unless permission approved |
| Map | Operator | Review identity, UOM/currency, location, source authority; approve mapping version |
| Baseline | Worker + reviewer | Read-only historical sample with cutoff; compare aligned keys and review high-impact cases |
| Activate | Admin | Agree rule threshold/grace, recipients, visibility and price; verified billing, monitor only eligible capability |
| Review | CS | Pilot acceptance and verified outcomes, time-to-value, false positives, support effort, renew decision |

| Product | First authorized data | Mapping and pilot |
| --- | --- | --- |
| StockGuard | Shopify inventory levels + one complete WMS/3PL snapshot + marketplace inventory export | 20 mapped SKUs with known history; validate 100% of one-location fixture pairs, ≥95% mapping coverage on pilot subset and ≥90% precision on adjudicated high-impact cases; not a claim of real-world performance. |
| RevenueGuard | Shopify order and Payments data where approved + bank/processor CSV exports; restricted to merchant authorized datasets | One month of redacted files; ≥95% lines matched or explicitly quarantined, ≥90% precision on high-confidence cases, accountant sign-off and at least one material previously unresolved exception or ≥5 hours saved. |
| PurchaseGuard | Merchant-approved PO CSV and receipt CSV; optional Shopify purchase-order read scope + transfers | Two suppliers and 30 open PO lines; reconcile sample with signed receiving evidence; prove two repeatable material discrepancies and buyer willingness to pay. |
| RefundGuard | Shopify order/refund/return records (scope approved) + RMA and warehouse return receipt CSV | 100 redacted returned lines with RMA and receipt records; compare adjudicated sample and demonstrate precision ≥90% for high-impact cases; never auto-refund or block a customer. |
| SyncGuard | Shopify + approved destination export/API or explicit partner callback; observe Guard own webhook intake | Two authorized source/destination pairs; simulate missed deliveries and replay, prove one meaningful operational case; ≥95% expected partitions fresh in controlled test. |

Historical import is not migration of another app's private data. Start recent closed interval, request historical order access only if approved; chunk by period, audit manifest and checksum, record rejects. Keep old source of truth unchanged. Dry run with no alerts; compare counts before activating, replay safe. Rollback disables new integration, preserves prior approved mapping and audit, deletes raw objects per policy. Export own scoped case/evidence when requested, formula-safe CSV. [Connector](../01-shared-platform-architecture/integration-connectors-framework.md) · [Onboarding UX](../05-frontend-and-ux-architecture/onboarding-flows-per-app.md).
