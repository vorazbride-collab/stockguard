# External webhook ingestion

Shopify event/webhook and certified external provider adapters receive HTTPS at separate versioned routes. Verify correct official signature scheme against raw bytes BEFORE JSON parse; Shopify HMAC base64 computed using proper app secret, constant-time comparison with designated version-specific header. Confirm exact header naming/topic enumeration and retry deadline against pinned version; provider delivery ID/event ID from verified delivery. Never infer tenant from untrusted payload: resolve installed app/shop binding, verify topic/grant and generation; compliance routes handle uninstalled binding.

| Stage | Requirement |
|---|---|
| Edge | HTTPS and request-size limit 2 MB for webhook (larger file signed upload), rate-limit abuse without blocking legitimate compliance |
| Verify | Signature, required headers, account/topic, replay ID; validation failure 401/400; no body logging |
| Persist | Durable inbox row plus hash and minimal encrypted raw pointer; unique delivery key; identical duplicate ack; conflicting hash quarantine |
| Respond | 2xx only after durable commit, aim p95 <1s; never wait on reconciliation or provider API; transient storage failure 503 |
| Process | Version schema validation, tenant-scoped queue, bounded retry/dead-letter; webhook as wake-up to authoritative pull, not universal complete state |
| Monitor | Receipt count, verification rejection, duplicate count, lag, schema errors, DLQ and source health; no raw PII |
| Compliance | customers/data_request, customers/redact, shop/redact accepted regardless entitlement; secure export/deletion workflow and proof |
| Recover | Scheduled anti-entropy fetch, resnapshot after gap, backfill bounded window preserving idempotency |

Provider callbacks signed per documented provider contract, nonce/time window and tenant-specific key where supported; unsigned feeds only via merchant-authorized file import. Opt-in partner heartbeat includes source/version/watermark/count—not access to third-party internals. Outbound webhook separately signed with delivery ID timestamp, HTTPS allowlist, retry/rotation, no PII. [Event envelope](../02-data-architecture/event-bus-and-webhook-schemas.md) · [Delivery verification](https://shopify.dev/docs/apps/build/events/verify-deliveries).
