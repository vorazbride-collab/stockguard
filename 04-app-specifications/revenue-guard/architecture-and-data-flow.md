# RevenueGuard — architecture and data flow

| Step | Contract |
|---|---|
| Connect | App-specific installation, encrypted credential, source capabilities, expected cadence and partitions. |
| Baseline | Shopify order and Payments data where approved + bank/processor CSV exports; restricted to merchant authorized datasets; manifest source, as_of, timezone, partition, row count and SHA; bulk only where supported. |
| Normalize | CanonicalOrder, PaymentTransaction, CanonicalPayout, SettlementLine, CanonicalRefund, FeeSchedule, BankReceipt, FXRate, DiscrepancyCase; Separate authorization, capture, void, refund, dispute, reversal, reserve and bank posting. Normalize signed net amounts; explicit fee/FX schedule, settlement clock and weekends/holidays. |
| Map | Bind processor account, shop entity, transaction ID, order ID, currency and payout/settlement ID. Match bank receipts using exact trace ID where available, then approved amount/date candidates; never auto-approve ambiguous fuzzy ties. |
| Compare | merchant entity, account, provider, currency, transaction and payout reference, settlement date, event time; align compatible cutoffs; exact identity first, review-only candidates. |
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
 W->>W: Evaluate RG rules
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
 E -->|Yes| R[RG rule evaluation]
 R --> Q[Case and evidence]
 Q --> N[Alert]
 N --> U[Merchant review]
```

Partition by tenant, shop, source, resource, watermark; lease and fencing token, one active run/partition; start two pull jobs/integration with fair scheduling. Atomic page checkpoint before advancing cursor. [Connector framework](../../01-shared-platform-architecture/integration-connectors-framework.md) · [Idempotency](../../02-data-architecture/audit-log-and-idempotency-spec.md).
