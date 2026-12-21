# Support escalation and incident runbooks

Pilot business-hours support, not blanket 24/7 promise. P0 incident paging to named available owner; enterprise coverage only staffed. Do not ask merchants for passwords, raw card data, or broad customer exports. Verify support requester membership and purpose.

| Severity | Example | Initial response target (staffed) |
|---|---|---|
| P0 | tenant leak, incorrect verified financial claim, unsafe repeat billing | immediate isolation/page; acknowledgement ≤30m |
| P1 | missing critical data/queue outage, widespread alert failure | acknowledge ≤2h business hours |
| P2 | mapping issue, individual connector degraded | ≤1 business day |
| P3 | question / feature request | ≤2 business days |

| Incident | Detect | Immediate mitigation | Recover / verify |
|---|---|---|---|
| Provider outage / throttling | 429, 5xx, circuit, stale watermark | pause affected pulls, mark degraded, preserve checkpoint; no business assertion | honor retry, test sample, resume bounded backfill, reconcile counts, no alert storm |
| Revoked token | nontransient auth denial | stop jobs and dispatch dependent comparisons, mark reauth | merchant authorized reconnect, new generation and complete baseline |
| Partial import | manifest mismatch/rejects | quarantine, mark health, no zero inventory/absent payment inference | reupload missing partitions, validate hash/totals, rerun |
| Duplicate/replay | unique conflict, high dispatch attempts | freeze affected route on conflicting hash, retain case | audit key/lease/outbox; replay same ID safely, verify no duplicate impact/billing |
| Wrong economic estimate | merchant adjudication / anomaly | disable rule, label estimates under review; do not silently alter verified results | correct map/rule version, reviewer approves correction, notify affected merchant |
| Data/security incident | unusual access/log/merchant report | revoke access/keys, isolate tenant route, preserve limited evidence, page security; consult legal | scope affected data, comply applicable notifications, remediate, verify isolation and privacy |
| Billing state mismatch | active status differs plan | stop new premium monitoring, no new charge, preserve history/compliance | reconcile approved subscription/event, correct entitlement, verify merchant statement |
| Disaster recovery | DB/object unavailable | declare degraded, stop mutation/dispatch | restore isolated, apply deletion ledger, validate tenant/credentials and cursors, RPO/RTO test, staged resume |

Every incident records start, impacted app/shop scope, correlation, evidence, owner, actions, status communications, resolution and follow-up prevention. Postmortem within 5 business days, blame-free root cause, measured detection/recovery, test and owner. Support cannot resolve financial or inventory source records; advise approved merchant owner and verify new evidence. [Observability](../01-shared-platform-architecture/observability-and-sla-spec.md) · [Privacy](../01-shared-platform-architecture/security-compliance-and-privacy.md).
