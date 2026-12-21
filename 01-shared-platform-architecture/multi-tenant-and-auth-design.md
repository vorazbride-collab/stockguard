# Multi-tenant and authentication design — ADR-002

Shared PostgreSQL schema with tenant_id everywhere and shop_id when shop scoped; RLS default deny, composite keys/FKs, service role not table owner nor BYPASSRLS. Set request context within transaction via trusted server, never pooled session leakage. An independent merchant billing entity is tenant; shop belongs to tenant through verified installation linkage. A Shopify staff user may belong to multiple tenants; selected shop and membership verified every request. Agency membership explicit per shop, revocable, no implicit all-client access.

| Principal | Actions |
|---|---|
| Owner/admin | Authorize sources, team, approved mappings, rule and billing; export/delete scope |
| Analyst | Read authorized data, acknowledge/assign/review cases, record action; no credential, billing or team changes |
| Finance reviewer | Approve verified economic outcome, reject/adjust evidence; no payment mutation |
| Viewer | Read scoped dashboard and case; no changes |
| Service worker | Least-privilege tenant/job-scoped claims, bounded execution, no arbitrary tenant selection |
| Support | Denied by default; merchant-authorized time-bound scoped break-glass, audited, redact evidence |

## Authentication sequence
1. Embedded App Bridge supplies short-lived ID token (previously session token); server authenticates signature, issuer, audience/app client ID, destination/shop, expiration/not-before and appropriate context through official library. Do not trust query string shop or merchant token as authorization.
2. Token exchange on server obtains appropriate online/offline access per approved Shopify flow. Store app/shop/install identity and provider access ciphertext only; background jobs use required approved offline access with revocation handling. No access token to browser, logs or queue.
3. Verify installation active, tenant relation, user membership, app entitlement. Request selects shop within server-verified membership. Anti-CSRF for state changes plus token verification; no third-party cookie dependency.
4. Resolve internal service job via tenant/shop/integration key, encrypted credential reference only. Recheck tenant status and revocation before each job and before commit.
5. Uninstall: mark revoked, stop dispatch/jobs, remove grant, enqueue compliance cleanup. Reinstall new generation, never silently restore old deleted data.

## Acceptance
Test ID token invalid signature/expiry/audience/different shop, cross-tenant guessed UUIDs, SQL joins with wrong shop, bulk export, queue replay after uninstall, membership revocation, support access expiry and pooled connections. Return 404 for inaccessible object, 401 for invalid token, 403 for valid but forbidden action. No tenant-specific error detail in public response.

[Schema](../02-data-architecture/multi-tenant-database-schema-spec.md) · [Privacy](security-compliance-and-privacy.md) · [Shopify ID tokens](https://shopify.dev/docs/apps/build/authentication-authorization/id-tokens).
