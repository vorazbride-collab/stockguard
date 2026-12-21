# System architecture overview — ADR-001

**Choose a modular monolith with isolated web and worker processes.** One deployable application family/release graph, strong domain boundaries, PostgreSQL source of record, separate scalable process types. Microservices delay a small team with distributed transactions, operational overhead and auth duplication. Extract only when measured bottleneck, independent SLO or security boundary justifies it. Keep provider adapters replaceable.

| Layer | Concrete proposed stack and reason |
|---|---|
| Shopify embedded UI/server | TypeScript, Shopify CLI React Router template, App Home Polaris web components, App Bridge and server-auth flows; avoid cookie-only auth |
| Backend | Node.js LTS + TypeScript modular packages, Fastify or React Router server routes; use Fastify for internal API boundary only if needed. No independent language runtime initially. |
| Database | Managed PostgreSQL 16+ with RLS, partition append-only observations by time, composite tenant/shop FKs, pgBouncer with transaction-scoped context |
| Queue/scheduler | BullMQ + managed Redis for job transport/cache; PostgreSQL durable inbox/outbox/checkpoints authoritative, Redis never source of truth |
| Files | Private S3-compatible object storage + KMS, signed upload/download restricted, manifest and checksum; short TTL raw objects |
| Observability | OpenTelemetry traces/metrics and structured redacted logs; hosted metrics/alerts |
| Deployment | Container web/worker separate, managed Postgres and Redis, IaC later, per-env namespaces/accounts; CDN for static only |
| Analytics | PostgreSQL aggregates/materialized read models initially; ClickHouse/BigQuery opt-in after volume and privacy review, not MVP |
| Workflow evolution | Temporal only if observed orchestration complexity/long-running compensation warrants it; no dual workflow engine initially |

```mermaid
flowchart LR
 U[Shopify Admin] --> W[Embedded web/API]
 S[Authorized external sources] --> I[Signed intake / CSV]
 W --> A[Auth and entitlement]
 A --> D[(Postgres RLS)]
 I --> D
 I --> O[(Encrypted object store)]
 D --> Q[Inbox/outbox relay]
 Q --> J[Redis jobs]
 J --> C[Connector workers]
 C --> N[Canonical normalizer]
 N --> E[Reconciliation rule modules]
 E --> D
 D --> L[Alert dispatch workers]
 L --> M[In-app / email / Slack / signed webhook]
 D --> W
```
## Boundaries and scale
Tenant/auth and billing own access; connector owns credentials, coverage and cursors; normalizer owns external → canonical evidence; rule modules are deterministic functions of approved immutable inputs; case module owns lifecycle, risk cluster and evidence references; dispatch consumes outbox, ROI reads verified outcome ledger. All transactions at case/outbox boundary atomic. No module bypasses scope context or directly reads another app's private data. Source snapshots immutable, read models rebuildable.

MVP objective: 10 design shops, 2,500 mapped keys each; target 1M inventory observations/day as a stress test, not promised capacity. Fanout by partition, backpressure and stream ingestion. Horizontally scale workers independently; separate CPU-heavy analytics when queue latency repeatedly exceeds SLO after indexing/pagination. Recovery RPO/RTO in [SLA](observability-and-sla-spec.md).
