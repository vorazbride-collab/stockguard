# Data retention and archival policy

Default ceilings, not minimum retention obligations. Merchant settings, source terms, GDPR/CCPA and Shopify requests can require shorter. Legal holds case-specific, authorized counsel, limited records and separate access. Delete by applicability; no blanket claim that financial data is exempt.

| Data | Active retention target | Deletion/archival |
|---|---|---|
| Raw webhook/file | 7 days standard, ≤30 days if explicit diagnostic requirement | encrypted private object, TTL; delete sooner on request |
| Canonical observations/snapshots | 90/180/365 day tier ceiling | downsample older nonpersonal aggregates if consent; source link removed safely |
| Cases/evidence/outcomes | 90/180/365 day tier ceiling | scoped export before normal expiry; delete/anonymize on request, no false verification |
| Inbox/outbox and dedup keys | 30 days operational; minimal longer dedup as needed | redact payload; preserve logical key only if nonidentifying |
| Usage/subscription | accounting/legal needs, minimal billing refs | counsel-defined retention; separate non-merchant obligations |
| Audit | 365 day operational ceiling unless policy/law | redact/remove customer/shop identifiers as required |
| Logs/traces | 30 days, aggregated metrics 90 days | no raw PII or secrets |
| Backups | rolling 30-day expiry, encrypted | restore isolated, apply deletion ledger before field access |
| Credentials | active installation/integration only | revoke/delete immediately on disconnect/uninstall |

Uninstall stops pulls, workers, notifications and tokens immediately; mandatory shop/redact triggers scoped erase, generally within 30 days from uninstall unless law varies. Customer request: correlate order/customer IDs using approved minimal mapping; delete targeted raw and derived, case evidence redacted/recompute; data request secure export. Verify completeness across DB, object storage, Redis, index, analytics, dispatch. Deletion ledger records nonpersonal request ID/time/result; backup reapply before restore. Agency revocation removes access not independent merchant data unless requested. [Privacy](../01-shared-platform-architecture/security-compliance-and-privacy.md).
