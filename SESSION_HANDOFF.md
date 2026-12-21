# Session handoff

The blueprint root is `D:\Shopify Apps\guard-suite-blueprint\guard-suite-blueprint`.

Phase 0 repository discovery is complete. The initial application foundation is in `apps/stockguard` and tracking files are at the blueprint root. Run from `apps/stockguard`: `pnpm install`, `pnpm typecheck`, `pnpm build`, and `pnpm test`.

SG-01 through SG-15 deterministic evaluator paths, CSV validation, financial separation, tenant-scoped repositories, PostgreSQL/Redis adapters, case lifecycle, Shopify boundaries, and onboarding/reports/settings pages are implemented. Current suite: 10 files / 22 tests passing. Runtime smoke test on port 3420 returned HTTP 200 for all local routes. PostgreSQL/Redis live integration is not executed because those services and Docker are unavailable. Next: add mapping persistence/audit, durable case and notification repositories, browser E2E, then request Shopify Partner login for live installation testing. Do not claim production readiness, deployment, or App Store submission without actual verification.
