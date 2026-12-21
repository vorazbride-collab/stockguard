# Shared design system and Polaris usage

Adopt current Polaris App Home components/patterns for accessible embedded apps, App Bridge for Shopify shell. Do not hardcode unsupported component API names; validate available components when scaffolded. Guard design uses dark teal/slate and restrained severity colors with labels, natural content order and whitespace; native theme tokens rather than cloning Shopify pages.

| Primitive | Design contract |
|---|---|
| Page heading / action | Clear descriptive title, one primary action, secondary actions overflow; no decorative badges |
| KPI card | One metric, currency/time window/evidence status, delta only where comparable, drill-through |
| Source card | Provider, last complete timestamp, coverage, health text + icon, reconnect/import |
| Case table | Severity label, business reference, rule, impact (native currency/status), evidence confidence, owner and age; sticky header, accessible sort |
| Evidence compare | Source A/B columns, same field and unit, raw vs normalized values, timestamps and delta; mobile stacked with labels |
| Value chip | Estimated exposure (amber); verified recovery/avoidance (green plus text); liability separate; unknown (neutral) |
| Empty state | Distinguish not configured, healthy no eligible findings, partial/stale, billing suspended, filtered none; clear remediation |
| Action drawer | Assign, acknowledge, snooze, review, resolve with required reason; version conflict reload and preserve user draft |
| Export | Scope/currency/period and redaction preview; async progress and secure one-time retrieval |

Spacing 4/8/16/24/32px scale, consistent label weights; minimum 44px touch targets where feasible. Tabular numerals, currency amount aligned right; unit and timezone visible. Charts show estimated vs verified separate series and no chart if unknown. Keyboard visible focus, tested screen readers, no color-only semantics. Error copy explains what failed, what is safe, what to do. No financial estimate presented as guarantee. [Wireframes](illustrative-dashboards-wireframe-specs.md).
