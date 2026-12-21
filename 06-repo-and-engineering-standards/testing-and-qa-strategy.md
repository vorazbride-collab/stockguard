# Testing and QA strategy

## Test pyramid and acceptance

| Layer | Required checks |
|---|---|
| Rule unit | 75 rule IDs: positive, threshold equality, one negative legitimate exception, missing/partial/stale data, currency/UOM mismatch, replay; deterministic expected impact and evidence lineage |
| Connector contracts | sandbox/API schema, pagination, rate limits, signatures, permission revoke, data deletion, schema drift, full vs incremental completeness |
| DB | tenant/shop RLS, pooled transactions, FK isolation, unique case/dispatch, checkpoint CAS, outbox crash/replay |
| API | OpenAPI validation, ID token expiry/wrong shop, role/entitlement, 409 CAS, cursor filters, input size, idempotency |
| UI | onboarding, mapping conflicts, no data vs stale, case evidence actions, ROI separation, keyboard and screen reader, small screen |
| E2E | install → source authorization → import → mapping → case → notification → review → verified outcome → revoke → deletion |
| Performance | 10 tenants × 2,500 mapped SKUs; simulate 1M observations/day, rate throttles, fairness, p95 job lag and query limits |
| Security | tampered HMAC, expired tokens, SSRF, file injection, forged shop, cross-tenant export, support revocation, protected data retention |
| Disaster | restore backup in isolation; deletion ledger reapply, cursor/outbox recovery, no duplicate economic outcome/alerts |

## Synthetic scenario seeds (not real merchants)
| App | Fixture families |
| --- | --- |
| StockGuard | oversell, shared pool, delayed feed, backdated snapshot, bogus duplicate SKU, unit conversion, SKU rename, zero-stock, preorder exception, bundle mapping |
| RevenueGuard | split payout, refund after close, foreign currency, matching duplicate amount, settlement late, bank charge, reserve release, partial capture, duplicate export |
| PurchaseGuard | partial delivery, revised PO, over delivery, invoice mismatch, delayed ASN, kit UOM, split shipment, cancellation, currency mismatch |
| RefundGuard | duplicate refund, split tender, returned one of two units, returnless authorization, in transit, exchange credit, gateway delayed, policy changed, duplicate RMA |
| SyncGuard | out-of-order events, missing record, count same but checksum differs, schema drift, paused sync, token revoked, old watermark, partial export, replay |

Example SG-01 positive: Shopify 12 available, WMS ATP 5 same mapped SKU/site and timestamps 5 min apart on two consecutive fresh comparisons, threshold 2, demand probability 0.5, margin USD 18: delta 7, estimate USD 63. Legitimate state mismatch (on-hand 12 includes 7 committed) not comparable, no business case. Same event replay produces one case and dispatch. Example RG-02: net 10,000, bank 9,900 after grace, currency USD, variance 100; before grace or unknown FX waiting not confirmed loss.

Pilot test with merchant-adjudicated sample; precision >=90% high-impact cases, mapped fresh eligible coverage >=95%; no verified savings unless outcome evidence. Record false positives/negatives via independently supplied ground truth rather than assumed recall. Release blockers: any tenant/security leak, schema/contract break, duplicate charges/alerts, material erroneous verified financial claim or incomplete privacy deletion. [Release checklist](code-review-and-release-checklist.md).
