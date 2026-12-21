# Code review and release checklist

## Required merge review
- [ ] Contract, rule ID, rule version and acceptance criteria traceable.
- [ ] No unapproved scope, external mutation, private app access or hidden data sharing.
- [ ] Tenant/shop binding, RLS, roles, entitlement, worker revoke and composite FK tested.
- [ ] Currency/minor units/UOM, state mapping, timestamps, grace and unknown semantics correct.
- [ ] Idempotency, duplicate delivery, late/out-of-order, partial snapshot, retries/circuit breaker and CAS verified.
- [ ] Evidence lineage, case/economic cluster, no duplicate savings, estimate vs verified UI.
- [ ] No PII/secret logs, exports formula-safe, signed URLs expiry and tenant scope; retention/deletion tested.
- [ ] Accessibility and responsive layout; no misleading zero/savings or unsupported state.
- [ ] Tests, OpenAPI/events compatibility, migration plan, index/performance and rollback reviewed.

## Deployment and rollback checklist
- [ ] Dev/staging test install, provider scopes and event enum pinned, current Shopify review requirements verified.
- [ ] Backups tested, telemetry and incident channels configured; on-call owner named.
- [ ] Canary 1–2 design shops with feature flag, compare fixture and adjudicated sample, watch freshness/error/alert rates.
- [ ] If security or financial evidence anomaly, isolate and disable impacted rule/integration immediately; stop sends, preserve minimal evidence, notify as required.
- [ ] Approved release logs version, migration status, customer notes and rollback flag; verify behavior post deploy.
- [ ] After rollback check old schema/event compatibility, queues/cursors, no duplicate cases or notifications.

No checkbox is satisfied by documentation alone; attach actual test evidence before shipping. [CI/CD](ci-cd-and-environment-strategy.md) · [Runbooks](../08-go-to-market-and-operations/support-escalation-and-runbooks.md).
