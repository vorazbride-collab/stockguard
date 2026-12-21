# StockGuard development status

Updated: 2026-12-21

Phase 1 is in progress. The blueprint repository has been verified and a TypeScript application foundation now exists at `apps/stockguard`. Foundation, Shopify boundaries, and the first inspectable demo dashboard are verified.

## Verified

- Blueprint root identified: `guard-suite-blueprint/`.
- Required platform and StockGuard specifications located and reviewed.
- Node.js v24.18.0, npm 11.16.0, and pnpm 12.3.4 available.
- Docker unavailable in the current environment.
- Demo mode is explicitly separated and rejected in production configuration.
- Typecheck, build, unit tests, and runtime health/session smoke checks pass.

## Current blockers

- No Shopify development-store credentials are available.
- No PostgreSQL or Redis service has been provisioned.
- A local Git checkpoint is now being established for verified work; no remote is configured.

## Next verified milestone

Add the remaining SG-07 through SG-14 evaluators, then implement PostgreSQL/Redis adapters, case workflows, and browser-tested merchant flows.
