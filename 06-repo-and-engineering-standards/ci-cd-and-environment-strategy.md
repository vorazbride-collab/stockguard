# CI/CD and environment strategy

| Environment | Data/credentials | Purpose |
|---|---|---|
| Local | Synthetic-only, dev shop, mock third-party | Unit/contract and fixture |
| Preview | Ephemeral per PR, isolated DB/schema and token, synthetic | UX and integration smoke |
| Staging | Separate cloud account/key, approved test store/vendor sandbox | End-to-end, migration, recovery |
| Production | Dedicated encrypted services, real grants only after approved review | Merchant workloads |

Pipeline: formatting/type checks → unit + fixture matrix → dependency/secrets/SAST scan → schema/OpenAPI compatibility → tenant isolation and auth tests → container build, pinned dependencies/SBOM → staging integration and accessibility → migration dry run/backfill validation → signed approval and canary → SLO and case precision monitoring → broader rollout. No production merchant data copied to nonproduction. Secret manager injection, no tokens in git, scoped CI roles, approval for production.

Feature flags tenant/app/rule/connector version scoped; default disabled for uncertified source, remotely disable affected rule/connector; not auth bypass. Roll out 1–2 design tenants, observe 24–48h, staged expansion with rollback if error/false-positive spike. Expand-contract migrations, backwards-compatible API/events, reversible app deployment, no destructive schema changes before backups/retention review. Database rollback generally forward fix; validate recovery before migration. Release record includes artifacts, versions, approved scopes, user-visible changes and owner. [QA](testing-and-qa-strategy.md).
