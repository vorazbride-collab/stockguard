# Session handoff

The blueprint root is `D:\Shopify Apps\guard-suite-blueprint\guard-suite-blueprint`.

Phase 0 repository discovery is complete. The initial application foundation is in `apps/stockguard` and tracking files are at the blueprint root. Run from `apps/stockguard`: `pnpm install`, `pnpm typecheck`, `pnpm build`, and `pnpm test`.

SG-01 through SG-15 deterministic evaluator paths, CSV validation, financial separation, tenant-scoped local persistence, Shopify boundaries, and a synthetic dashboard are implemented. Current test suite: 8 files / 20 tests passing; previous runtime `/health` and `/dashboard` smoke test passed. Next task: integrate PostgreSQL/Redis adapters, case lifecycle/notifications, authenticated Shopify template flow, and browser tests. Do not claim live Shopify integration, production readiness, deployment, or App Store submission without credentials and actual verification.
