# Introduction

AI coding agents are fast, compliant, and confidently wrong. They edit before they
understand, fix symptoms instead of causes, declare completion without evidence,
and produce interfaces with no design intent. Large skill packs try to help by
loading hundreds of instructions, which makes the context problem worse.

agent-kit takes the opposite approach: a small router, eleven procedures loaded on
demand, deterministic scripts, and a completion rule based on evidence.

## What it changes

- **Triage:** risk, impact, uncertainty, and reversibility decide the ceremony.
- **Requirements:** a short contract before non-trivial work.
- **Implementation:** behavior-first tests and the smallest correct diff.
- **Debugging:** prove the cause before changing code.
- **Verification:** every acceptance criterion maps to evidence.
- **Review:** spec conformance and quality over the full working tree.
- **Security:** checks triggered by the surface the change touches.
- **Design:** product understanding, a deliberate direction, and validation.
- **API:** contract-first design, errors, pagination, auth, and versioning.
- **Documentation:** README, quickstart, guides, reference, and runbooks.
- **Data:** schema, migration, backfill, indexes, backup, and retention.
- **Backend:** modular monolith, auth, jobs, observability, and runbook.
- **Memory:** session state, durable facts, and decisions kept separate.

## What it is not

- Not a framework or an agent harness.
- Not a code-graph engine.
- Not a deployment tool.
- Not a replacement for tests, review, or human judgment.

## Design principles

1. Read before changing.
2. Evidence over confidence.
3. Surface conflicts instead of silently resolving them.
4. Measure rather than market.
5. Least privilege.
6. Stay small.
7. Preserve user work.

## Who it is for

Solo developers and small teams working on small and medium projects, who want
fewer wrong turns without adopting a large process.
