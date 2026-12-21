# Production readiness

Current stage: development foundation, not production-ready, not deployed, not submitted, and not publicly available.

## Verified

- TypeScript foundation builds and tests pass locally.
- SG-01 deterministic rule and Shopify request/webhook boundaries have tests.
- Deployment, rollback, submission and security artifacts exist.

## Required before production-ready

- PostgreSQL schema, migrations, RLS/tenant isolation and backup restore test.
- Full reconciliation rule catalog, case management, imports, alerts and UI.
- Shopify app template integration, development-store install, webhook and billing verification.
- Browser accessibility, security, load and end-to-end test results.
- Real screenshots and operational monitoring configuration.
