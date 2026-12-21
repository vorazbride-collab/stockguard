# RevenueGuard — KPIs and defensible ROI

| Metric | Formula / eligibility |
|---|---|
| Verified cash recovery | Provider/bank confirmed correction less incremental costs; native currency and evidence trace. |
| Estimated exposure | Sum max credible impact per deduped risk cluster, by currency and as-of; ranges when forecast; exclude unknown. |
| Verified recovered | Sum confirmed credits/corrections net incremental costs by verified_at, approved evidence required. |
| Verified avoided | Documented intervention and attributable counterfactual with actual outcome; no evidence => estimate only. |
| Net ROI | (verified recovery + verified prevention + separately approved labor benefit − app charges − incremental operating cost) / (app charges + incremental operating cost); same period/currency; undefined if denominator zero. |
| Resolution time | p50/p90 resolved_at − first_detected_at for resolved; open age separately. |
| Precision | Confirmed actionable / adjudicated; pending excluded from denominator and separately counted. |
| Coverage | fresh complete mapped eligible keys / expected eligible keys; unknown denominator displayed. |
| App specific | Unreconciled variance = signed expected net minus observed net by currency and closed period. |
| Reporting | Matched settlement amount in currency; unmatched material variance; verified recoveries; median close-case cycle; coverage by gateway/account; precision of flagged anomalies; verified hours saved. |

## Worked scenario
Synthetic: USD 100 initial unmatched variance; USD 75 confirmed corrective bank credit less USD 5 fee = USD 70 recovered.

All sample values fictional. Native currency preserved. Approved FX basis and timestamp required for consolidated currency. Merchant review signs outcome, notes costs, attributable evidence, confidence and cluster. No PII in exported summary. False positives/legitimate timing contribute zero verified benefit. [Rules](detection-rules-catalog.md) · [Canonical model](../../02-data-architecture/canonical-data-model.md).
