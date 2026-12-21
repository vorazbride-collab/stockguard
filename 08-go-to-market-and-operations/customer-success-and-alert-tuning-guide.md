# Customer success and alert tuning

| Cadence | Action |
|---|---|
| Day 0 | Confirm authorization, source freshness, approved mapping, one operator owner and notification channel |
| Day 1–3 | Review preview cases with merchant, classify true/legitimate/false positive; verify no stale inference |
| Week 1 | Tune materiality, grace and source state; preview on adjudicated sample, store approved config version; check alert fatigue |
| Week 2 | Verify external action evidence, measure time saved/recovered only if confirmed; compare existing tool residual gap |
| Month end | Review eligible coverage, false-positive rate, p50/p90 resolution, verified recovery/prevention separate from estimates, support hours and renewal |
| Quarterly | Reassess provider permissions, usage/tier fit, frequency, mapping changes and privacy retention; propose new coverage only with permission |

Rule tuning: one rule/version change at a time; quantify before/after sample counts, label legitimate business exceptions vs data error. Do not suppress systemic broken source; health status and unobservable counts visible. Group overlapping economic clusters, default P2 digest, P1 batching, P0 escalation. Snooze time/reason/owner. Ensure notification recipients still authorized. Never tune to inflate reported impact.

Success report includes native currency and basis, verified vs estimated, open/unquantified, outcome reviewer and supporting trace; ROI formula subtracts app charges and incremental costs; no unproven attribution. Renewal conversation asks actual paid value, current incumbent alternatives, expected ongoing volume and support burden. If not recurring, stop/adjust scope rather than overclaim. [ROI](../04-app-specifications/stock-guard/kpis-and-roi-formulas.md).
