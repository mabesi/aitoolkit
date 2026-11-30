---
name: ak-backend
description: "Create or substantially extend a backend: service boundaries, data, API, auth, jobs, observability, tests, and runbook. Use for a new backend, new module, or multi-endpoint feature."
license: MIT
---

# ak-backend

Build the smallest backend that fits the product, then prove it runs and
recovers. A modular monolith is the default, not a stepping stone to
microservices.

## When to use

- A new backend, service, module, or domain with multiple endpoints.
- Auth, persistence, background jobs, or operational concerns appear together.
- A feature spans data, API, and runtime behavior.

Skip for one bounded endpoint or a local change that `ak-task`/`ak-implement`
already cover.

## Procedure

1. **Name the constraints.** Users, load, latency, platform, auth, data
   sensitivity, deployment target, team size, and what must not break.
2. **Choose the architecture.** Start with a modular monolith: one deployable,
   clear domain modules, explicit interfaces. Use hexagonal/layered structure
   when it buys testability or framework independence. Do not add microservices,
   CQRS, event sourcing, or a message broker without a concrete constraint.
3. **Model the data.** Delegate to `ak-data`: store, schema, migrations,
   indexes, retention, backup.
4. **Define the API.** Delegate to `ak-api`: contract, errors, pagination,
   idempotency, auth, versioning, tests.
5. **Secure it.** Delegate to `ak-secure`: threat model, authn/authz, object
   ownership, secrets, input validation, rate limits, sensitive data.
6. **Design the runtime.** Config and secrets by environment; structured errors;
   idempotency for retries; background jobs only when needed; health/readiness;
   structured logs and basic latency/error metrics.
7. **Plan the local environment.** One command to install, migrate, seed, run,
   and test. No hidden global services; document ports and env vars.
8. **Test the layers.** Unit for domain logic, integration for the database and
   HTTP boundary, contract tests when consumers exist, E2E only for critical
   flows.
9. **Write the runbook.** Start/stop, migrations, backup/restore, rollback,
   known failure modes, and who to contact. Do not automate deployment unless
   asked.
10. **Record the decision.** One short ADR for boundaries, store, auth, or any
    hard-to-reverse choice.

## Small-project defaults

- One deployable, one relational database, one process.
- Framework auth/session before custom auth; managed identity when available.
- Cron/worker for jobs; no queue/broker until volume or decoupling demands it.
- Structured logs + health check + basic metrics; no full observability stack.
- Docker Compose or a local script for dependencies; no Kubernetes.

## Output

- Architecture and module boundaries.
- Data/API/security decisions and links.
- Runtime, tests, runbook, and evidence.
- Anything `UNVERIFIED`.

## Anti-patterns

- Microservices, CQRS, event sourcing, or a broker on day one.
- A shared database with no ownership between modules.
- Business logic in controllers or SQL strings in routes.
- Custom auth/token cryptography.
- Secrets in code, logs, or URLs.
- Background jobs with no idempotency, retry policy, or dead-letter path.
- A runbook that assumes the author's machine.

## Reference

`references/architecture-ops.md` has architecture trade-offs, module layout,
runtime, observability, runbook, and review checklists.
