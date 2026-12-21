# PurchaseGuard — KPIs and defensible ROI

| Metric | Formula / eligibility |
|---|---|
| Verified procurement correction | Confirmed supplier credit or documented avoided invoice cost less incremental replacement/expedite costs. |
| Estimated exposure | Sum max credible impact per deduped risk cluster, by currency and as-of; ranges when forecast; exclude unknown. |
| Verified recovered | Sum confirmed credits/corrections net incremental costs by verified_at, approved evidence required. |
| Verified avoided | Documented intervention and attributable counterfactual with actual outcome; no evidence => estimate only. |
| Net ROI | (verified recovery + verified prevention + separately approved labor benefit − app charges − incremental operating cost) / (app charges + incremental operating cost); same period/currency; undefined if denominator zero. |
| Resolution time | p50/p90 resolved_at − first_detected_at for resolved; open age separately. |
| Precision | Confirmed actionable / adjudicated; pending excluded from denominator and separately counted. |
| Coverage | fresh complete mapped eligible keys / expected eligible keys; unknown denominator displayed. |
| App specific | OTIF = eligible due lines received in full within approved due tolerance / eligible due lines. |
| Reporting | On-time in-full receipt rate; short-receipt value; price variance verified; expected shortage margin; exception resolution time; supplier coverage; confirmed savings. |

## Worked scenario
Synthetic: 10 overbilled units × USD 8 credit − USD 5 handling = USD 75 recovered.

All sample values fictional. Native currency preserved. Approved FX basis and timestamp required for consolidated currency. Merchant review signs outcome, notes costs, attributable evidence, confidence and cluster. No PII in exported summary. False positives/legitimate timing contribute zero verified benefit. [Rules](detection-rules-catalog.md) · [Canonical model](../../02-data-architecture/canonical-data-model.md).
