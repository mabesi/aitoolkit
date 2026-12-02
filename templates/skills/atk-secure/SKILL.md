---
name: atk-secure
description: "Run a focused security review. Use when a change touches auth, secrets, data, external input, uploads, webhooks, payments, infrastructure, or agent configuration."
license: MIT
---

# atk-secure

Check the attack surface the change actually touches.

## When to use

- Authentication, authorization, sessions, tokens, or permissions.
- Secrets, credentials, or configuration.
- SQL/ORM, persistence, migrations, or data exports.
- External input, uploads, webhooks, redirects, or URLs.
- Payments, billing, or personally identifiable data.
- CI, infrastructure, or agent permissions.

## Checklist

- **Authn/authz:** every sensitive action checks identity and permission on the
  server. Missing identity denies; never fail open.
- **IDOR:** object access is scoped to the caller.
- **Injection:** parameterized queries; no string-built SQL or shell.
- **XSS:** output encoded; user HTML sanitized.
- **CSRF:** state-changing requests protected.
- **SSRF/path traversal:** URLs and paths validated and allowlisted.
- **Secrets:** none in code, logs, errors, URLs, or the diff.
- **Input validation:** allowlist, size limits, type checks.
- **Uploads:** type, size, extension, and storage location controlled.
- **Errors:** no stack traces, SQL, or secrets exposed to users.
- **Rate limiting:** on authentication and expensive endpoints.
- **Dependencies:** no new unpinned or unmaintained package.
- **Agent config:** no broad shell, no unpinned MCP server, no secret in config.

## Rules

- Textual rules are advisory; runtime permissions are the boundary.
- Do not print or copy a secret; cite the file and line.
- Report only what the diff or its immediate dependencies affect.
- Distinguish a confirmed issue from a suspicion.
- If a check was not possible, mark it `UNVERIFIED`.

## Output

`file:line — severity — issue — fix`

Then: scope reviewed, checks not applicable, and what remains unverified.

## Exit criteria

- Every applicable check has a result.
- Blockers are fixed or explicitly accepted.
- No secret appears in the report.
