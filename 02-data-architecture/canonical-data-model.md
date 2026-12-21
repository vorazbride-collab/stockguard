# Canonical data model

Entity names are domain contracts, not executable migrations. All timestamps TIMESTAMPTZ UTC, source timezone retained. All amount fields are signed decimal minor units with ISO currency/exponent; quantities DECIMAL when UOM fractional. Stable internal UUID plus scoped external identity and immutable source reference; no globally unique SKU assumptions. Tenant/shop mandatory except global SubscriptionTier. Null indicates unavailable, not zero.

| Entity | Fields (types / domain) | Keys and grain | Invariant |
| --- | --- | --- | --- |
| Tenant | id UUID, legal_entity_key TEXT, status ENUM, region TEXT, default_currency CHAR(3), created_at TIMESTAMPTZ | id; unique active legal_entity_key within verified ownership | Billing entity; status active/revoked/deleting/deleted |
| Shop | tenant_id UUID, id UUID, shop_gid TEXT, myshopify_domain TEXT, status ENUM, timezone TEXT | tenant,id; unique verified shop_gid within active tenant | Canonical shop identity, distinct from domain aliases |
| Installation | tenant_id, shop_id, app_id ENUM, generation INT, granted_scopes TEXT[], state, installed_at, revoked_at, token_ref UUID | tenant,shop,app,generation; unique active generation | Separate Shopify grant and scope; never share token |
| Membership | tenant_id, shop_id, user_subject TEXT, role ENUM, status, expires_at | tenant,shop,user,role | Explicit shop role; agency delegation separately verified |
| ConnectedIntegration | tenant_id,shop_id,id UUID, provider TEXT, account_key TEXT, capability_version TEXT, purpose_set TEXT[], credential_ref UUID, health ENUM, cadence_s INT, last_complete_at | tenant,shop,id; unique provider/account per purpose | Encrypted credential ref, source authorization and current state |
| SyncCursor | tenant_id,shop_id,integration_id, resource_kind TEXT, partition_key TEXT, cursor TEXT, watermark TIMESTAMPTZ, version BIGINT, lease_token UUID | tenant,shop,integration,kind,partition | Compare-and-swap checkpoint; only advance after complete page |
| ExternalSnapshot | tenant_id,shop_id,id UUID,integration_id, kind, partition, captured_at, source_as_of, complete BOOL, object_ref, sha256 CHAR(64), row_count BIGINT, schema_version | tenant,shop,id; unique integration/partition/as_of/hash | Immutable manifest, raw blob short-lived |
| MappingVersion | tenant_id,shop_id,id UUID, source_pair TEXT, version INT, approvals, effective_at | tenant,shop,id; unique source_pair/version | Approved identity, currency/UOM/state transforms; ambiguity quarantined |
| SKUMap | tenant_id,shop_id,map_version_id,item_id, external_key TEXT, location_key TEXT, uom_ratio DECIMAL, relation_type ENUM | tenant,shop,map_version,external_key,location_key | Mapping identity, BOM relation explicit; no implicit collisions |
| CanonicalOrder | tenant_id,shop_id,id UUID, external_order_id TEXT, channel, status, currency, amount_minor BIGINT, created_at, source_revision, snapshot_id | tenant,shop,id; unique source+external ID/revision in observations | Orders minimize protected fields; native amount and status |
| OrderLine | tenant_id,shop_id,order_id,line_id TEXT,item_id, qty DECIMAL, eligible_amount_minor BIGINT,currency | tenant,shop,order,line | Source line grain, split fulfillments separate |
| CanonicalInventoryItem | tenant_id,shop_id,id UUID, shop_inventory_gid TEXT, sku TEXT, tracked BOOL, base_uom TEXT, active BOOL | tenant,shop,id; unique inventory GID | Item identity, SKU not globally unique |
| Warehouse | tenant_id,shop_id,id UUID, source_location_key TEXT, location_group TEXT, timezone, active | tenant,shop,id; external scoped key | Location and shared pool mapping |
| InventoryObservation | tenant_id,shop_id,id UUID,item_id,warehouse_id,source_id,quantity_state ENUM,qty DECIMAL,as_of,revision,snapshot_id | tenant,shop,id; unique source/item/location/state/revision | Append-only quantity state, no mixing ATP/on-hand |
| InventoryMovement | tenant_id,shop_id,id UUID,item_id,warehouse_id,delta_qty,reason,occurred_at,source_ref,snapshot_id | tenant,shop,id; source event key | Signed movement with cutoff and UOM |
| CanonicalPayout | tenant_id,shop_id,id UUID,provider_account,key TEXT,status,currency,net_minor,expected_at,posted_at,snapshot_id | tenant,shop,id; unique source/payout reference | Payout schedule and observed native amount |
| PaymentTransaction | tenant_id,shop_id,id UUID,order_id nullable,provider_account,source_txn_key,type,status,amount_minor,fee_minor,currency,occurred_at,snapshot_id | tenant,shop,id; unique provider account/txn ID | Signed captures/refunds/disputes/reserves |
| SettlementLine | tenant_id,shop_id,id UUID,payout_id,txn_id nullable,source_line_key,net_minor,currency,occurred_at,snapshot_id | tenant,shop,id; unique source payout/line | Line-level payout evidence, reversal explicit |
| BankReceipt | tenant_id,shop_id,id UUID,masked_account_ref,trace_ref,net_minor,currency,posted_at,snapshot_id | tenant,shop,id; unique source/trace/revision | No full bank account number |
| FeeSchedule | tenant_id,shop_id,id UUID, provider_account,version,percent_decimal,fixed_minor,currency,effective_from,effective_to,approval_ref | tenant,shop,id; unique provider/version/currency | Verified contract effective interval |
| FXRate | tenant_id,shop_id,id UUID,base_currency,quote_currency,rate DECIMAL,as_of,source_ref,approved_by | tenant,shop,id | Explicit conversion basis |
| CanonicalRefund | tenant_id,shop_id,id UUID,order_id,provider_ref,return_id nullable,amount_minor,currency,status,created_at,snapshot_id | tenant,shop,id; unique source/refund ID | Tender, status and reversal independently recorded |
| ReturnAuthorization | tenant_id,shop_id,id UUID,order_id,rma_key,policy_version,status,created_at,snapshot_id | tenant,shop,id; source RMA unique | Eligibility decision and policy |
| ReturnLine | tenant_id,shop_id,rma_id,line_id,order_line_id,item_id,qty,eligible_minor,currency | tenant,shop,rma,line | Mapping to fulfilled and refundable quantity |
| ReceiptLine | tenant_id,shop_id,id UUID,ref_kind,ref_id,line_ref,warehouse_id,item_id,qty,disposition,received_at,snapshot_id | tenant,shop,id; source_receipt event unique | Accepted/damaged/inspection, PO or RMA reference |
| Shipment | tenant_id,shop_id,id UUID,reference_kind,ref_id,tracking_token,status,last_checkpoint,source_id,snapshot_id | tenant,shop,id | Carrier checkpoint not proof of receipt |
| PolicySnapshot | tenant_id,shop_id,id UUID,policy_kind,version,effective_at,approved_config JSON,approval_ref | tenant,shop,id; unique kind/version | Merchant return/refund and buffer exceptions |
| Supplier | tenant_id,shop_id,id UUID,source_supplier_key,display_name,terms_version,active | tenant,shop,id; source key unique | Supplier mapping, no unnecessary contact info |
| CanonicalPurchaseOrder | tenant_id,shop_id,id UUID,supplier_id,po_key,revision,status,approved_at,due_at,currency,snapshot_id | tenant,shop,id; unique supplier/PO/revision | Latest approved revision at event time, preserve history |
| PurchaseOrderLine | tenant_id,shop_id,po_id,line_id,item_id,warehouse_id,ordered_qty,cancelled_qty,unit_cost_minor,currency,uom,due_at | tenant,shop,po,line | Approved ordered quantity and cost basis |
| ASN | tenant_id,shop_id,id UUID,po_id,line_ref,dispatched_qty,eta,source_key,snapshot_id | tenant,shop,id | Supplier shipment commitment |
| SupplierInvoiceLine | tenant_id,shop_id,id UUID,supplier_id,po_line_ref,invoice_ref,qty,unit_cost_minor,currency,issued_at,snapshot_id | tenant,shop,id | Billed quantities; no payment mutation |
| DemandObservation | tenant_id,shop_id,id UUID,item_id,warehouse_id,window_start,window_end,units,method_version,confidence | tenant,shop,id | Demand basis, exclude unobservable demand |
| EntityObservation | tenant_id,shop_id,id UUID,source_id,entity_kind,logical_key,canonical_hash,normalized_fields,revision,watermark,snapshot_id | tenant,shop,id | Generic source/dest field and checksum diff |
| SyncExpectation | tenant_id,shop_id,id UUID,source_pair,entity_kind,partition,transform_version,sla_seconds,enabled | tenant,shop,id | Declared mirror/filter semantics |
| DeliveryReceipt | tenant_id,shop_id,id UUID,source_id,delivery_id,topic,event_at,received_at,body_hash,status | tenant,shop,id; unique source/delivery ID | Inbox identity, signed source |
| DiscrepancyCase | tenant_id,shop_id,id UUID,app_id,rule_id,rule_version,fingerprint,economic_cluster,status,severity,confidence,impact_kind,impact_minor nullable,currency nullable,assignee nullable,version,first_detected_at,last_seen_at,resolved_at nullable | tenant,shop,id; partial unique open fingerprint | Case lifecycle, risk estimate separate from outcome |
| CaseEvidence | tenant_id,shop_id,id UUID,case_id,snapshot_id,source_ref,observed_at,field_path,safe_value,normalized_value,match_confidence,hash | tenant,shop,id; case/source/version unique | Append-only redacted evidence, immutable lineage |
| VerifiedOutcome | tenant_id,shop_id,id UUID,case_id,economic_cluster,kind,net_minor,currency,verified_at,reviewer,evidence_ref,version | tenant,shop,id; unique approved economic cluster/category where current | Human approved economic outcome, correction by supersession |
| AlertRule | tenant_id,shop_id,id UUID,app_id,rule_id,version,threshold JSON,grace_s,policy_state,approved_by | tenant,shop,id; rule/version unique | Versioned configurable tolerances and eligibility |
| NotificationDispatch | tenant_id,shop_id,id UUID,case_id,revision,channel,recipient_ref,policy_version,status,attempts,next_attempt_at | tenant,shop,id; unique logical dispatch key | No raw sensitive body |
| SubscriptionTier | app_id,plan_handle,version,price_minor,currency,source_cap,history_days,cadence_s,usage_unit,limit_count,channels | app,plan,version | Global non-merchant price config; immutable |
| SubscriptionState | tenant_id,shop_id,app_id,external_sub_id,plan_handle,entitlement_version,status,period_start,end | tenant,shop,app; unique accepted subscription ID | Verified plan state; separate app |
| UsageMeter | tenant_id,shop_id,app_id,period_start,logical_unit_key,unit_kind,recorded_at | unique tenant/shop/app/period/unit | Distinct logical units, dedupe retries |
| AuditLog | tenant_id,shop_id,id UUID,actor_type,actor_ref,action,target_ref,reason,prior_hash,new_hash,at,correlation_id | tenant,shop,id; indexed target/at | Append-only minimal audit; privacy deletion eligible |
| OutboxEvent | tenant_id,shop_id,id UUID,event_type,schema_version,aggregate_id,sequence,payload_ref,created_at,published_at | tenant,shop,id; unique aggregate/sequence | Transactional publish, no full PII |

