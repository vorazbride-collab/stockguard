# SyncGuard — KPIs and defensible ROI

| Metric | Formula / eligibility |
|---|---|
| Verified downstream benefit | Confirmed correction or approved labor time saved × burdened hourly rate, reported separately. |
| Estimated exposure | Sum max credible impact per deduped risk cluster, by currency and as-of; ranges when forecast; exclude unknown. |
| Verified recovered | Sum confirmed credits/corrections net incremental costs by verified_at, approved evidence required. |
| Verified avoided | Documented intervention and attributable counterfactual with actual outcome; no evidence => estimate only. |
| Net ROI | (verified recovery + verified prevention + separately approved labor benefit − app charges − incremental operating cost) / (app charges + incremental operating cost); same period/currency; undefined if denominator zero. |
| Resolution time | p50/p90 resolved_at − first_detected_at for resolved; open age separately. |
| Precision | Confirmed actionable / adjudicated; pending excluded from denominator and separately counted. |
| Coverage | fresh complete mapped eligible keys / expected eligible keys; unknown denominator displayed. |
| App specific | Lag = max(0, source closed watermark − destination closed watermark); MTTD = detected_at − first known qualifying evidence time. |
| Reporting | Fresh coverage by source pair; lag p95; attributable missing/duplicate records; checksum mismatch; incident MTTD/MTTR; verified operational impact; false positives. |

## Worked scenario
Synthetic: USD 30 duplicate downstream charge credited = USD 30 recovered; 80-minute lag alone is not savings.

All sample values fictional. Native currency preserved. Approved FX basis and timestamp required for consolidated currency. Merchant review signs outcome, notes costs, attributable evidence, confidence and cluster. No PII in exported summary. False positives/legitimate timing contribute zero verified benefit. [Rules](detection-rules-catalog.md) · [Canonical model](../../02-data-architecture/canonical-data-model.md).
