---
name: ks-api
description: "Design, change, review, or document an API contract. Use when adding or changing an endpoint, defining resources, errors, pagination, auth, versioning, or API docs."
license: MIT
---

# ks-api

Design the contract before the implementation, then prove the implementation and
the contract agree.

## When to use

- A new API or a new endpoint with consumers.
- A change to a public or shared contract.
- Errors, pagination, auth, versioning, or API documentation.
- An API review before implementation or release.

Skip for a purely internal function call with no external contract.

## Procedure

1. **Name the consumers and the job.** Who calls it, from where, how often, to do
   what? A public API, a mobile app, and a server-to-server call differ.
2. **Choose the style.** REST/JSON is the default. Use GraphQL, RPC, or events
   only when the access pattern or transport justifies it.
3. **Model resources by domain.** Use plural nouns for collections, methods for
   actions, and avoid exposing database tables. Put actions that do not fit CRUD
   in a small number of explicit endpoints.
4. **Define the contract.** Read the repo first: a freeze, deprecation, or
   approval requirement wins over the request and cannot be satisfied by an ADR
   alone. If the change conflicts, report it and stop. Otherwise, for a public API
   or one consumed by another app/team, write OpenAPI 3.1 with JSON Schema and keep
   it versioned with the code. For a solo full-stack app with no separate consumer,
   a typed schema or shared type is enough. Use AsyncAPI for event channels.
5. **Define errors.** Use RFC 9457 `application/problem+json` (`type`, `title`,
   `status`, `detail`, `instance`). Add field errors where useful. Never return
   stacks, secrets, or internal identifiers.
6. **Define collections.** For small stable sets, `limit`/`offset` is enough. For
   large or mutable sets, use cursor pagination. Allowlist filters and sort
   fields; cap page size.
7. **Make retries safe.** Use idempotency keys for unsafe retryable writes such
   as payments and orders. Use `ETag`/`If-Match` for lost-update protection.
8. **Secure it.** HTTPS everywhere; OAuth2/OIDC or the framework's session for
   users; API keys only for server-to-server. Enforce object-level authorization,
   payload limits, rate limits, and input validation. Keep secrets out of code
   and URLs.
9. **Version only when needed.** Version public/consumed APIs; add optional
   fields compatibly; deprecate with an announced window. Internal APIs can
   evolve with the app.
10. **Make it observable.** Structured logs with a request ID; latency and error
    metrics per endpoint; never log tokens, PII, or secrets.
11. **Test the contract.** Integration tests for real behavior; contract tests
    when consumers are separate; schema validation and breaking-change checks in
    CI.
12. **Generate reference docs from the contract.** Add a quickstart and examples
    separately; do not hand-maintain a duplicate endpoint list.

## Small-project defaults

- REST/JSON; a contract only when another consumer exists.
- One error shape, one pagination style; idempotency for money and retryable writes.
- Framework auth, structured logs, basic metrics first.
- Version after the first external consumer.

## Output

- Consumers, style, and resource model.
- Contract path and format; errors, pagination, auth, versioning.
- Tests and evidence.
- Anything `UNVERIFIED`.

## Anti-patterns

- Endpoint names that are verbs or mirror database tables.
- `200 OK` for every outcome.
- Returning raw exceptions or internal IDs.
- Offset pagination on a large mutable table.
- Retrying a POST that creates duplicates.
- A public API with no contract or versioning plan.
- Adding an API gateway, portal, or governance board for a solo project.

## Reference

`references/api-contract.md` has the checklists, status table, error shape,
pagination and idempotency patterns, and the review list.
