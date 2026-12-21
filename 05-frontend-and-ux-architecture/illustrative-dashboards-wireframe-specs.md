# Illustrative dashboards and major-screen wireframes

All values illustrative, not real merchants or outcomes. Original Guard admin layout using accessible Shopify embedded components. One primary action per screen; show estimates in native currency, verified only with evidence.

### Shared onboarding / mapping

```text
+------------------------------------------------------------+
| Connect sources    Step 2 of 4                 [Back]       |
| Shopify: authorized | External: choose approved CSV/API      |
| Expected cadence / permissions / retention / plan cap       |
| CSV manifest preview: rows, errors, coverage, cutoff        |
| Mapping table: source key | canonical | conflict | approve  |
| [Save draft]                                   [Continue]  |
+------------------------------------------------------------+
```
```text
+------------------------------------------------------------+
| Discrepancy queue        [Filter] [Assign selected]          |
| Severity | Rule | Entity | Impact | Freshness | Owner | Age |
| P1       | SG-01| A-42   | USD 63 estimated |  Ops | 2h    |
| Grouped by cluster; unknowns separate; cursor pagination    |
+------------------------------------------------------------+
```
```text
+------------------------------------------------------------+
| Case SG-01      P1  Estimated, not confirmed   [Assign]     |
| Source A (as of)            Source B (as of)                 |
| Identity / native state     Identity / native state         |
| Normalized A                Normalized B                    |
| Delta, threshold, formula, confidence, missing fields       |
| Suggested human action / Activity timeline                   |
| [Snooze] [False positive] [Resolve with evidence]           |
+------------------------------------------------------------+
```
```text
+------------------------------------------------------------+
| Verified value report                      [Export]         |
| Period / currency / app / scope                              |
| Confirmed recovery | Verified prevention | Labor | Unknown  |
| Estimated exposure trend separate; dedup by risk cluster    |
| Outcome table: date | reviewed amount | evidence | reviewer |
+------------------------------------------------------------+
```
```text
+------------------------------------------------------------+
| Settings                     [Save changes]                |
| Rules: threshold / unit / grace / preview impacted results |
| Sources: authorized status / watermark / revoke / reconnect|
| Roles and alert channels | plan limits | retention/export   |
+------------------------------------------------------------+
```


### Shopify Inventory Health Monitor — StockGuard
```text
+------------------------------------------------------------------+
| Shopify Inventory Health Monitor            [View sources] |
| Estimated exposure | Verified benefit | P0/P1 open | Fresh coverage|
| Time window / native currency / source / assignee                 |
| Focus: Inventory mismatch by SKU/location                      |
| Rank by severity > materiality; linked source freshness           |
| [Open case] [Inspect rules] [Export reviewed ROI]                 |
+------------------------------------------------------------------+
```
Illustrative scenario: Example: SKU A-42 at warehouse East, Shopify sellable 12, WMS ATP 5, 2-unit buffer, expected availability 3; 9-unit exposure (not 9 confirmed lost sales). Incomplete data label and last complete time adjacent to KPI. Evidence detail aligned in two columns; verified impact separate.

### Settlement Control — RevenueGuard
```text
+------------------------------------------------------------------+
| Settlement Control                          [View sources] |
| Estimated exposure | Verified benefit | P0/P1 open | Fresh coverage|
| Time window / native currency / source / assignee                 |
| Focus: Unmatched settlements by provider                       |
| Rank by severity > materiality; linked source freshness           |
| [Open case] [Inspect rules] [Export reviewed ROI]                 |
+------------------------------------------------------------------+
```
Illustrative scenario: Example: payout expected USD 10,000 net, bank USD 9,900 after approved posting grace; USD 100 unexplained variance, not confirmed loss. Incomplete data label and last complete time adjacent to KPI. Evidence detail aligned in two columns; verified impact separate.

### Supplier & Receiving Control — PurchaseGuard
```text
+------------------------------------------------------------------+
| Supplier & Receiving Control                [View sources] |
| Estimated exposure | Verified benefit | P0/P1 open | Fresh coverage|
| Time window / native currency / source / assignee                 |
| Focus: Late / short purchase order lines                       |
| Rank by severity > materiality; linked source freshness           |
| [Open case] [Inspect rules] [Export reviewed ROI]                 |
+------------------------------------------------------------------+
```
Illustrative scenario: Example: PO-102 promises 120 units; 90 accepted, 10 rejected and 20 outstanding after tolerance window. 30 units open for investigation. Incomplete data label and last complete time adjacent to KPI. Evidence detail aligned in two columns; verified impact separate.

### Returns & Refund Control — RefundGuard
```text
+------------------------------------------------------------------+
| Returns & Refund Control                    [View sources] |
| Estimated exposure | Verified benefit | P0/P1 open | Fresh coverage|
| Time window / native currency / source / assignee                 |
| Focus: Refunds awaiting valid receipt evidence                 |
| Rank by severity > materiality; linked source freshness           |
| [Open case] [Inspect rules] [Export reviewed ROI]                 |
+------------------------------------------------------------------+
```
Illustrative scenario: Example: USD 79 refund issued and no receipt after merchant policy grace; carrier delivered yesterday, warehouse cutover in two days: pending rather than loss. Incomplete data label and last complete time adjacent to KPI. Evidence detail aligned in two columns; verified impact separate.

### Integration Reliability Monitor — SyncGuard
```text
+------------------------------------------------------------------+
| Integration Reliability Monitor             [View sources] |
| Estimated exposure | Verified benefit | P0/P1 open | Fresh coverage|
| Time window / native currency / source / assignee                 |
| Focus: Expected vs observed freshness by source pair           |
| Rank by severity > materiality; linked source freshness           |
| [Open case] [Inspect rules] [Export reviewed ROI]                 |
+------------------------------------------------------------------+
```
Illustrative scenario: Example: CRM destination watermark 80 minutes old versus a 15-minute SLA. Source count 511 and destination 508 only within closed interval; pending/missing classification by watermark. Incomplete data label and last complete time adjacent to KPI. Evidence detail aligned in two columns; verified impact separate.

[Shared UX](shopify-embedded-app-ux-standards.md) · [Alert center](unified-alert-center-spec.md).
