# Test results

## 2026-12-21 — foundation checkpoint

- `pnpm install --ignore-scripts --config.network-concurrency=1`: PASS.
- `pnpm typecheck`: PASS.
- `pnpm build`: PASS.
- `pnpm test`: PASS, 1 file / 2 tests.
- Runtime smoke test: PASS; `/health` returned `status=ok`, and demo `/api/v1/session` returned the synthetic tenant.
- SG-01 deterministic evaluator: PASS, 3 tests covering the blueprint fixture, stale/incomplete data, and threshold/approval boundaries.
- Shopify boundary tests: PASS, GraphQL domain validation/retry and webhook fingerprint coverage.
- Dashboard rendering test: PASS, title, demo disclosure, and verified-loss separation present.
- Current suite: 4 files / 9 tests passing.
- Current suite after local rule, finance, and persistence work: 8 files / 16 tests passing.
- Current suite after SG-07–SG-14 evaluator coverage: 8 files / 20 tests passing.
- Current suite after PostgreSQL/Redis adapters, case lifecycle, and merchant pages: 10 files / 22 tests passing.
- Runtime smoke test on `http://localhost:3420`: `/health`, `/dashboard`, `/onboarding`, `/reports`, and `/settings` all returned HTTP 200.
- UI expansion smoke test: 22 declared module/detail routes returned HTTP 200; dashboard contains grouped navigation, health metrics, demo disclosure, charts, risk table and action controls.
- Deterministic demo dataset: 500 products, 1,000 variants, 3 locations, 90 days of observations, histories and outcomes; dataset tests passed.
- Current suite: 11 files / 26 tests passing.
- UI redesign smoke test: 22 routes returned HTTP 200; dashboard contains collapsed-sidebar preference, command palette, theme preference, compact grouped navigation, contextual tabs, attention queue and source-health sections.
- PostgreSQL and Redis integration execution: NOT RUN; neither service nor Docker is installed on this machine.

## 2026-12-21 — targeted UX and onboarding verification

- Accordion navigation: PASS in the live browser. All groups start closed; opening one group closes the previous group; clicking the open group closes it; headings are semantic keyboard-focusable buttons with `aria-expanded`.
- Sidebar UX: PASS. Fixed sidebar, nav-only scrolling, thin scrollbar styling, collapse/expand behavior, and separate sidebar preference verified at 1,031px desktop width.
- Theme and command palette: PASS. Light and dark dashboard screenshots captured; dark theme persisted across reload; command palette opened from the live dashboard; no browser console errors or warnings.
- Guided onboarding: PASS. `/getting-started` rendered the 7-step wizard, demo disclosure, 3/7 progress state, and step navigation. Selecting “Connect Shopify” updated the visible wizard step.
- Connection center: PASS. `/integrations` rendered honest states for Shopify Connected, CSV Available, Excel Requires external configuration, Google Sheets Requires authorization, Generic API Available, and Amazon/eBay/ERP Planned.
- Responsive browser check: PASS at 390x844; collapsed rail, responsive metric cards, controls, contextual tabs, and setup widget rendered in the live page.
- Regression marker: PASS. The live dashboard contained StockGuard branding, grouped navigation, inventory health trends, attention queue, source health, and no legacy `Fresh mapped coverage` text.
- Screenshots captured from the running browser: light dashboard, dark dashboard, and 390px mobile dashboard.

## 2026-12-21 — application-wide shared navigation verification

- Root cause confirmed: `dashboard.ts` was the only renderer with the modern application shell; `modules.ts` and `pages.ts` emitted independent standalone documents with legacy navigation.
- Shared shell migration: PASS. Dashboard, inventory modules, discrepancies, onboarding, integrations, reports, settings, billing and help now render through reusable `app-shell.ts`.
- Browser route sweep: PASS across dashboard, Inventory Health, Explorer, Warehouses, SKU Mapping, Discrepancies, discrepancy detail, Cases, Analytics, Reports, Settings, Getting Started, Integrations, Billing and Help.
- Route state: PASS. The current URL opens the containing accordion, selects the exact submenu, updates breadcrumbs, and dashboard starts with all groups closed.
- Interaction state: PASS. Manually closing the active accordion leaves its parent highlighted; browser back/forward preserves the correct page and active navigation.
- Shared persistence: PASS. Light/dark theme and sidebar collapse state persist across refresh; browser console reported no errors or warnings.
- Legacy layout regression: PASS. No standalone `← Overview` navigation remains on tested internal routes.
- Visual evidence: live Inventory Health screenshot captured with the persistent sidebar and Inventory group active.
