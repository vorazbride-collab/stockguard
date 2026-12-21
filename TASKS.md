# StockGuard task register

| ID | Phase | Requirement | Status | Acceptance criteria | Test coverage | Relevant files | Dependencies | Blockers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SG-FOUND-001 | 0/1 | Establish executable TypeScript foundation | VERIFIED | App config, health route and demo session boundary exist | `pnpm typecheck`, `pnpm build`, `pnpm test`, runtime smoke PASS | `apps/stockguard/*` | Node/pnpm | None |
| SG-FOUND-002 | 0 | Create requirement traceability and status tracking | IMPLEMENTED | Tracking documents identify phases, blockers and next milestone | Manual review | Root tracking docs | Blueprint review | None |
| SG-DATA-001 | 3 | Implement tenant-scoped canonical data model | IMPLEMENTED | Migration baseline, repository contract, idempotency and tenant isolation tests exist | 1 repository test; PostgreSQL integration pending | `apps/stockguard/src/persistence`, `migrations/001_baseline.sql` | PostgreSQL adapter | PostgreSQL unavailable |
| SG-RULES-001 | 6 | Implement deterministic reconciliation rules | IMPLEMENTED | SG-01–SG-15 evaluator paths exist with evidence candidates and critical guards | 7 rule tests plus SG-01 tests | `apps/stockguard/src/reconciliation` | Canonical model | Production persistence/cluster integration pending |
| SG-IMPORT-001 | 5 | Validate warehouse CSV inventory exports | VERIFIED | Required headers, UTF-8, row shape, duplicates, formulas, quantities and timestamps are validated | 4 CSV tests | `apps/stockguard/src/imports` | None | None |
| SG-FIN-001 | 9 | Separate estimated exposure from verified avoided impact | VERIFIED | Missing evidence remains unknown; approved outcomes are capped by attributable demand | 2 finance tests | `apps/stockguard/src/finance` | Case evidence | None |
| SG-RULES-002 | 6 | Implement SG-01 ATP drift evaluator | VERIFIED | Fresh complete approved ATP observations produce one evidence-backed candidate; stale/incomplete/boundary inputs do not | 3 Vitest tests; full suite 5 passing | `src/domain/inventory.ts`, `src/reconciliation/sg01-atp-drift.ts` | Foundation | None |
