# StockGuard development status

Updated: 2026-12-22

Phase 1 remains in progress. A comprehensive source/runtime audit was completed on 2026-12-22. The TypeScript foundation, development SQLite workflow, CSV import path, Shopify OAuth utilities and UX shell are inspectable; production launch gates are not met.

## Verified

- Blueprint root identified: `guard-suite-blueprint/`.
- Required platform and StockGuard specifications located and reviewed.
- Node.js v24.18.0, npm 11.16.0, and pnpm 12.3.4 available.
- Docker unavailable in the current environment.
- Demo mode is explicitly separated and rejected in production configuration.
- Typecheck, build, unit tests, and runtime health/session smoke checks pass.

## Current blockers

- Shopify Partner login is verified, but app creation is waiting for a public HTTPS App URL and redirect URL.
- Cloudflare quick tunnel was attempted and blocked by the machine network policy; localtunnel was attempted but did not establish a URL.
- No PostgreSQL or Redis service has been provisioned locally.
- The development app remains available at `http://localhost:3420` and the local Git checkpoint is current.

## Audit result

- `FEATURE_COMPLETION_MATRIX.md` contains the phase-by-phase and rule-by-rule audit.
- `PRODUCTION_READINESS_AUDIT.md` records 23% weighted production readiness using an earned-points method.
- `FOUNDER_ACTION_CHECKLIST.md` contains only human/account/legal/deployment actions.
- `REMAINING_DEVELOPMENT_PLAN.md` orders P0–P3 work and dependencies.
- `TEST_RESULTS.md` records 12 test files / 29 passing tests, route/API evidence and blocked integration/security checks.
- Current decision: development/demo only; not suitable for real merchants or App Store submission.
- Infrastructure hardening added: PostgreSQL migration now includes encrypted Shopify session storage and tenant RLS policies; production configuration requires both `DATABASE_URL` and `REDIS_URL`; Redis worker lifecycle is wired into the server. These changes are source-verified but not live-service verified.

## Next verified milestone

Obtain a permitted HTTPS development URL, configure the Shopify app, then implement secure OAuth callback/session persistence and verify a development-store installation. Independent P0/P1 work can continue on mappings, PostgreSQL repositories, reconciliation orchestration, case APIs, reports and Playwright coverage.
