# Data and migration reference

Use this after `atk-data` has named access patterns and constraints.

## Store choice

| Need | Default | Use something else when |
|---|---|---|
| Relations, transactions, constraints | PostgreSQL | Embedded/single-user: SQLite |
| Simple cache / ephemeral counters | Redis | Durable truth: SQL |
| Document-shaped, variable fields | PostgreSQL JSONB | A measured document workload justifies MongoDB |
| Massive simple key access | SQL first | DynamoDB/Cassandra only with measured scale |
| Full-text search | PostgreSQL FTS | A dedicated search engine when relevance/scale demands it |
| Time series | PostgreSQL partitioned tables | A time-series engine when volume/retention demand it |

Do not add polyglot persistence without an owner, a backup plan, and a measured
reason.

## Modeling and types

- Conceptual → logical → physical; name business entities.
- Primary keys: UUID/opaque string unless a safe natural key exists.
- Money: `NUMERIC(precision, scale)`, never `FLOAT`.
- Time: `TIMESTAMPTZ`/UTC; store the zone when the domain needs it.
- Status: constrained enum/check; not free text.
- Constraints: `NOT NULL`, `UNIQUE`, foreign keys, checks. Validate at the
  boundary too.
- Normalize for integrity; denormalize only for measured read patterns.
- Do not expose table columns directly as API fields; translate.

## Migration safety

| Change | Safer pattern |
|---|---|
| Add nullable column | Add first; backfill; add constraint later |
| Add NOT NULL/default | Add nullable/default; backfill; validate; enforce |
| Add index on large table | `CREATE INDEX CONCURRENTLY` (PostgreSQL) or online DDL (MySQL) |
| Add FK/check | Add `NOT VALID` where supported; validate in background |
| Rename column | Add new; dual-write/read; migrate; remove old |
| Change type | New column; backfill; swap; remove old |
| Drop column/table | Stop reads/writes first; backup; drop later |

Rules: versioned scripts, deterministic order, no manual prod DDL, test on
realistic volume, separate schema migration from backfill, and know the lock
behavior of your engine.

## Expand-contract

1. **Expand:** add the new nullable column/table/index; old and new code work.
2. **Migrate:** deploy code that writes both or reads the new source; backfill.
3. **Switch:** make the new path authoritative; verify counts/checksums.
4. **Contract:** remove the old column/table/index after no code uses it.

Use when old and new app versions must coexist. A solo app with a short deploy
window may use a simpler additive migration.

## Backfill

- Separate job/script from the schema migration.
- Batch by stable key/time range, not offset on a changing table.
- Idempotent upserts; checkpoint after each batch; resume after failure.
- Throttle I/O; pause if replication lag/latency rises.
- Validate row counts, checksums, nulls, uniqueness, and business invariants.
- Do not run two backfills on the same table concurrently.
- Keep a dry-run/count mode and a rollback/compensation plan.

## Indexes

- Use `EXPLAIN (ANALYZE, BUFFERS)` before and after.
- B-tree: equality/range/order; GIN: arrays/JSONB/full-text; GiST/SP-GiST:
  geometry; BRIN: huge correlated ranges.
- Index selective filters and joins; avoid low-cardinality-only indexes.
- Avoid functions/leading wildcards on the indexed side.
- Every index costs writes and space; remove unused ones.
- Create large indexes concurrently/online; monitor build impact.

## Backup, rollback, recovery

- Backup before destructive work; verify the backup; test restore.
- Prefer roll-forward/compensating migrations over destructive down-migrations.
- Define RPO/RTO for the project; a daily backup is not a restore test.
- Record the abort signal (errors, latency, locks, mismatch) and the recovery
  command.
- For failed backfills, resume from checkpoint; do not duplicate side effects.

## Tests

- Migration on an empty database and on representative data.
- Constraints and invalid data.
- Backfill idempotency and checkpoint resume.
- Query plans for critical queries.
- Restore drill in a staging/local environment.
- Data quality: counts, nulls, uniqueness, referential integrity, freshness.

## Security and retention

- Least-privilege database users; app user cannot run DDL in production.
- TLS in transit, encryption at rest, secrets outside code.
- Classify PII; define retention, deletion, and masked test data.
- Audit destructive operations; never copy production PII into tests.

## Review checklist

- [ ] Access patterns, volume, consistency, and retention are named.
- [ ] Store choice is justified; no unnecessary second store.
- [ ] Types and constraints protect money, time, status, and relations.
- [ ] Migration order is safe for the deployed app; locks are understood.
- [ ] Backfill is idempotent, batched, checkpointed, and validated.
- [ ] Indexes are based on query plans, not guesses.
- [ ] Backup/restore and rollback/roll-forward are defined.
- [ ] Tests cover empty, representative, invalid, and restore cases.
- [ ] PII, privileges, TLS, and retention are addressed.
- [ ] Runbook and owner are recorded.

## Small-project defaults

PostgreSQL/SQLite, one schema, versioned migrations, additive changes, batched
backfill only when needed, measured indexes, daily backup with a tested restore.
No sharding, data mesh, lakehouse, or streaming platform unless the product
actually needs it.
