# Risk register

Risk probability/impact are planning judgments. Owner must review at each exit gate; no assumed market proof.

| ID | Risk | L/I | Trigger | Mitigation / kill or hold | Owner |
|---|---|---|---|---|---|
| R01 | No differentiated demand | H/H | Incumbent resolves examples; no paid pilots | 15 interviews, paid manual test; stop if gate fails | Founder |
| R02 | Insufficient eligible TAM/WTP | H/H | price too low or >5% TAM needed | enumerate unique eligible billing entities and realized ARPA; don't infer from total shops | Founder |
| R03 | Shopify native feature expansion | H/H | native features cover job | independent residual case focus, monitor changelog; kill commodity variant | Product |
| R04 | Vendor API approval/coverage denied | H/H | scopes or seller access unavailable | CSV fallback, capability flag; no hard dependence on one API | Connector lead |
| R05 | False-positive financial claims | H/H | incorrect state/currency/timing or unresolved overlap | eligibility, review, evidence, impact classes; freeze rule on critical error | Domain + QA |
| R06 | Tenant data leak | M/Critical | cross-shop access, token leak | default-deny RLS, role, KMS, revoke/incident response; release blocker | Security |
| R07 | Stale/incomplete source silent | H/H | missed pages, clock, quota | manifests/watermarks, anti-entropy, health not zero | Backend |
| R08 | Duplicate case/dispatch/billing | M/H | retries/partial commits | transactional inbox/outbox, unique keys, CAS; freeze billing on mismatch | Backend |
| R09 | Poor retention / high service labor | H/H | >target churn, integration tickets | narrow supported adapters, paid renewal, measure margin/support; kill if service model unviable | Founder/CS |
| R10 | PO or payment access overreach | M/H | no approval/read scope | documented scope gate, no writes, exports | Connector |
| R11 | Privacy deletion unavailable | M/Critical | derived/backup data unresolved | inventory lineage, delete ledger, restore tests; launch blocker | Security |
| R12 | Solo execution overcommit | H/H | parallel products, on-call gap | one wedge, explicit gate/staffing, defer phase | Founder |
| R13 | Supplier/forecast uncertainty | H/M | demand unreliable, no receipt state | ranges, human approval, no guaranteed savings | Domain |
| R14 | Financial liability/marketing | M/H | claims of audit/recovery or auto accounting advice | no formal audit, reviewer, safe copy, legal assessment | Founder |
| R15 | Bundle billing unsupported | M/H | no Shopify-approved route | standalone pricing/install, defer bundle | Billing |

L = likelihood, I = impact; H high, M medium. Review owner and evidence monthly; critical risk immediate incident. [Security](../01-shared-platform-architecture/security-compliance-and-privacy.md) · [Phase plan](phased-delivery-plan.md).
