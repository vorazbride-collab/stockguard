# Architecture decisions

## ADR-LOCAL-001 — Modular monolith foundation

Status: accepted

StockGuard starts as a TypeScript modular monolith. Domain, connectors, persistence and HTTP boundaries will be separate modules so the system can later support the Guard Suite without prematurely introducing microservices.

## ADR-LOCAL-002 — Demo mode is fail-closed

Demo mode exists only for synthetic merchant data. It is enabled explicitly in development/test and cannot start in production. Production authentication will be implemented as a separate Shopify validation boundary.

## ADR-LOCAL-003 — Read-only inventory assurance

The first product version creates observations, evidence and cases but never mutates Shopify inventory quantities.
