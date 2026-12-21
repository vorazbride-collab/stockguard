# Cross-app dependency graph

```mermaid
flowchart TD
 T[Tenant auth + billing + privacy] --> C[Connector framework / snapshot manifest]
 C --> N[Canonical identity and maps]
 N --> R[Rule runtime + evidence cases]
 R --> A[Alert centre / ROI / audit]
 N --> S[StockGuard inventory + marketplace]
 S --> P[PurchaseGuard inventory demand]
 N --> F[RefundGuard RMA and receipts]
 N --> Y[SyncGuard authorized partition diffs]
 F --> G[RevenueGuard refund evidence]
 N --> G
 R --> S
 R --> F
 R --> Y
 R --> G
 R --> P
 A --> B[Authorized suite navigation / billing]
 S --> B
 P --> B
 F --> B
 Y --> B
 G --> B
```

| Dependency | Required before consumer | Sharing limitation |
|---|---|---|
| Auth, billing, RLS | every app | separate installation and entitlement, no cross-purpose grant |
| Connector manifest/cursor | rules | provider-specific capability, no partial inference |
| Inventory item/location/maps | Stock/Purchase/Sync | UOM and states approved; dependent apps require authorization |
| Order/return/refund | Refund/Revenue | protected-data approval and minimal fields |
| Payment and payout/GL | Revenue | accountant review, bank receipt evidence; not mandatory Stock |
| Case/economic cluster | all | cross-app linkage only jointly authorized, no double impact |
| UI/report/alert | all | source health and native currency explicit |
| Bundle | optional | supported Shopify pricing and separate consent; no prerequisite to launch |

Critical path StockGuard auth → complete Shopify + warehouse baseline → mapping → eligible rule evaluation → case/alert → pilot. Marketplace integration only export/approved adapter first. RevenueGuard and PurchaseGuard can independently use canonical core without subscribing to StockGuard when source authorization and data provided. [Roadmap](phased-delivery-plan.md).
