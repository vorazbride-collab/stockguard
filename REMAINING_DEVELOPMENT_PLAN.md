# Remaining StockGuard development plan

This plan follows the audit, not prior progress claims. Work is ordered by dependencies and the no-charge constraint.

## P0 — critical release blockers

| Task | Dependency | Can engineering do now? | Acceptance evidence |
|---|---|---|---|
| Create authenticated tenant/session repository with encrypted Shopify token storage | PostgreSQL, app secret | Partially; schema/utilities can be built now | OAuth callback stores/retrieves session; token never logs; revoked session blocks requests |
| Add authentication and tenant authorization middleware | Session repository | Yes after repository contract | Every API derives tenant from authenticated session; cross-tenant tests return 403/404 |
| Execute PostgreSQL migrations and replace demo API repositories | PostgreSQL service | Code can be prepared; runtime needs service | Migration succeeds; data survives restart; RLS/constraints verified |
| Implement real Shopify inventory/product/location synchronization | App credentials, development store | Connector code can proceed; live verification waits for store | Authorized read sync persists watermarks, quantities and errors; rate-limit/retry tests pass |
| Implement reconciliation orchestration and durable discrepancy clustering | DB, mappings, source observations | Yes in fixture mode now | Import/Shopify observations → SG rules → one persisted case per fingerprint → scan history |
| Add secure privacy/offboarding paths | Auth, policy decision | Code can be built; legal details needed for copy | Export/delete tenant, Shopify privacy/uninstall handlers, jobs revoked, audit retained per policy |
| Provision worker and Redis queue | Redis | Worker code can be built now; runtime waits for service | Retry/dead-letter/scheduled job integration tests and observable worker health |
| Complete billing test-mode and server-side entitlements | Shopify app | Can build contracts now; live test waits for app | Test subscription changes limits; unauthorized feature is rejected server-side |

## P1 — essential MVP functionality

| Task | Dependency | Can engineering do now? | Acceptance evidence |
|---|---|---|---|
| Mapping suggestions/approval/collision quarantine | Canonical DB + source rows | Yes in SQLite fixture first | 10-row preview, approve/reject, collision quarantine and mapping audit |
| CSV import preview/commit and XLSX support | Import repository | Yes | Invalid files never commit; valid files persist with audit and downloadable errors |
| Real discrepancy list, filters, assignment and comments | Auth + cases repository | Yes in SQLite/API first | Filters query records; assignment/comments/resolve/reopen persist and enforce roles |
| Source health/sync history/error retry UI | Sync records + worker | Yes | UI reflects real statuses and retry result, not local text changes |
| Alerts and local notification transport | Redis/outbox | Yes with local transport | Threshold rule creates one notification; retry and dedupe tested |
| Reports and real exports | Query layer | Yes for CSV first | Download contains current persisted data and filters; no hardcoded metrics |
| Dashboard/analytics/financial metrics from queries | Cases, observations, financial evidence | Yes after repositories | Values reconcile with rows and case states; unknown amounts remain unknown |
| Onboarding/settings persistence | Tenant settings + source checks | Yes | Step progress/thresholds persist and reflect completed operations |
| Playwright route/control matrix | Running app | Yes | Every route, important button, filter, form and theme breakpoint has assertions |

## P2 — production-quality improvements

- CSP with nonce/hash strategy and stricter cookie/session policy.
- Structured audit logs, request IDs, redaction and operational dashboards.
- Backup automation, restore drill, migration rollback/runbook and retention controls.
- Coverage thresholds, fuzz/property tests for CSV and rule boundaries, dependency/security scanning.
- Accessibility review, mobile polish, loading/error/empty states and Polaris/App Bridge alignment.
- Reviewer instructions, support/FAQ content, screenshots and installation documentation.

## P3 — future enhancements

- XLSX/Google Sheets scheduled connector after CSV MVP is stable.
- eBay/Amazon/ERP adapters only after seller authorization and source semantics are validated.
- Additional marketplace connectors, advanced root-cause analytics and richer alert channels.
- Custom domain, multi-region scaling and paid infrastructure only after free-tier validation.

## Independent work sequence

Engineering can continue immediately with mapping schema/API, PostgreSQL repository tests using a test harness, reconciliation orchestration against fixtures, case list/assignment APIs, report CSV generation, settings persistence, and Playwright tests. Human input is only required for provider accounts, HTTPS/hosting choice, legal details, development-store authorization and final public deployment/submission.
