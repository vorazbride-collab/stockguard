# Session handoff

The blueprint root is `D:\Shopify Apps\guard-suite-blueprint\guard-suite-blueprint`.

Phase 0 repository discovery is complete. The initial application foundation is in `apps/stockguard` and tracking files are at the blueprint root. Run from `apps/stockguard`: `pnpm install`, `pnpm typecheck`, `pnpm build`, and `pnpm test`.

SG-01 ATP drift, Shopify GraphQL retry/domain validation, webhook fingerprinting, and a synthetic dashboard are implemented and verified. Current test suite: 4 files / 9 tests passing; runtime `/health` and `/dashboard` smoke test passed on port 3418. Next task: add tenant-scoped persistence interfaces/migrations and SG-02 through SG-06 plus SG-15 evaluators. Do not claim live Shopify integration, production readiness, deployment, or App Store submission without credentials and actual verification.
