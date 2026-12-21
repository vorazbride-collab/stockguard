# RevenueGuard — pricing tier gating

Proposed monthly USD, not validated WTP. External source count excludes core Shopify installation. Usage distinct eligible logical units per UTC billing period, not duplicated deliveries; no surprise fees. History ceiling subject to uninstall, privacy, source terms and deletion.

| Plan | Price/mo | External integrations | Target cadence | History ceiling | Allowance | Channels |
| --- | --- | --- | --- | --- | --- | --- |
| Close | USD 299 | 2 | 1440 min | 90 days | 10,000 monthly eligible payment/refund/settlement lines | in-app + email digest |
| Controller | USD 599 | 4 | 360 min | 180 days | 75,000 monthly eligible payment/refund/settlement lines | in-app + email + Slack |
| Complex | USD 999 | 8 | 60 min | 365 days | 300,000 monthly eligible payment/refund/settlement lines | all channels + signed webhook |

| State | Server and UI behavior |
|---|---|
| Trial | Disclose time and limits; merchant chooses Shopify approved plan; no surprise charges. |
| Active | Verified billing state app/shop; immutable entitlement version at API and worker; every eligible core rule available; advanced integrations gated by certified capability. |
| Limit near | Warn at 80%; at 100% stop optional new coverage, retain previously created critical cases and export. No hidden overage. |
| Upgrade/downgrade | Shopify-approved plan change, synchronize entitlement; respect effective period; downgrade schedules and new history ceiling, offer export. |
| Revoked/nonpayment | Stop new monitoring, limited authorized history per policy; compliance never billing-gated. |
| Bundle | Separately installed apps cannot share privileges or silently charge; supported approved path required. |

[Shared billing](../../03-api-and-contracts/shopify-billing-api-integration-spec.md) · [Strategy](../../00-strategy/pricing-and-packaging-strategy.md).
