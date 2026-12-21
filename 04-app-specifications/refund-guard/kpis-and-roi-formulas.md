# RefundGuard — KPIs and defensible ROI

| Metric | Formula / eligibility |
|---|---|
| Verified refund leakage avoided | Documented stopped illegitimate duplicate or confirmed recovery net incremental costs; exclude legitimate customer liability. |
| Estimated exposure | Sum max credible impact per deduped risk cluster, by currency and as-of; ranges when forecast; exclude unknown. |
| Verified recovered | Sum confirmed credits/corrections net incremental costs by verified_at, approved evidence required. |
| Verified avoided | Documented intervention and attributable counterfactual with actual outcome; no evidence => estimate only. |
| Net ROI | (verified recovery + verified prevention + separately approved labor benefit − app charges − incremental operating cost) / (app charges + incremental operating cost); same period/currency; undefined if denominator zero. |
| Resolution time | p50/p90 resolved_at − first_detected_at for resolved; open age separately. |
| Precision | Confirmed actionable / adjudicated; pending excluded from denominator and separately counted. |
| Coverage | fresh complete mapped eligible keys / expected eligible keys; unknown denominator displayed. |
| App specific | Refund accuracy = correct adjudicated lines / reviewed lines; receipt coverage = matched verified receipts / eligible receipt-required returns. |
| Reporting | Receipt match coverage; refund accuracy; disputed case precision; recovered or avoided duplicate refunds verified; policy exception rate; resolution time. |

## Worked scenario
Synthetic: duplicate USD 79 draft manually stopped with finance evidence; verify avoided USD 79 only with recorded actual attempt and outcome.

All sample values fictional. Native currency preserved. Approved FX basis and timestamp required for consolidated currency. Merchant review signs outcome, notes costs, attributable evidence, confidence and cluster. No PII in exported summary. False positives/legitimate timing contribute zero verified benefit. [Rules](detection-rules-catalog.md) · [Canonical model](../../02-data-architecture/canonical-data-model.md).
