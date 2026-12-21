# Connector framework

Connector contract is declarative, provider capability-gated and tenant-bound. Adapter ID/version is immutable per observation. Every integration records provider, auth method, credential_ref, authorized permissions, declared resource coverage, source timezone, cadence target, last complete watermark, mapping version and health. Credentials encrypted via KMS envelope (per-environment keys, rotate, decrypt only service identity).

| Capability | Contract |
|---|---|
| authorize / revoke | Consent redirect or approved CSV setup, validate state/nonce and callback; persist granted scopes only; revoke/disconnect stops pulls |
| describe | Resource kinds and fields, endpoint/version, read-only permission, page/cursor shape, snapshot vs delta, required manifest, timezone, quotas, allowed rules |
| initial baseline | Full immutable manifest; bulk query if supported else paged cursor; validate row count/completeness; source version and hashes |
| incremental | Provider cursor + overlap window, point read after webhook, dedupe source key/version/content; checkpoint atomic with accepted batch |
| webhook | Validate raw signed body before parse; recognize delivery ID, tenant and event type; durable inbox then acknowledge; wake up fetch, no blind ordering assumptions |
| poll | Per-resource cadence and fairness; scheduled anti-entropy after webhook gap; handle explicit terminal page; compare only closed window |
| refresh credentials | Serialize refresh per integration, rotate ciphertext, mark reauth on nontransient auth error |
| normalize | Map field semantics, unit/currency/state and source version, quarantine rejected rows, retain safe evidence ref |
| health | Last successful complete watermark, lag, throttles, partial/error, granted capability; never claim source healthy solely from heartbeat |

## Scheduling policy
GraphQL Admin is cost-based per app+shop. Read response throttle status, reserve budget (target 60–75% restore rate), reduce query fields/fanout, adapt concurrency. API 2026-01+ bulk support allows multiple operations but MVP cap one query/shop; track operation ID, poll status and verify completion, download with expiry, retry missing work. Vendor limits from actual response/contract, honor Retry-After; capped exponential jitter and circuit breaker. Retry only idempotent operations, transient network/429/5xx; terminal auth/schema to DLQ. No scraping merchant accounts or hidden app data.

## CSV contract
Signed upload URL bound to tenant/integration; allow CSV/JSON only in MVP, content/malware check, maximum 50 MB per chunk, UTF-8 normalization, no macro/formula execution, explicit currency/unit/timezone, manifest expected partition and row count. Parse streaming; quarantine invalid rows; no completeness eligibility if rejected required rows. Retain raw short-lived; previews redact PII. Source authority user-approved and audited.

## Certification
Test target account installation, permission revocation, 429, cursor resume, duplicate webhook, late events, schema drift, incomplete/export checksum, coverage semantics and deletion. Connector card exposes certified rule capability, version, region and remaining limitations. [Webhook spec](../03-api-and-contracts/external-webhook-ingestion-spec.md).
