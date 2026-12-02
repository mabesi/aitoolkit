# API contract reference

Use this after `atk-api` has identified consumers and style. Keep the contract
smaller than the implementation, not larger.

## Style choice

| Need | Default | Use something else when |
|---|---|---|
| CRUD over business resources | REST/JSON | The client needs flexible graph queries (GraphQL) or a typed RPC contract (gRPC) |
| Server-to-server command | REST or RPC | Low latency and streaming justify gRPC |
| Events, queues, streams | AsyncAPI contract | The transport is a simple webhook with no consumers beyond one |
| Solo full-stack app | Typed schema/shared type | A second app/team consumes it, then add OpenAPI |

## Resource and URL rules

- Collections are plural nouns: `/orders`, `/orders/{id}`, `/orders/{id}/items`.
- Do not put verbs in paths when HTTP already has the verb.
- Keep nesting to about two levels; link to deeper resources.
- Model business resources, not tables. Do not expose join tables or internal IDs.
- Use lowercase kebab-case for path segments; be consistent.
- Use UUID/opaque string IDs unless the domain has a safe natural key.

## Methods and status

| Method | Meaning | Success |
|---|---|---|
| GET | Read, no side effect | 200 |
| POST | Create or submit; may be non-idempotent | 201 + Location, or 202 |
| PUT | Full replace, idempotent | 200/204 |
| PATCH | Partial update | 200/204 |
| DELETE | Remove, idempotent | 204, or 404 if it never existed |

Errors: 400 malformed/invalid, 401 unauthenticated, 403 forbidden, 404 missing,
409 conflict, 412 precondition failed, 413 too large, 422 semantic validation,
429 rate limited, 5xx server. Do not return 200 for failures.

## Problem details

Use RFC 9457 `application/problem+json`:

```json
{
  "type": "https://example.com/problems/insufficient-funds",
  "title": "Insufficient funds",
  "status": 422,
  "detail": "The account has R$ 10,00; the transfer needs R$ 25,00.",
  "instance": "/transfers/01J...",
  "errors": [
    { "field": "amount", "code": "gt_balance", "message": "Amount exceeds balance." }
  ]
}
```

Never expose stacks, SQL, secrets, internal hostnames, or another user's data.

## Collections

- Small, stable sets: `limit` + `offset`, cap `limit` (for example 100).
- Large or mutable sets: cursor pagination. Return `nextCursor` and an opaque
  cursor; do not use offset on a changing table.
- Allowlist filters and sort fields. Reject unknown fields.
- Return a stable total only when cheap; otherwise omit it.
- Empty page is a normal 200, not 404.

## Idempotency and concurrency

- Unsafe retryable writes (payments, orders, transfers) accept an
  `Idempotency-Key`; store the key and the response for a defined window.
- Duplicate key returns the original result, not a second side effect.
- Use `ETag` + `If-Match` for lost-update protection; return 412 on mismatch.
- Do not make every POST idempotent with a database table unless retries are a
  real risk; start with money and external side effects.

## Auth and limits

- HTTPS everywhere.
- User-facing apps: OAuth2/OIDC or the framework session; do not build custom
  login/token crypto.
- Server-to-server: short-lived tokens or API keys in headers, never URLs.
- Authorize each object: a valid token is not permission to read another user's
  record. Check ownership/tenant on every read and write.
- Rate limit by token/IP/tenant; return 429 with `Retry-After`.
- Cap payload size, array length, string length, and upload size.
- Validate input against the schema; reject unknown fields or ignore them
  explicitly.

## Versioning

- Add optional fields compatibly.
- Version public/consumed APIs; URL prefix (`/v1`) or a documented header.
- Announce deprecation, keep a migration window, and document the replacement.
- Internal APIs can move with the app; do not create version ceremony for a solo
  app with one consumer.
- Check breaking changes in CI when an OpenAPI contract exists.

## Observability

- Log request ID, route, status, latency, and tenant/user ID where safe.
- Do not log tokens, passwords, full PII, or request bodies with secrets.
- Emit latency and error counts per endpoint; add tracing when there are multiple
  services, not by default for a monolith.

## Tests

- Integration test each endpoint against a realistic database or container.
- Contract test when a separate consumer exists; otherwise validate the OpenAPI
  schema and examples in CI.
- Test authz for another user's object, validation errors, empty pages, duplicate
  idempotency keys, rate limit, and 5xx masking.
- Keep E2E for critical flows only.

## Review checklist

- [ ] Consumers and style are named.
- [ ] Resources are business nouns, not tables.
- [ ] Methods and status codes are correct.
- [ ] Error shape is consistent and leaks nothing.
- [ ] Pagination/filter/sort are bounded.
- [ ] Retryable writes are safe; concurrency is handled.
- [ ] Authn, object-level authz, rate limits, payload limits are present.
- [ ] Versioning/deprecation is defined only where needed.
- [ ] Contract and implementation agree; tests cover failure paths.
- [ ] Reference docs are generated or linked from one source.

## Small-project defaults

REST/JSON, one problem-details shape, cursor only for large sets, idempotency for
money, framework auth, basic logs/metrics, OpenAPI when another consumer exists.
Skip guilds, portals, API catalogs, service mesh, and mandatory Pact for a solo
project.
