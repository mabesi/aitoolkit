# Backend architecture and operations reference

Use this after `ak-backend` has named constraints and a modular monolith is the
starting point.

## Architecture choice

| Context | Default | Use something else when |
|---|---|---|
| Small product, one team | Modular monolith | Independent scaling/deployment is a real constraint |
| Long-lived domain, framework churn | Hexagonal/ports and adapters | A short prototype; a thin CRUD app |
| Multiple independent teams | Modular boundaries first | Microservices only with ownership, contracts, and operations |
| Read/write asymmetry | Same model first | CQRS only when scaling/read models justify the cost |
| Audit/history as truth | Append-only events/audit table | Full event sourcing only with a strong reason |
| Background work | Cron/worker in the same deployable | A broker/queue when volume or decoupling demands it |

Avoid cargo-culting. Every distributed component adds failure modes, contracts,
and on-call work.

## Modular monolith layout

```text
src/
  modules/
    orders/
      domain/        # entities, rules, ports
      application/   # use cases
      adapter/       # HTTP, SQL, external clients
    billing/
    shared/          # only stable cross-module primitives
  app/               # composition root, routes, config
  jobs/              # scheduled/worker entry points
```

Rules:

- A module owns its data; no cross-module table writes.
- Cross-module calls go through a narrow interface/use case.
- Domain code does not import ORM/framework/HTTP types.
- The composition root wires adapters; tests can swap them.
- Shared utilities stay small; avoid a junk drawer.

## Runtime concerns

- **Config:** environment variables, `.env.example`, explicit defaults, fail
  fast on missing required values.
- **Secrets:** environment/secret manager, never code, logs, or URLs.
- **Auth:** framework/session or managed OIDC; do not build token crypto.
- **Authorization:** check object ownership/tenant on every read/write, not just
  route access.
- **Validation:** schema at the boundary; domain invariants in the domain.
- **Errors:** one error shape; no internal stacks/secrets in responses.
- **Idempotency:** retryable writes use a key or natural idempotent operation.
- **Jobs:** idempotent, retry with backoff, dead-letter/failed list, visibility.
- **Health:** `/health` (process) and `/ready` (dependencies) where useful.
- **Logs:** structured, request ID, route, status, latency, safe actor ID.
- **Metrics:** request latency/error counts, job failures, DB pool/lag.
- **Tracing:** only when multiple services or async flows make it pay.

## Local environment

One command should install, migrate, seed, run, and test. Document:

- runtime and package manager versions;
- ports and required services;
- env vars and safe defaults;
- migration and seed commands;
- test command and expected output;
- how to reset local data.

Docker Compose is enough for local dependencies. Do not require Kubernetes.

## Testing layers

| Layer | What it proves |
|---|---|
| Unit | Domain rules, validation, pure logic |
| Integration | HTTP boundary + real database/container |
| Contract | Consumer/provider or OpenAPI/schema agreement |
| E2E | A few critical user flows only |
| Load/security | Only when acceptance criteria demand it |

Test authz for another user's object, validation, duplicate retry, empty/error
states, and migration on realistic data.

## Operations and runbook

- Start/stop and dependency order.
- Migration command and order relative to app deploy.
- Backup/restore command with a tested restore.
- Rollback/roll-forward and feature-flag disable.
- Known failure modes: DB pool exhausted, migration lock, job backlog, auth
  provider down, disk full.
- Escalation and owner.
- Incident notes/postmortem for production failures.

## Review checklist

- [ ] Constraints and non-goals are explicit.
- [ ] Architecture is the simplest that fits; distributed pieces are justified.
- [ ] Module boundaries and data ownership are clear.
- [ ] Data/API/security delegated and linked.
- [ ] Config, secrets, auth, authz, validation, errors, idempotency handled.
- [ ] Jobs have retry/failure visibility; health checks exist.
- [ ] Logs/metrics are useful without leaking sensitive data.
- [ ] Local setup is reproducible from a clean clone.
- [ ] Tests cover domain, integration, authz, and critical flows.
- [ ] Runbook has migration, backup/restore, rollback, and escalation.
- [ ] No deploy automation or cloud resources were added without approval.

## Small-project defaults

One deployable, one PostgreSQL/SQLite database, framework auth, cron/worker for
jobs, structured logs, health check, Docker Compose for local dependencies. No
microservices, service mesh, Kubernetes, broker, CQRS, or event sourcing on day
one.
