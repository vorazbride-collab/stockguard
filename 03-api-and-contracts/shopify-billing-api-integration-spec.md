# Shopify billing integration — entitlement contract

Prefer Shopify App Pricing (formerly Managed Pricing) for new public apps where model supported; host plan selection in Shopify, approved subscription state and event/API reconciliation. Do not assume manually billed multi-app bundle supported. Manual Billing API only for approved outlier model, use appSubscriptionCreate and merchant approval redirect if applicable in pinned GraphQL version; actual usage charge only under approved capped model. Never charge from client or grant based on redirect.

| State | Trigger | Backend behavior |
|---|---|---|
| NONE | Install, no approved plan | setup/sample read-only limited mode; present hosted selection |
| PENDING | merchant starts plan choice | no premium monitoring until verified active |
| TRIAL/ACTIVE | confirmed approved subscription | load immutable tier, schedule jobs, track distinct units |
| CHANGE_PENDING | upgrade/downgrade | reconcile effective date/proration per Shopify, do not double grant |
| SUSPENDED | billing state unclear/nonpayment | grace documented; stop expensive new pulls, keep limited authorized history |
| CANCELED/UNINSTALLED | confirmed cancel or installation revoke | stop monitoring/dispatch; export and deletion policy; uninstall revoke auth |

Consume supported billing event/API (verify exact Partner API/GraphQL topic contract before deploy); reconcile periodic active status and on demand after hosted return, idempotency by subscription ID + change version. Trial/downgrade must disclose effective date. Server reads entitlement version at route/worker commit; staff roles still required. Meter distinct logical units with period in UTC and unique constraint; warning at 80/100%; no automatic overage. Unknown status conservative, no double billing. Billing state cannot interfere with compliance deletion.

Test cancel mid-run, duplicate event, approval abandoned, plan downgrade, provider outage, data export during revoked plan, reinstall generation, multi-app independent approvals. Document merchant seller-billing fee treatment in finance plan. [Shopify App Pricing](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing) · [Manual billing](https://shopify.dev/docs/apps/launch/billing/manual-pricing/subscription-billing) checked 2026-12-21.
