# Roadmap

## M1 — Foundation (complete, 2026-12-01)

Shipped:

- hash-aware installer with `init`, `update`, `doctor`, and `uninstall`;
- canonical `.agents/skills/` tree and Claude Code symlink shim;
- kernel router, three memory templates, per-domain learner profile, and project
  scan (`project.json`, `PROJECT.md`, starter `verify.json`);
- eight micro-skills: `atk-plan`, `atk-build`, `atk-review`, `atk-secure`, `atk-design`,
  `atk-api`, `atk-data`, `atk-deliver`;
- verification gate with a pre-commit hook and levels 0–3, derived from the diff
  when `hookLevel` is `auto`;
- OpenCode policy plugin and permission profile (`policy install|audit|remove`);
- clean install and `doctor` at 0 errors / 0 warnings;
- the full test suite passed.

Deferred:

- human pilot with one beginner and one experienced participant;
- publication.

## M2 — Reliability (in progress)

Shipped:

- evaluation harness with fixtures, repeated-run support, JSONL records, CSV
  reports, and a token chart;
- matrices 1–5: Direct fast path, bounded UI stop condition, coverage 16/16, no
  timeouts in the bounded runs; recorded in `project/eval-matrix-1.md` through
  `eval-matrix-5.md`;
- single-pack re-architecture: kernel, project profile, eight micro-skills,
  enforcement, adaptive verification (D-048, D-051–D-053, D-057);
- evidence: no outcome advantage on the strong model across engineering, hidden
  requirement, continuity, and competitor matrices; the gate helps a weaker model
  (0/3 → 3/3 at 2.05×); recorded in
  `project/engineering-smaller-model-results-2026-11-30.md`;
- policy plugin verified with `--auto`: a `.env` read is blocked at the tool
  boundary;
- final 36-run matrix with list pricing: functional acceptance 12/12 in every arm;
  kit-guided 2.23× and kit-installed 1.66× the baseline cost per functional task;
  recorded in `project/final-matrix-2026-12-01.md`.

Pending:

- human pilot protocol (ready, not run);
- human pilot.

Gate: a security-triggering change cannot pass without the checklist; the final
package must beat the minimal counterfactual on at least one accepted-task metric.

## M3 — Differentiation

Shipped:

- `atk-design` and the lazy design contract;
- `ui-audit`: local Chrome/Chromium check for 320/375/1280 overflow, accessible
  names, labels, image alt, `lang`, and title on a static HTML file or served URL;
- `browser-qa`: served-app alias with console errors, contrast, keyboard
  traversal and focus-style checks, screenshots, baseline pixel diff, and a small
  JSON flow (`fill`, `click`, `hover`, `upload`, `expectText`, `expectUrl`,
  `wait`);
- `graph`: local `graphify-out/graph.json` status, query, and explain with mtime
  freshness and `rg`/`grep` fallback.

Planned:

- multi-tab flows;
- runtime probes and adapters for Codex, Cursor, and other harnesses;
- deeper security integration with external scanners.

## Not planned for 1.0

- A custom agent harness.
- A built-in graph engine.
- Bundled SaaS integrations.
- Automatic deployment or publishing.
