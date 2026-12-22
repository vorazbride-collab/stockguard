# StockGuard development status

Updated: 2026-12-22

Phase 1 is in progress. The blueprint repository has been verified and a TypeScript application foundation now exists at `apps/stockguard`. Foundation, Shopify boundaries, and the first inspectable demo dashboard are verified.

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

## Next verified milestone

Obtain a permitted HTTPS development URL, configure the Shopify app, then implement the OAuth callback/session persistence and verify a development-store installation. Independent local work continues on PostgreSQL repositories, inventory reconciliation orchestration, and browser workflows.
