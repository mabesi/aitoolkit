# New skills and references — API, data, docs, backend

**Status:** phase 1 and phase 2 implemented: `ak-api`, `ak-docs`, `ak-data`,
and `ak-backend`.
**Source:** `specs/api_data_doc_research/` (8 files, ~2,346 lines; moved from
`project/` to the unversioned reference area).
**Scope constraint:** solo developers and small teams, small-to-medium projects.
Not mega projects, not enterprise platform programs.

## Evaluation of the research

The material is strong and consistent across the two research sets:

- API: resource modeling, HTTP semantics, OpenAPI/AsyncAPI, JSON Schema, RFC
  9457 errors, cursor pagination, idempotency, ETags, versioning, OAuth/OIDC,
  rate limits, observability, contract tests, generated reference docs.
- Data: relational modeling, SQL/NoSQL selection, expand-contract migrations,
  backfill, indexes, zero-downtime, rollback/roll-forward, backup/restore,
  data quality, security, retention.
- Documentation: README, Diátaxis, quickstart, user guide, reference,
  explanation, docs-as-code, changelog, tested examples, accessible links and
  images.
- Lifecycle: requirements, architecture, implementation, testing, security,
  DevOps, operation, maintenance, discontinuation, with transversal activities.

It also contains material that is too heavy for this kit: API guilds and
portals, microservices/CQRS/event sourcing as defaults, data mesh/lakehouse,
formal ISO/IEC/IEEE 12207 process mapping, enterprise governance, and
high-cardinality observability programs.

## What to adopt

### `ak-api` — skill

Trigger: public or consumed API, new API surface, contract change, API review.

Adopt:

- choose style by use case: REST/JSON default; GraphQL/RPC/events only with a
  concrete reason;
- model resources by domain, not database tables;
- plural nouns, HTTP methods, correct status codes;
- OpenAPI 3.1 + JSON Schema when another app/team consumes the API or it is
  public; lightweight schema/type contract for a solo full-stack app;
- RFC 9457 `problem+json` errors with field details;
- cursor pagination for large/mutable collections; limit/offset for small;
- idempotency keys for unsafe retryable writes (payments, orders);
- ETag/If-Match for lost-update protection;
- versioning only for public/consumed APIs, with deprecation window;
- OAuth2/OIDC or the framework's session/auth; API keys only server-to-server;
- rate limits and payload limits;
- structured logs and basic latency/error metrics;
- contract and integration tests; generated reference docs from the contract.

Reference: `references/api-contract.md` with checklists, error shape, pagination
and versioning templates.

### `ak-data` — skill

Trigger: new data model, schema change, migration, backfill, index, data
retention.

Adopt:

- SQL first (PostgreSQL/SQLite) unless access patterns demand otherwise;
- conceptual → logical → physical model; correct types (decimal for money,
  timestamptz for time);
- versioned migrations; no manual prod DDL;
- expand-contract only when zero-downtime matters; otherwise simple versioned
  migration;
- backfill in batches, idempotent, checkpointed, throttled, validated by counts
  and checksums;
- indexes by measured query patterns; `EXPLAIN` before adding;
- backup/restore rehearsal; roll-forward/compensating migration over destructive
  down-migration;
- schema and data tests; security, PII, retention.

Reference: `references/data-migrations.md`.

### `ak-docs` — skill

Trigger: README, quickstart, user guide, technical documentation, API reference,
ADR, runbook, changelog, migration guide.

Adopt:

- classify the document by audience and need: tutorial, how-to, reference,
  explanation, README, ADR, runbook, changelog;
- README: what/why, install, executable quickstart, usage, docs links, support,
  license, maintainers;
- user guide: task-oriented, prerequisites, numbered steps, expected result,
  errors;
- reference: exact, complete, no teaching; link to how-tos;
- explanation: context and trade-offs;
- docs-as-code, versioned with the code, reviewed in the same PR;
- tested examples, relative links, alt text, no stale screenshots;
- language and audience chosen per project; the package itself stays English.

Reference: `references/doc-patterns.md` with templates and checklists.

### `ak-backend` — skill or reference?

Recommendation: skill, but thin and orchestration-only.

Trigger: new backend/service, new data model/auth, multi-endpoint feature,
background jobs.

Procedure: constraints → modular monolith first → data model → API contract
(delegate to `ak-api`) → auth/security (delegate to `ak-secure`) → jobs →
observability → tests → local runbook.

Do not default to microservices, CQRS, event sourcing, Kubernetes, or a
framework-specific generator.

If kept as a reference instead, it can live under `ak-task`; but then greenfield
backend still lacks a clear owner.

## What to reject or defer

- API guild, developer portal, API catalog, formal governance.
- Microservices, CQRS, event sourcing, saga, service mesh as defaults.
- Data mesh, lakehouse, streaming pipelines for ordinary CRUD apps.
- Full ISO/IEC/IEEE 12207 mapping.
- Mandatory Pact/Specmatic for a solo developer; use them when there are separate
  consumer/provider teams.
- Mandatory OpenTelemetry/high-cardinality telemetry; start with structured logs
  and basic metrics.
- Documentation portals and pageview metrics.
- Heavy performance programs; use a budget + measure + profile loop.

## References under existing skills

- `ak-implement/references/testing-strategy.md`: pyramid, contract tests,
  realistic integration, E2E only for critical flows.
- `ak-verify/references/performance-budget.md`: budget, benchmark, profile,
  p95/p99, cache invalidation.
- `ak-secure/references/threat-model.md`: lightweight threat modeling, OWASP API
  Top 10, authz object-level, secrets, rate limits.
- `ak-backend/references/architecture-ops.md`: modular monolith, boundaries,
  observability, runbook, backup/restore.

## Router impact

Add intents: API, Data, Docs, Backend. Each selects the lead skill. Keep “New
project” and “New feature” as orchestration intents.

Estimated always-on impact: four skill metadata entries plus four router rows,
roughly 150–250 tokens. Must be measured; the current router is 896 and
`ak-design` is 1,491.

## Resolved decisions

1. OpenAPI is required only for public/consumed APIs.
2. `ak-backend` will be a thin skill, not a reference.
3. Phase 1 is `ak-docs` + `ak-api`; phase 2 is `ak-data` + `ak-backend`
   (implemented).
4. Research moved to `specs/api_data_doc_research/`; only the distilled plan is
   versioned.
5. Generated docs use the project language; package artifacts stay English.
