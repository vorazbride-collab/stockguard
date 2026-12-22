# StockGuard audit test results

Audit date: 2026-12-22.

## Automated checks

| Check | Result | Evidence |
|---|---|---|
| TypeScript typecheck | PASS | `pnpm typecheck` completed successfully. |
| Production TypeScript build | PASS | `pnpm build` completed successfully. |
| Unit/invariant suite | PASS | 12 test files, 29 tests passed. |
| CSV validation | PASS | UTF-8, quoting, headers, duplicate, formula, quantity, timestamp and future-date cases covered. |
| Detection rules | PARTIAL | All 15 evaluators have positive-path aggregate coverage; SG-01 has dedicated stale/incomplete/equality/map negatives. Full per-rule regression matrix is missing. |
| OAuth utilities | PASS | Signed state, expiry, domain validation, install URL and token exchange fixture tests pass. |
| HMAC/retry utilities | PASS | Shopify GraphQL retry and webhook HMAC/fingerprint tests pass. |
| PostgreSQL integration | NOT RUN / BLOCKED | PostgreSQL service is not installed/running in the environment. |
| Redis integration | NOT RUN / BLOCKED | Redis/Valkey service is not installed/running in the environment. |
| Browser E2E | PARTIAL | Direct browser automation previously verified dashboard/case workflow; no committed Playwright test suite or full control matrix exists. |
| Security scan | INCOMPLETE | `pnpm audit --audit-level high` did not return within the network window and was stopped; no clean audit result is claimed. |
| Route/API smoke | PASS for reachability only | 24 routes returned locally; reachability is not treated as feature completion. |
| Settings persistence smoke | PASS | On rebuilt server port 3424, GET returned 2, PUT saved 7, and a second GET returned 7 with `persisted: true`. |
| Encrypted session storage | PASS | AES-256-GCM round-trip and wrong-secret rejection covered by `src/shopify/sessions.test.ts`. |
| Production service fail-closed config | PASS | Production configuration rejects missing `DATABASE_URL` and `REDIS_URL`. |
| Live Redis worker | NOT RUN / BLOCKED | Worker is wired to the existing Redis queue adapter but no Redis endpoint is available. |
| Live PostgreSQL migration/RLS | NOT RUN / BLOCKED | Migration source is updated, but no PostgreSQL endpoint is available for execution. |

## Runtime database evidence

The development SQLite file contained these tables: `tenants`, `reconciliation_runs`, `cases`, `case_events`, `merchant_settings`, `inventory_imports`, and `inventory_observations`. Counts observed during audit: 1 tenant, 3 runs, 3 cases, 4 events, 1 import and 1 observation.

## Known testing gaps

- No authenticated multi-tenant test.
- No PostgreSQL RLS/migration/restart test.
- No worker/retry/scheduler test.
- No live Shopify development-store test.
- No XLSX/marketplace/ERP connector test.
- No durable mapping, notification, billing, report-download or privacy-deletion test.
- No full Playwright matrix for desktop/mobile, theme persistence, navigation and every button/form.
