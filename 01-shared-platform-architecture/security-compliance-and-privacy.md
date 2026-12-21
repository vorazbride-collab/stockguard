# Security, compliance and privacy

Security by design; no claim of SOC 2, PCI certification or statutory compliance without assessment. Merchant controls source permission and data purposes; data processing terms and subprocessors disclosed. No PAN, CVV, bank login, payment initiation, shopper contact/address by default; protected customer data approval for eligible order/return fields; request only fields necessary.

| Risk | Control / test |
|---|---|
| Tenant leakage | RLS+composite keys, API membership, per-tenant objects and signed URLs; cross-tenant test all endpoints/workers |
| Credential theft | KMS envelope encryption, no secrets in logs/jobs/export, rotation and revocation; separate prod/nonprod |
| Spoofed webhook | Raw body HMAC or provider verified signature, constant-time compare, tenant/installation binding, replay dedup |
| Untrusted files | Size/type limit, malware scan, formula injection-safe export, non-executable parse, quarantine |
| SSRF / injection | Strict outbound HTTPS destinations and DNS/IP validation, schema validation, parameterized DB; no arbitrary provider URL from payload |
| Privilege escalation | Role/purpose/entitlement on server, short-lived ID token, anti-CSRF, audit every privileged change |
| Unauthorized support | Explicit merchant-approved time-limited access, separate support identity, audit and redact |
| Data minimization | Allowlist fields, tokenize business identifiers if possible, exclude buyer PII from metrics/notifications, encrypted TLS1.2+ |
| Recovery | Encrypted backups & recovery tests; delete ledger reapplied before restore access |
| Vulnerable release | SCA/SAST/secrets scanning, dependency pinning, threat model and incident playbook; independent testing pre enterprise tiers |

Mandatory Shopify compliance webhooks customers/data_request, customers/redact, shop/redact accepted and processed even when billing revoked. Verify identity/signature; durable request log; find scoped data by shop/customer/order refs, export securely or delete/anonymize; delete connected raw objects, normalized rows and derived data; document any legally required exception and deadline with counsel; generally merchant data deleted within 30 days of uninstall per Shopify. Stop jobs immediately at uninstall. GDPR/CCPA rights requests managed through verified merchant process, not generic support channel. Record completion evidence with minimal nonidentifying metadata. Retention and backup handling [policy](../02-data-architecture/data-retention-and-archival-policy.md). Security incident isolate, revoke, preserve necessary evidence, consult legal notification obligations and communicate known facts. No autonomous financial action.

Sources [protected data](https://shopify.dev/docs/apps/launch/protected-customer-data) and [privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance), checked 2026-12-21.
