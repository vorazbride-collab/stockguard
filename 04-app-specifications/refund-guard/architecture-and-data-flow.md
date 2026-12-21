# RefundGuard — architecture and data flow

| Step | Contract |
|---|---|
| Connect | App-specific installation, encrypted credential, source capabilities, expected cadence and partitions. |
| Baseline | Shopify order/refund/return records (scope approved) + RMA and warehouse return receipt CSV; manifest source, as_of, timezone, partition, row count and SHA; bulk only where supported. |
| Normalize | CanonicalOrder, OrderLine, CanonicalRefund, ReturnAuthorization, ReturnLine, ReceiptLine, Shipment, PaymentTransaction, PolicySnapshot, DiscrepancyCase; Keep authorize, label, in-transit, delivered, received, inspected, eligible, refunded and exchanged states separate. Gift-card credit is a separate tender; apply merchant policy at event time. |
| Map | Join return/RMA ID, order line ID, SKU, quantity, receipt disposition and capture/refund references; support exchanges, multiple RMA lines and post-refund policy exception codes. |
| Compare | order and line, RMA, original capture, return method, received condition, policy version, currency; align compatible cutoffs; exact identity first, review-only candidates. |
| Case | Durable evidence, stable fingerprint, case version, transactional outbox. |
| Resolve | Merchant external action, fresh recheck or approved outcome evidence; audit, reopen when necessary. |

```mermaid
sequenceDiagram
 participant S as Authorized source
 participant I as Inbox / connector
 participant D as Tenant data store
 participant W as Reconciliation worker
 participant N as Alert outbox
 participant U as Merchant
 S->>I: Snapshot or signed event
 I->>D: Verify, dedup, persist manifest
 I-->>S: Ack durable intake
 W->>D: Load mapped observations and watermarks
 W->>W: Evaluate FG rules
 alt Complete fresh breach
  W->>D: Case, evidence, outbox atomically
  N-->>U: Grouped notification and link
  U->>D: Review, assign, resolve with version
  W->>D: Fresh recheck; verify or reopen
 else Partial or stale
  W->>D: Health or quarantine, no invented loss
 end
```

```mermaid
flowchart LR
 A[Shopify readings] --> C[Manifest]
 B[Authorized external observations] --> C
 C --> D[Canonical entity and map]
 D --> E{Eligible and fresh?}
 E -->|No| H[Health]
 E -->|Yes| R[FG rule evaluation]
 R --> Q[Case and evidence]
 Q --> N[Alert]
 N --> U[Merchant review]
```

Partition by tenant, shop, source, resource, watermark; lease and fencing token, one active run/partition; start two pull jobs/integration with fair scheduling. Atomic page checkpoint before advancing cursor. [Connector framework](../../01-shared-platform-architecture/integration-connectors-framework.md) · [Idempotency](../../02-data-architecture/audit-log-and-idempotency-spec.md).
