# StockGuard functionality audit

This audit reflects the current local implementation after the persistent development-workflow pass. “Verified” means exercised by tests, direct API smoke tests, or live browser automation—not merely rendered or returned HTTP 200.

| Feature | Page / route | Current implementation | Frontend | Backend / persistence | Classification | Verification / remaining work |
|---|---|---|---|---|---|---|
| Dashboard shell and navigation | `/dashboard`, all merchant routes | Shared shell, URL-derived navigation, theme/sidebar state | Functional | N/A | Fully functional and verified | Browser route sweep and console checks passed. |
| Reconciliation rules | reconciliation modules | SG-01 through SG-15 deterministic evaluators | N/A | Pure rule logic | Fully functional and verified | Unit suite covers the evaluator boundaries; durable scan orchestration is still partial. |
| CSV parsing and durable import | `/imports`, Import utilities | Strict parser plus browser file form and import history | Functional for CSV | SQLite import and observation transactions | Partially functional | API smoke imported one row and `GET /api/v1/inventory` returned it; XLSX/Sheets remain. |
| Local persistence | development runtime | Native Node SQLite store with tenant, scan, case, event and settings tables | API-backed for new workflow | SQLite WAL, transactions, optimistic case versions | Partially functional | Scan and case/comment persistence verified; PostgreSQL runtime unavailable and broader entities are not migrated yet. |
| Run scan | dashboard | Dashboard control posts to scan API | Functional control | Persists a completed isolated demo scan and scan history | Partially functional | Real merchant source validation and background worker are still required outside demo mode. |
| Case transition | discrepancy detail | Note field and action controls | Functional | Transactional transition with expected-version check and audit event | Fully functional and verified for demo workflow | Browser resolved SG-101 and verified persisted event after reload. |
| Case comments | discrepancy detail API | Comment events are stored and displayed in timeline | Partial UI | SQLite case event persistence | Partially functional | API smoke-tested; dedicated comment form and authorization remain. |
| Inventory modules | `/inventory-health` and module routes | Static demo rows with working local search/filter/export feedback | Partial | No product query repository | Demo-only / partial | Must be replaced with tenant-scoped product, snapshot and export queries. |
| Integrations | `/integrations` | Honest provider capability states; CSV links to the functional import flow | Partial | No OAuth/token/config persistence | Demo-only / credential-blocked | Shopify OAuth, XLSX upload, Sheets OAuth and API connector remain. |
| Settings | `/settings` | Threshold input writes visible status only | Partial | Settings table exists but is not connected | Partially functional | Connect settings API and authorization next. |
| Onboarding | `/getting-started` | Seven-step wizard, local progress | Partial | No persisted step completion or real source checks | Demo-only | Bind steps to stored tenant state and successful operations. |
| Reports / exports | `/reports`, module Export | Static report content and feedback | Partial | No generated downloadable files | Demo-only | Implement CSV/XLSX report endpoints and verify contents. |
| Alerts / automations | `/alerts` | Static module rows | None | No durable notification rules/dispatch | Missing implementation | Requires preferences, scheduler/queue and local mail testing. |
| Shopify integration | Shopify utilities and `/auth/shopify/install` | GraphQL/retry/HMAC utilities plus signed OAuth state, install redirect and callback token exchange | Partial | Token persistence/session repository and webhook router remain | Partially implemented / credential-blocked | OAuth URL and cookie smoke-tested with a local fixture; live app credentials and secure persistence remain. |
| Authentication / authorization | all non-demo routes | Demo session endpoint only | None | No authenticated session middleware | Missing implementation | Production blocker. |
| PostgreSQL / Redis | infrastructure | Adapters and queue utilities exist | N/A | Not connected; services absent locally | Blocked by infrastructure | Docker, PostgreSQL, Redis and psql are not installed/running. |

## Verified local evidence

- `pnpm typecheck`: passed.
- `pnpm test`: 11 files, 26 tests passed.
- Native SQLite API smoke test: scan persisted as `completed`; SG-101 transitioned with version `1 → 2`; comment and two audit events persisted; CSV import persisted one observation and inventory query returned it.
- Production boundary smoke test: non-demo routes show the Shopify authorization handoff; demo server exposes security headers; production configuration requires `DATABASE_URL` and attempts a PostgreSQL connection before listening.
- Shopify OAuth smoke test: local install endpoint returned a 302 to the Shopify authorization URL with read-only scopes, HTTPS callback, and an HttpOnly/SameSite state cookie; 12 files / 29 tests pass.
- Browser case workflow: SG-101 resolved using a real note field; audit timeline updated after reload; browser console had no new errors.

## Launch blockers

The application is not production-ready yet. The critical blockers are completing authenticated merchant sessions and OAuth callback persistence, PostgreSQL/Redis provisioning and repository wiring, XLSX/Shopify/Sheets connectors, durable reconciliation orchestration, authorization/tenant middleware, real report downloads, and the full acceptance/security test matrix.
