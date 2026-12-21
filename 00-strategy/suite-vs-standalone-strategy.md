# Suite versus standalone strategy

**Decision:** ship one independent product first with modular shared core. Separate Shopify public app registrations may follow only when buyer and permission model warrant them. A single suite UI with a product entitlement can reduce duplicate setup, but standalone app listings cannot silently share scopes, subscriptions or data. No bundle until platform and merchant approval.

| Approach | Benefits | Costs | Decision |
|---|---|---|---|
| One monolithic product with all features | Shared UI and install | Scope overload, incoherent discovery, price ambiguity | Reject now |
| Five independently built products | Separate launches | Duplicated auth, connectors, audit, support | Reject |
| Modular shared backend + one StockGuard launch | One wedge, shared normalized evidence | Clear boundaries and entitlement effort | Adopt |
| Additional app modules later | Reuse connector/cases, cross-sell | Review, permission, privacy, billing coordination | Conditional |

Each app owns rule catalogs, UI destination, source capability list and commercial plan. Shared core owns tenant ID, data ingestion, canonical identity, evidence and audit. A cross-authorized tenant may share normalized data only for recorded compatible purposes and matching shop installation; use app entitlement query and data-purpose link. Cluster same loss across apps; show owner and attribution, never sum twice. Uninstall one app stops its jobs, revokes its grant and deletes its app-specific data; shared data retained only with independently valid authorization and contractual justification.

[Auth design](../01-shared-platform-architecture/multi-tenant-and-auth-design.md) · [Billing](../03-api-and-contracts/shopify-billing-api-integration-spec.md).
