# Internal API design standards

REST JSON /v1 for embedded admin, app-specific installation authenticated by App Bridge ID token. Backend worker contracts internal service identity, no use of user token for background pulls. Tenant/shop not authoritative from client; validate requested shop through membership and installation. API always verifies entitlement and role.

| Surface | Method / behavior |
|---|---|
| integrations | GET list; POST import/connect request; DELETE revoke, admin only |
| snapshots/imports | POST create validated upload intent; POST finalize manifest; GET job status |
| mappings | GET versions; POST propose/approve version; server previews conflicts |
| cases | GET cursor list/filter; GET detail with evidence; POST action with expected_version and reason |
| report | GET exposure/verified totals by native currency and date; export asynchronous |
| health | GET source coverage; no secrets or misleading healthy zero |
| rules | GET versions; PATCH configuration with optimistic version; admin |
| entitlement | GET active approved plan, usage and available channels |
| compliance | verified provider webhook, always enabled regardless billing |

Content-Type application/json, UTC ISO8601, UUID opaque IDs, exact minor units integer, currency explicit, nullable unknown; quantities decimal string for fractional UOM. Cursor opaque, stable ordering by updated_at,id, max page 100, filter allowlist. No client-controlled tenant query bypass. Error envelope code,message,correlation_id,retryable; 400 validation,401 auth,403 role/entitlement,404 unavailable/other tenant,409 version/idempotency conflict,413 payload cap,422 incompatible mapping,429 retry-after,503 dependency. Do not expose SQL or raw credentials. POST idempotency key for side effects; same key + different payload 409. OpenAPI contract covers shared core endpoints; connector-specific OAuth and vendor graphs verified separately. [OpenAPI](openapi-shared-core.yaml).
