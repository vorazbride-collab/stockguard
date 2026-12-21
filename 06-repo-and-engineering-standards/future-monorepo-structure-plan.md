# Future monorepo plan

This file is a proposed implementation layout only. No code generated. TypeScript workspace with pnpm and Turborepo, single shared release graph and worker deployment. Start StockGuard, add entry modules only after gates.

```text
guard-suite/
  apps/
    stock-guard/             embedded React Router shell
    revenue-guard/           activated after discovery
    purchase-guard/
    refund-guard/
    sync-guard/
    worker/                  connector, rules and dispatch processes
  packages/
    domain-contracts/        event schemas, canonical types, API contracts
    auth-tenancy/            verified install, membership, purpose checks
    billing/                 entitlement, metering
    connectors/              certified adapters
    normalization/           mappings and evidence
    reconciliation-core/     pure deterministic eligibility and comparisons
    rules-stock/             rule IDs and fixtures
    rules-revenue/
    rules-purchase/
    rules-refund/
    rules-sync/
    cases-and-audit/         lifecycle, outbox and economic cluster
    ui/                     shared accessible primitives
    telemetry/               redacted tracing and metrics
    test-fixtures/           synthetic scenario data
  infra/                    environment and migration plans
  docs/                     versioned decisions and runbooks
```

Dependency direction: contracts → domain modules → app/worker; rules depend on normalized contracts, not provider SDK or UI; connector cannot mutate case; cases publishes outbox; UI calls API, no direct DB. Auth/billing enforced at service boundary. Static lint dependency graph; no circular imports, provider-specific code in adapter directory. Lockfile and versioned schemas, explicit ownership. Shared code works across separately registered apps, never reuse merchant grants silently. [CI](ci-cd-and-environment-strategy.md).
