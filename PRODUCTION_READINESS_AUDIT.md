# StockGuard production-readiness audit

Audit date: 2026-12-22.

## Executive result

StockGuard is a functional development/demo build, not suitable for real merchants or Shopify App Store launch. The strongest verified paths are deterministic rule utilities, CSV validation/import into SQLite, dashboard navigation, scan persistence for an isolated demo fixture, and case transition/comment event persistence. The critical production path—authenticated merchant → durable PostgreSQL session/source data → reconciliation worker → persisted discrepancy → authorized case/notification/report—is not connected end to end.

## Completion methodology

Each area is scored against explicit auditable requirements, not screen count. A requirement receives 1 point only when its frontend/backend/data path and meaningful test or runtime evidence are present; 0.5 when the code exists but the path is incomplete or only locally fixture-tested; 0 when absent/blocked. Percentages are `earned points / audited requirement points × 100`, rounded to the nearest whole number. Demo-only UI earns at most 0.25 for frontend discovery and 0 for production behavior.

| Area | Earned / possible | Completion | Evidence |
|---|---:|---:|---|
| Frontend | 7.5 / 20 | 38% | Shared shell, navigation, theme, dashboard and import/case controls work; most module rows/cards are static and buttons are decorative/local-only. |
| Backend | 8 / 25 | 32% | HTTP server, CSV parser, SQLite scan/case/import APIs and pure rules exist; no live source orchestration, auth middleware, notifications or reports. |
| Database | 3 / 20 | 15% | SQLite development tables and transactions verified; PostgreSQL migration/adapters are not executed and mappings/sources/notifications/billing are absent. |
| Detection engine | 8 / 15 | 53% | All 15 pure evaluators exist and aggregate tests hit positive paths; SG-01 has dedicated negative tests; none are production-orchestrated or individually regression-complete. |
| Live integrations | 1 / 15 | 7% | Shopify GraphQL/retry/HMAC/OAuth utilities only; no installed app, token persistence, live sync, marketplace, XLSX, Sheets or ERP adapter. |
| Authentication | 1 / 10 | 10% | Signed OAuth state and install redirect are tested; callback intentionally stops before secure persistence and no session/role middleware exists. |
| Billing | 0 / 8 | 0% | Billing page is static; no Shopify billing API, test charge, entitlement or usage enforcement. |
| Security | 4 / 15 | 27% | HMAC utility, production demo fail-closed config, security headers and body limit exist; no auth/RLS/CSP/privacy deletion/secrets rotation/security suite. |
| Testing | 5 / 15 | 33% | 12 Vitest files / 29 tests, build/typecheck and route/API smoke pass; no Playwright suite, PostgreSQL/Redis integration, tenant-security matrix or coverage threshold. |
| Deployment | 1 / 12 | 8% | Local start and migration command exist; no reachable HTTPS, deployment, managed DB/Redis, backups, recovery, monitoring or CI/CD. |
| **Overall production readiness** | **39.5 / 175** | **23%** | Weighted audit of the above requirement sets. This is not a launch score. |

## Launch gates

| Gate | Result | Evidence |
|---|---|---|
| Real merchant authentication | FAIL | OAuth callback has no secure merchant-session persistence; production pages stop at login handoff. |
| Tenant isolation | FAIL | Demo tenant constant is used by APIs; no auth middleware or PostgreSQL RLS execution. |
| Durable production database | FAIL | PostgreSQL is not installed/running; SQLite is explicitly development fallback. |
| Source synchronization | FAIL | No live Shopify install/sync; other providers are placeholders. |
| Reconciliation workflow | FAIL | Run Scan executes isolated demo completion rather than ingesting observations and evaluating rules. |
| Case management | PARTIAL | SQLite transition/comments/events work for seeded demo cases; no real discrepancy list, assignment, authorization or recheck. |
| Billing/limits | FAIL | No billing integration or entitlement enforcement. |
| Privacy/offboarding | FAIL | No authenticated export/delete or Shopify privacy request handlers. |
| Browser QA | FAIL | Direct browser checks exist, but no committed Playwright matrix for all routes/controls. |
| Operations | FAIL | No public HTTPS, deployment, worker process, monitoring, backup or recovery verification. |

## Actual runtime evidence

- Route sweep: 24 local HTML/API routes returned successfully on port 3420.
- SQLite database: tables include tenants, reconciliation_runs, cases, case_events, merchant_settings, inventory_imports and inventory_observations; observed counts were 1 tenant, 3 runs, 3 cases, 4 events, 1 import and 1 observation.
- Automated suite: 12 test files and 29 tests passed at audit time.
- Production boundary: `NODE_ENV=production` requires `DATABASE_URL`; demo mode is rejected; production startup attempts PostgreSQL connectivity.
- Shopify OAuth fixture: install endpoint returned a 302 with read-only scopes, HTTPS callback URL and HttpOnly state cookie.
- Tunnel attempts: Cloudflare quick tunnel and IPv4 retry were blocked by local outbound network policy; localtunnel did not establish a URL.

## Suitability decision

Not suitable for real merchants. It is suitable for continued local development, fixture testing and UX review only. It must not be marketed as connected to Shopify, used for financial decisions, or installed by a merchant until P0 gates pass.

## Infrastructure blocker checklist — 2026-12-22

| Blocker | Status | Required action | Responsible party | Verification evidence |
|---|---|---|---|---|
| PostgreSQL production service | BLOCKED | Provision a no-charge development PostgreSQL endpoint or approve a provider plan | Founder | No live `DATABASE_URL`; local migration not executable |
| Redis production service | BLOCKED | Provision a no-charge development Redis endpoint or approve a provider plan | Founder | No live `REDIS_URL`; worker wiring is present but untested against Redis |
| Railway project billing | BLOCKED | Choose a provider with available free credits or approve Railway upgrade | Founder | Railway dashboard shows Trial Ended |
| PostgreSQL schema/RLS | IMPLEMENTED | Run `pnpm migrate` against the provisioned database and execute isolation tests | Engineering + founder endpoint | Migration includes `pgcrypto`, session table and tenant RLS policies |
| Redis worker lifecycle | IMPLEMENTED | Supply `REDIS_URL`, start production service and verify enqueue/dequeue | Engineering + founder endpoint | Production config requires Redis; worker starts after successful Redis ping |
| Shopify token persistence | IMPLEMENTED | Supply `SHOPIFY_SESSION_KEY` and run callback with PostgreSQL | Engineering + founder secrets | AES-256-GCM module tested; callback saves encrypted session when dependencies exist |
| Tenant auth middleware | NOT STARTED | Implement signed merchant session lookup and tenant context before live routes | Engineering | Current merchant routes remain login-gated |
| Public HTTPS endpoint | BLOCKED | Deploy to a provider with usable free credits and record verified URL | Founder + engineering | Local tunnel attempts failed; Shopify form still has placeholder URL |

