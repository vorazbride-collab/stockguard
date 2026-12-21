# StockGuard deployment guide

## Local

From `apps/stockguard`, run `pnpm install`, `pnpm typecheck`, `pnpm build`, and `pnpm test`. If Docker is available, `docker compose up -d postgres redis` provisions the local dependencies described in `docker-compose.yml`.

## Production target

Use a managed Node.js service with HTTPS, managed PostgreSQL, managed Redis, encrypted environment variables, and a separate worker process. The app must bind `SHOPIFY_APP_URL`, `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `DATABASE_URL`, and `REDIS_URL` through the hosting provider's secret store.

## Release sequence

1. Apply migrations in a maintenance window.
2. Deploy the web process and worker from the same immutable build.
3. Run `/health` and authenticated demo-disabled smoke checks.
4. Verify webhook delivery and queue health.
5. Observe error rate and database health before enabling a development store.

No public deployment has been performed. Hosting, domain, billing, and live merchant changes require explicit approval.

## Rollback and recovery

Keep the previous immutable build available. Roll back application code first, never delete production data during rollback, and restore PostgreSQL only from a verified backup after incident review. Redis is treated as rebuildable queue state; failed jobs must be re-enqueued from durable records.
