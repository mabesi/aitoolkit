# Roadmap

## M1 — Foundation

Shipped:

- hash-aware installer with `init`, `update`, `doctor`, and `uninstall`;
- canonical `.agents/skills/` tree and Claude Code symlink shim;
- router and three memory templates;
- `shrink-output.mjs` and `review-packet.mjs`;
- OpenCode discovery verified on 2.4.0.

## M2 — Reliability

Shipped:

- eleven skills: `ak-task`, `ak-implement`, `ak-debug`, `ak-verify`, `ak-review`,
  `ak-secure`, `ak-design`, `ak-api`, `ak-docs`, `ak-data`, `ak-backend`;
- opt-in OpenCode permission profile and `doctor` audit;
- evaluation harness with eight fixtures, repeated-run support, JSONL records,
  CSV reports, and a token chart;
- first evaluation matrix: 16 runs, 13 completed, 3 timeouts;
- router stop conditions after the matrix: Direct fast path, memory-first, 8-read
  / 3-round budget, UI stop condition;
- targeted matrix 2: 30 runs, Direct timeout fixed (3/3), UI timeouts remain,
  two brittle checks fixed;
- UI timeout experiment (matrix 3): 6 runs, 30-minute timeout, zero completed;
  all sessions interrupted while polishing. Open-ended UI is a non-termination
  problem, not a time-budget problem.
- Bounded UI retest (matrix 4): 6/6 completed, zero timeouts, all checks passing.
- Coverage matrix 5: 16/16 completed, zero timeouts, all checks passing. Kit input
  was higher in 8/8 fixtures, so no savings claim is made.

Pending:

- cost investigation: session analysis done; cache-aware experiment and lite mode still pending;
- full eight-fixture matrix with three repetitions and a cache-aware protocol;
- browser-rendered validation.

## M3 — Differentiation

Shipped:

- `ak-design` and the lazy design contract.

Planned:

- `browser-qa` plugin for rendered and functional UI checks;
- `graph-client` plugin with content-hash freshness;
- runtime probes and adapters for Codex, Cursor, Antigravity, and Gemini CLI;
- deeper security integration with external scanners.

## Not planned for 1.0

- A custom agent harness.
- A built-in graph engine.
- Bundled SaaS integrations.
- Automatic deployment or publishing.
