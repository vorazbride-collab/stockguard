# Event bus and event schemas

At-least-once transport; PostgreSQL inbox and transactional outbox authoritative, BullMQ/Redis fanout. Broker IDs never replace provider event IDs. Evidence pointer, not raw PII, in payload. Webhook envelope is INTERNAL normalized format after signature verification, not a claimed Shopify payload.

## Accepted envelope (JSON Schema)
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Guard signed webhook accepted envelope v1",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "schema_version",
    "tenant_id",
    "shop_id",
    "installation_generation",
    "integration_id",
    "delivery_id",
    "topic",
    "received_at",
    "body_sha256",
    "snapshot_ref"
  ],
  "properties": {
    "schema_version": {
      "const": 1
    },
    "tenant_id": {
      "type": "string",
      "format": "uuid"
    },
    "shop_id": {
      "type": "string",
      "format": "uuid"
    },
    "installation_generation": {
      "type": "integer",
      "minimum": 1
    },
    "integration_id": {
      "type": "string",
      "format": "uuid"
    },
    "delivery_id": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "topic": {
      "type": "string",
      "minLength": 1
    },
    "event_at": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time"
    },
    "received_at": {
      "type": "string",
      "format": "date-time"
    },
    "body_sha256": {
      "type": "string",
      "pattern": "^[0-9a-f]{64}$"
    },
    "snapshot_ref": {
      "type": "string",
      "format": "uuid"
    }
  }
}
```

## Discrepancy event (JSON Schema)
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Guard discrepancy event v1",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "schema_version",
    "event_id",
    "event_type",
    "tenant_id",
    "shop_id",
    "app_id",
    "case_id",
    "case_version",
    "rule_id",
    "rule_version",
    "cluster_key",
    "severity",
    "confidence",
    "impact",
    "occurred_at",
    "correlation_id"
  ],
  "properties": {
    "schema_version": {
      "const": 1
    },
    "event_id": {
      "type": "string",
      "format": "uuid"
    },
    "event_type": {
      "enum": [
        "case.opened",
        "case.updated",
        "case.resolved",
        "case.reopened",
        "case.false_positive"
      ]
    },
    "tenant_id": {
      "type": "string",
      "format": "uuid"
    },
    "shop_id": {
      "type": "string",
      "format": "uuid"
    },
    "app_id": {
      "enum": [
        "stock-guard",
        "revenue-guard",
        "purchase-guard",
        "refund-guard",
        "sync-guard"
      ]
    },
    "case_id": {
      "type": "string",
      "format": "uuid"
    },
    "case_version": {
      "type": "integer",
      "minimum": 1
    },
    "rule_id": {
      "type": "string",
      "pattern": "^[A-Z]{2}-[0-9]{2}$"
    },
    "rule_version": {
      "type": "integer",
      "minimum": 1
    },
    "cluster_key": {
      "type": "string",
      "maxLength": 128
    },
    "severity": {
      "enum": [
        "P0",
        "P1",
        "P2",
        "P3"
      ]
    },
    "confidence": {
      "enum": [
        "exact",
        "reviewed",
        "tentative",
        "insufficient"
      ]
    },
    "impact": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "kind",
        "amount_minor",
        "currency",
        "basis"
      ],
      "properties": {
        "kind": {
          "enum": [
            "estimated_exposure",
            "verified_recovered",
            "verified_avoided",
            "liability",
            "labor",
            "unknown"
          ]
        },
        "amount_minor": {
          "type": [
            "integer",
            "null"
          ]
        },
        "currency": {
          "type": [
            "string",
            "null"
          ],
          "pattern": "^[A-Z]{3}$"
        },
        "basis": {
          "type": "string",
          "maxLength": 500
        }
      }
    },
    "occurred_at": {
      "type": "string",
      "format": "date-time"
    },
    "correlation_id": {
      "type": "string",
      "format": "uuid"
    }
  }
}
```

## Topic and delivery contract
| Topic | Producer | Consumers | Dedupe |
|---|---|---|---|
| source.delivery.accepted | inbox | connector fetch/normalize | integration + delivery ID + generation |
| snapshot.completed | connector | normalization, rule planner | snapshot ID + hash |
| source.health.changed | connector | health UI, dispatch | source/version |
| case.opened/updated/resolved/reopened/false_positive | reconciliation/case service | alert, ROI projections | event ID / aggregate version |
| entitlement.changed | billing | worker, UI | subscription version |
| compliance.delete.requested | privacy service | deletion orchestrator | provider request ID |
| notification.dispatch.completed | notification | audit/health | dispatch ID + attempt |

Consumer validates schema, scope and version, persists dedupe key before effects atomically where possible; retries bounded transient, DLQ for schema or auth, replay explicit interval. Publish outbox only after commit; mark published after acknowledgment, duplicates acceptable. Old event version remains parseable through rolling deploy; new required fields major version/topic, additive optional fields minor version. Per aggregate order by version, reject stale update; resnapshot missing sequence. Unknown impact requires nullable amount/currency and basis; amount-bearing impacts require valid currency and finite amount. [Webhook ingress](../03-api-and-contracts/external-webhook-ingestion-spec.md).
