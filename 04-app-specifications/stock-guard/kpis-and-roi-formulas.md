# StockGuard — KPIs and defensible ROI

| Metric | Formula / eligibility |
|---|---|
| Expected margin exposure | Expected oversell units × demand probability × unit contribution margin (net sale less variable fees, fulfillment and landed costs). |
| Estimated exposure | Sum max credible impact per deduped risk cluster, by currency and as-of; ranges when forecast; exclude unknown. |
| Verified recovered | Sum confirmed credits/corrections net incremental costs by verified_at, approved evidence required. |
| Verified avoided | Documented intervention and attributable counterfactual with actual outcome; no evidence => estimate only. |
| Net ROI | (verified recovery + verified prevention + separately approved labor benefit − app charges − incremental operating cost) / (app charges + incremental operating cost); same period/currency; undefined if denominator zero. |
| Resolution time | p50/p90 resolved_at − first_detected_at for resolved; open age separately. |
| Precision | Confirmed actionable / adjudicated; pending excluded from denominator and separately counted. |
| Coverage | fresh complete mapped eligible keys / expected eligible keys; unknown denominator displayed. |
| App specific | Oversell avoided units = min(documented intervention units, attributable eligible demand at risk); without evidence no verified number. |
| Reporting | Drift incidence per 1,000 eligible SKU-location observations; median and p90 time to acknowledge/resolve; confirmed oversell avoided units; net prevented margin; mapped SKU coverage; fresh coverage; false-positive rate. |

## Worked scenario
Synthetic: offer corrected by 9 units; if 2 actual attempted orders were prevented with USD 18 unit contribution, verified avoided margin USD 36; otherwise estimated only.

All sample values fictional. Native currency preserved. Approved FX basis and timestamp required for consolidated currency. Merchant review signs outcome, notes costs, attributable evidence, confidence and cluster. No PII in exported summary. False positives/legitimate timing contribute zero verified benefit. [Rules](detection-rules-catalog.md) · [Canonical model](../../02-data-architecture/canonical-data-model.md).
