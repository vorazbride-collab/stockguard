# Security audit

## Verified controls

- Demo mode is rejected in production configuration.
- Health responses use `no-store` caching.
- Shopify webhook validation uses SHA-256 HMAC and timing-safe comparison.
- Shopify GraphQL requests require an explicit `.myshopify.com` shop domain and access token.
- No credentials or merchant data are committed in the implementation.

## Open high-priority controls

- Every merchant-owned record still needs database and application tenant scoping.
- Shopify ID-token validation and access-token exchange are not yet wired to a live app template.
- Rate limiting, CSRF policy, encrypted credential storage and audit logging remain to implement.
- CSV upload hardening and spreadsheet formula neutralization remain to implement.

No production security sign-off is claimed.
