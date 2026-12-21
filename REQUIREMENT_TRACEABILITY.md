# StockGuard requirement traceability

| Requirement | Implementation | Tests / evidence | Status |
| --- | --- | --- | --- |
| Explicit synthetic demo mode | `apps/stockguard/src/config.ts`, `src/http.ts` | config tests and runtime smoke test | VERIFIED |
| Health endpoint | `apps/stockguard/src/http.ts` | runtime smoke test | VERIFIED |
| Evidence-backed SG-01 drift | `src/domain/inventory.ts`, `src/reconciliation/sg01-atp-drift.ts` | 3 deterministic tests | VERIFIED |
| Shopify GraphQL boundary | `src/shopify/graphql.ts` | domain, retry and error tests | IMPLEMENTED |
| Shopify webhook HMAC boundary | `src/shopify/webhooks.ts` | webhook boundary tests | IMPLEMENTED |
| Inspectable demo dashboard | `src/ui/dashboard.ts`, `src/http.ts` | render test and runtime smoke test | VERIFIED |
| Tenant isolation | `src/persistence/memory.ts`, migration baseline | Idempotency and cross-tenant isolation test | IMPLEMENTED locally; PostgreSQL RLS/integration pending |
| Persistence and migrations | `src/persistence/contracts.ts`, `src/persistence/memory.ts`, `migrations/001_baseline.sql` | Idempotency and tenant isolation tests | IMPLEMENTED locally; PostgreSQL integration blocked |
| SG-02 through SG-06 and SG-15 | `src/reconciliation/mvp-rules.ts` | 3 deterministic rule tests | IMPLEMENTED locally |
| CSV validation/import boundary | `src/imports/inventory-csv.ts` | 4 parser tests | VERIFIED locally |
| Estimated vs verified financial impact | `src/finance/impact.ts` | 2 calculation tests | VERIFIED locally |
| Full frontend and embedded App Bridge | Not yet implemented | Browser tests unavailable | NOT STARTED |
| Live Shopify installation/billing | Credentials and Partner configuration required | Not executed | BLOCKED |
