# Phased development plan — conditional 24-week program

This is an accelerated team plan after discovery, not a solo-founder guarantee. Stop or extend phase if gate fails; no parallel launch of all five. Phase 0 before week 1 (2–4 weeks); paid discovery drives decision.

| Sprint / phase | Build / planning deliverables | Exit criteria |
|---|---|---|
| Phase 0 | StockGuard buyer interviews, paid concierge pilot, vendor/Shopify scope spike, data mapping sample, security model and ADRs | 3 paid pilots, 2 recurring intent at target price, verified residual pain, approved source data; stop if competitor solves need |
| W1–2 (S1) | Shared tenancy/auth, DB/RLS, credential store, inbox/outbox, Shopify read connector baseline | Dev shop auth, protected scope decisions, isolation tests; 20 mapped SKUs |
| W3–4 (S2) | Warehouse CSV/approved connector, marketplace export or certified eBay adapter, state mapping, rules SG-01–SG-06, cases/evidence | Fresh aligned observations ≥95% pilot, precision ≥90% adjudicated high-impact; no undeclared access |
| W5–6 (S3) | Alert inbox/notifications, ROI, billing/entitlements, source health, operational runbooks, beta | 3 paid pilots onboarded, 2 renew/continue, safe revoke/deletion, measured time-to-value and zero blocker bugs |
| W7–8 (S4) | RefundGuard discovery + RMA/receipt data contracts, rule FG-01–FG-06, shared order/refund scope approval | 5 fresh independent unmet problems and paid pilot; no use of private returns portal data |
| W9–10 (S5) | SyncGuard authorized source/dest partitions, watermark/count/diff rules YG-01–YG-06, partner heartbeat | Two observed approved source pairs, replay/lag proof, no universal app claims |
| W11–12 (S6) | Refund/Sync pilots, remaining eligible rules, shared risk clusters, notification tuning, separate entitlements | Separate paid/renewal proof; cross-app dedup and privacy/permissions pass; defer if StockGuard execution lagging |
| W13–14 (S7) | RevenueGuard finance discovery, advisor, fee schedules, payout/bank exports and approved scopes | Paid pilots, accountant validates reconciliation, incumbent-unsolved case |
| W15–16 (S8) | Deterministic signed settlement/tender rules RG-01–RG-10, manual matching review, native currency and evidence | Aligned period and line reconciliation, no unsafe automated entries |
| W17–18 (S9) | RG-11–15, ROI verification, role controls, reconciliation review and billing | ≥95% lines matched/categorized, ≥90% actionable precision, 2 paid renewals |
| W19–20 (S10) | PurchaseGuard supplier and PO read/CSV, approved revisions and receipt mappings, PG-01–08 | Paid specialty need beyond native tools, verified PO scope/feeds |
| W21–22 (S11) | PG-09–15, projection uncertainty, linkage to inventory cases, operations pilot | Adjudicated shortage/receiving evidence, no duplicate economic tally |
| W23–24 (S12) | Unified suite navigation and optional bundle feasibility, app-specific scopes/prices, security/scale audit | Shopify approved billing model, separate permissions, demonstrated retention, capacity and support; defer bundle if unavailable |

Phase 2 explicitly revisits prior research rejection of standalone refund app; require new evidence, no automatic build. SyncGuard is capability-limited add-on, not universal installed-app visibility. Phase 3 requires accountant domain lead. [First wedge](stock-guard-mvp-first-wedge-plan.md) · [Team](team-topology-and-resourcing.md).
