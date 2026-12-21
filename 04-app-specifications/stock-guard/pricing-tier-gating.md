# StockGuard — pricing tier gating

Proposed monthly USD, not validated WTP. External source count excludes core Shopify installation. Usage distinct eligible logical units per UTC billing period, not duplicated deliveries; no surprise fees. History ceiling subject to uninstall, privacy, source terms and deletion.

| Plan | Price/mo | External integrations | Target cadence | History ceiling | Allowance | Channels |
| --- | --- | --- | --- | --- | --- | --- |
| Monitor | USD 99 | 1 | 60 min | 90 days | 2,500 active mapped SKU × location × channel records | in-app + email digest |
| Control | USD 249 | 3 | 15 min | 180 days | 15,000 active mapped SKU × location × channel records | in-app + email + Slack |
| Scale | USD 499 | 6 | 5 min | 365 days | 75,000 active mapped SKU × location × channel records | all channels + signed webhook |

| State | Server and UI behavior |
|---|---|
| Trial | Disclose time and limits; merchant chooses Shopify approved plan; no surprise charges. |
| Active | Verified billing state app/shop; immutable entitlement version at API and worker; every eligible core rule available; advanced integrations gated by certified capability. |
| Limit near | Warn at 80%; at 100% stop optional new coverage, retain previously created critical cases and export. No hidden overage. |
| Upgrade/downgrade | Shopify-approved plan change, synchronize entitlement; respect effective period; downgrade schedules and new history ceiling, offer export. |
| Revoked/nonpayment | Stop new monitoring, limited authorized history per policy; compliance never billing-gated. |
| Bundle | Separately installed apps cannot share privileges or silently charge; supported approved path required. |

[Shared billing](../../03-api-and-contracts/shopify-billing-api-integration-spec.md) · [Strategy](../../00-strategy/pricing-and-packaging-strategy.md).