```mermaid
erDiagram
 TENANT ||--o{ SHOP : owns
 SHOP ||--o{ INSTALLATION : installs
 SHOP ||--o{ CONNECTED_INTEGRATION : authorizes
 CONNECTED_INTEGRATION ||--o{ SYNC_CURSOR : checkpoints
 CONNECTED_INTEGRATION ||--o{ EXTERNAL_SNAPSHOT : records
 SHOP ||--o{ CANONICAL_INVENTORY_ITEM : tracks
 SHOP ||--o{ WAREHOUSE : maps
 CANONICAL_INVENTORY_ITEM ||--o{ INVENTORY_OBSERVATION : observed
 WAREHOUSE ||--o{ INVENTORY_OBSERVATION : holds
 SHOP ||--o{ CANONICAL_ORDER : observes
 CANONICAL_ORDER ||--o{ ORDER_LINE : lines
 CANONICAL_ORDER ||--o{ PAYMENT_TRANSACTION : records
 CANONICAL_PAYOUT ||--o{ SETTLEMENT_LINE : contains
 CANONICAL_ORDER ||--o{ CANONICAL_REFUND : refunds
 CANONICAL_ORDER ||--o{ RETURN_AUTHORIZATION : returns
 RETURN_AUTHORIZATION ||--o{ RETURN_LINE : authorizes
 SUPPLIER ||--o{ CANONICAL_PURCHASE_ORDER : supplies
 CANONICAL_PURCHASE_ORDER ||--o{ PURCHASE_ORDER_LINE : orders
 DISCREPANCY_CASE ||--o{ CASE_EVIDENCE : explains
 DISCREPANCY_CASE ||--o{ NOTIFICATION_DISPATCH : routes
 DISCREPANCY_CASE ||--o{ VERIFIED_OUTCOME : verifies
 SHOP ||--o{ DISCREPANCY_CASE : owns
```

ReceiptLine polymorphic reference validated by service and constrained by ref_kind; avoid unvalidated cross-tenant UUID. Source-specific details immutable snapshot references, not raw credentials. Source observations preserve revision, current projection generated separately. MappingVersion relation required for evaluation. [Schema](multi-tenant-database-schema-spec.md) · [Retention](data-retention-and-archival-policy.md).
