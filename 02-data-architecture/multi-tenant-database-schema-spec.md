# Multi-tenant PostgreSQL schema specification

Use [canonical model](canonical-data-model.md) as normative entity field dictionary. No executable migrations. Snake_case physical tables, nullable only when domain allows; required tenant_id/shop_id, UUID PK composite (tenant_id, shop_id, id) in shop tables. Tenant FK to tenant; shop FK composite tenant/id; all shop-owned foreign references include tenant and shop, not naked IDs. Tenant-level members use tenant ID and explicit shop grant; global tier is read-only config. RLS select/insert/update/delete default deny; trusted transaction context matches membership and shop, worker context job authorization. FORCE RLS; app role not owner/BYPASSRLS. Separate migration role offline.

| Table grouping | Index / constraint |
|---|---|
| Tenant / shop / installation | unique active verified shop identity, one active generation per app-shop; tenant+status indexes |
| Integration, cursor, mapping | unique natural source key, cursor tuple, mapping version; status/cadence index; optimistic version and fenced lease |
| Snapshot / observation | unique source/revision/hash, tenant/shop/source/as_of; append-only monthly time partitions; object manifest FK |
| Order/line, payout/payment/refund | scoped external unique key, native currency/exponent, signed minor units; index source identity, parent and occurred_at |
| Inventory / warehouse / PO / receipt | item-location-state-as_of index, source event key, approved PO revision, open date; precise DECIMAL UOM |
| Case | status enum, version nonnegative, impact_kind enum; partial unique open fingerprint; index tenant/shop/status/severity/last_seen, cluster/currency |
| Evidence / outcome | append-only; case FK; unique evidence logical ref; current outcome per cluster; supersession record for corrections |
| Rules / usage / subscription | immutable plan/rule version, distinct usage unit per billing period, approved active subscription, tier FK |
| Dispatch / outbox / audit | unique logical dispatch; lease/outbox state/next attempt index; audit target+time+tenant; partition time, no raw PII |

Transaction scopes: page checkpoint + observations; case version/evidence/outbox; user action + audit/outcome; metering logical unit; subscription update + entitlement invalidation. Use read committed + unique constraints and CAS; lock source cursor per partition, lock case on action; no cross-tenant batch updates. Worker revalidates grant before commit. Handle constraint conflicts as idempotent success only for identical business hash; different hash means review.

Partition pruning and EXPLAIN at 1M observations/day; archive/delete per retention; avoid JSONB unbounded blobs in case list; query projections indexed. Migration expand-contract, backfill by tenant in batches, verify counts, then contract only after rollback window. Test cross-tenant joins, raw SQL, pooled connections, RLS enforcement and restore. [Idempotency](audit-log-and-idempotency-spec.md).
