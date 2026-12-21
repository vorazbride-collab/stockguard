# Shopify embedded app UX standards

Use current React Router template, Polaris App Home web components, App Bridge host navigation/title/save bar and short-lived ID token. Keep Guard branding original, merchant admin context intact; not an exact copy of Shopify proprietary interface. Host app manages navigation; own app iframe handles content. Server validates token and shop permission on every request; no third-party cookie reliance. Never put access tokens or PII in URLs.

| Principle | Acceptance |
|---|---|
| Navigation | Dashboard, Cases, Sources, ROI, Settings, Help; app selector only for independently authorized products. Back and deep links recover context, not credentials. |
| Setup | Wizard displays progress, scopes, expected source latency, plan limits; resume persisted step; skip unavailable integration but disable dependent rules. |
| Responsive | Desktop 2-column evidence compares; small viewport stack source cards, retain labels and units; table accessible horizontal scroll and row action. |
| Feedback | Skeleton only while loading; distinct no data, no findings, data partial/stale, unauthorized, bill suspended; retry with source status; error correlation ID. |
| Accessibility | WCAG 2.2 AA target, keyboard focus, landmarks, form labels, non-color severity, accessible tables, text summary for charts. |
| Mutation safety | App action changes Guard review only; external action clearly links to approved source admin; confirmation for revoke/delete/export, audited. |
| Billing | Trusted server entitlement and hosted Shopify plan selection when supported; preserve already-created case access and compliance as policy. |

Example case URL uses opaque ID, validated app/shop context. If admin opens another store, clear previous view/cache, reauthenticate; no persistence of previous tenant data client-side. Mobile/low bandwidth degrade chart details, not evidence or action. [Design system](shared-design-system-and-polaris-usage.md) · [Auth](../01-shared-platform-architecture/multi-tenant-and-auth-design.md) · [App Bridge](https://shopify.dev/docs/api/app-home/latest/app-bridge-web-components).
