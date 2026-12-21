# Audit log and idempotency

| Boundary | Idempotency key | Conflict rule |
|---|---|---|
| Incoming provider delivery | tenant/shop/integration/generation/provider delivery ID | identical hash ack, different body quarantine |
| File manifest | integration/partition/as_of/sha256 | exact replay no new snapshot; changed hash new version with approval |
| Page checkpoint | partition + provider cursor + revision | CAS; stale worker fenced, no lost cursor |
| Observation | scoped source record ID + revision + state | same hash ignore; conflicting same revision quarantine |
| Rule evaluation | snapshot pair + rule ID/version + map version + grain | replay same run; case upsert unique open fingerprint |
| Case action | actor/tenant/shop/case/action/request ID | if same hash return original result; CAS version; 409 conflict |
| Notification | case occurrence/channel/recipient/policy version | one logical dispatch, attempts logged |
| Billing usage | app/shop/period/logical unit | count once regardless retry |
| Privacy | provider request ID / validated scope | retry deletion; verify completion |

Lease version plus fencing token in DB; heartbeat cannot resurrect expired generation; external call outside DB transaction; commit requires active grant and lease. For external side effects record intended action before send, provider idempotency if available, unknown result verify before retry. No automated source mutation. Request idempotency key TTL 24h minimum with request hash, case/action audit durable per retention.

Audit records actor, scoped target, reason, correlation ID, timestamps, rules/entitlement/mapping versions, before/after hashes and minimal redacted identifiers—never token nor raw PII. Append-only app role; correction via new version. Authorized reviewer can export scoped audit; deletion/anonymization compliant with retention, audit cannot prevent required shop/customer erase. Tamper-evident daily digest (not blockchain). Tests simulate crash before/after publish, duplicate delivery, out-of-order and revoke while leased. [Events](event-bus-and-webhook-schemas.md).
