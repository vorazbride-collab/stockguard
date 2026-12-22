# Session handoff

The blueprint root is `D:\Shopify Apps\guard-suite-blueprint\guard-suite-blueprint`.

Phase 0 repository discovery is complete. The initial application foundation is in `apps/stockguard` and tracking files are at the blueprint root. Run from `apps/stockguard`: `pnpm install`, `pnpm typecheck`, `pnpm build`, and `pnpm test`.

SG-01 through SG-15 deterministic evaluator paths, CSV validation, financial separation, tenant-scoped repositories, PostgreSQL/Redis adapters, case lifecycle, deterministic 500-product demo data, compact grouped navigation, theme/sidebar preferences, command palette, contextual tabs, dashboard analytics and all module/detail routes are implemented. Current suite: 11 files / 26 tests passing. Runtime smoke test on port 3420 returned HTTP 200 for all 22 routes.

The targeted UX/onboarding pass is now browser-verified on the live server at `http://localhost:3420/dashboard`: accordion groups are closed by default and enforce one-open-at-a-time behavior; onboarding is a 7-step wizard; integrations use honest connection states; theme/sidebar preferences persist; the command palette opens; and the browser console is clean. Light, dark, and 390px mobile screenshots were captured. The live tab is left open on the dashboard.

PostgreSQL/Redis live integration and Shopify live testing remain unverified because local services/credentials are unavailable. Full Playwright matrix automation is still a follow-up; this pass used the available browser automation directly for the critical UX regression checks.

The application-wide navigation fix is complete: `apps/stockguard/src/ui/app-shell.ts` now owns the reusable sidebar, header, breadcrumbs, active-route logic, accordion behavior and shell styling. `modules.ts` and `pages.ts` use it instead of standalone templates. The live page left open for review is `http://localhost:3420/inventory-health`.

The current implementation adds a zero-cost native Node SQLite development persistence layer in `apps/stockguard/src/persistence/sqlite.ts`, plus API-backed reconciliation runs, case transitions, comments and event history. Verified on the running server: a scan persisted as completed; SG-101 was resolved with a required investigation note; the event history persisted; and the dashboard Run Scan button reached `Scan completed` in the live browser. This is a development persistence milestone, not production readiness. PostgreSQL/Redis, authentication and tenant middleware, real imports and background reconciliation, Shopify OAuth/webhooks/billing, alerts, reports and full E2E/security coverage remain launch blockers. See `FUNCTIONALITY_AUDIT.md`.

The next implementation slice added durable CSV imports: `POST /api/v1/imports` validates the strict inventory CSV format and transactionally stores import metadata plus inventory observations in SQLite; `GET /api/v1/imports` and `GET /api/v1/inventory` expose persisted history and rows; `/imports` now has a real browser file form. Terminal smoke evidence imported one row successfully and retrieved it after persistence. The browser tab could not be re-navigated during this check because the browser reported `ERR_CONNECTION_REFUSED`, while the local API remained responsive.

Production hardening now requires `DATABASE_URL` when `NODE_ENV=production`, attempts a PostgreSQL connection before listening, adds baseline security headers, limits JSON request bodies to 5 MB, and routes unauthenticated production merchant pages to `/auth/login-required`. The Shopify Partners browser handoff is open and waiting for user sign-in; no credentials were entered or submitted by the agent.

The user has now authenticated to Shopify Partners. The Developer Dashboard app-creation form is open and ready, but requires a public HTTPS App URL and redirect URL. Cloudflare `cloudflared tunnel --url` was attempted and failed because outbound access to `api.trycloudflare.com` is blocked by local network policy. `pnpm dlx localtunnel --port 3420` was also attempted and did not produce a URL. No invalid Shopify app was submitted. Local server remains at `http://localhost:3420`.

Shopify OAuth utilities are now implemented and tested in `apps/stockguard/src/shopify/oauth.ts`; the local install route generated a signed state, state cookie, Shopify authorization URL and HTTPS callback URL with read-only scopes. The callback exchanges the authorization code but intentionally returns a storage-required response until secure merchant-session persistence is wired. No access token is logged or stored in plaintext.
