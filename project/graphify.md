# Graphify report

Date: 2026-11-25
Status: **detection complete; graph build deferred by developer decision on 2026-11-25.**

Deferral rationale: the corpus is 22× the runbook file threshold and no Gemini
key is configured, so a full semantic build is an unapproved cost. Detection
artifacts are retained so the build can resume without rescanning. Revisit after
the architecture baseline is approved, indexing only the chosen architecture's
inputs.

## Environment

| Item | Value |
|---|---|
| Graphify CLI | 0.9.118, `/home/plinio/.local/bin/graphify` |
| Python interpreter | `/home/plinio/.local/share/uv/tools/graphifyy/bin/python` |
| Runbook used | Installed skill `/home/plinio/.config/opencode/skills/graphify/SKILL.md` (documented interface, not guessed flags) |
| `GEMINI_API_KEY` / `GOOGLE_API_KEY` | not set |

## Commands executed

Interpreter resolution and scan root, exactly as the runbook specifies:

```bash
mkdir -p graphify-out
GRAPHIFY_BIN=$(which graphify)
PYTHON=$(head -1 "$GRAPHIFY_BIN" | tr -d '#!')
"$PYTHON" -c "import sys; open('graphify-out/.graphify_python','w',encoding='utf-8').write(sys.executable)"
printf '%s' "$PWD" > graphify-out/.graphify_root
```

Corpus detection:

```bash
$(cat graphify-out/.graphify_python) -c "
import json
from graphify.detect import detect
from graphify.paths import out_path
from graphify.watch import _read_build_excludes, _read_build_gitignore
from pathlib import Path
INPUT_PATH = Path('graphify-out/.graphify_root').read_text(encoding='utf-8-sig').strip()
result = detect(Path(INPUT_PATH), extra_excludes=_read_build_excludes(out_path()), gitignore=_read_build_gitignore(out_path()))
Path('graphify-out/.graphify_detect_all.json').write_text(json.dumps(result, ensure_ascii=False), encoding='utf-8')
"
```

Outputs written so far: `graphify-out/.graphify_python`,
`graphify-out/.graphify_root`, `graphify-out/.graphify_detect_all.json`.
No `graph.json`, `GRAPH_REPORT.md`, or `graph.html` exists yet.

## Detection result

```
Corpus: 10,147 files · ~11,299,442 words
  code:     5,110 files
  docs:     4,927 files
  images:     106 files
  video:        2 files
  papers:       2 files
```

Distribution by top-level path:

| Path | Files |
|---|---|
| `examples/` | 10,142 |
| `specs/` | 4 |
| repository root | 1 (`AGENTS.md`) |

Breakdown of `examples/`:

| Snapshot | Markdown | `SKILL.md` |
|---|---|---|
| ECC | 2,928 | 1,089 (328 canonical under `skills/`, 518 under `docs/`, 138 under `pi/`, plus `.agents/`, `.kiro/`, `.cursor/` duplicates) |
| Impeccable | 1,299 | 26 |
| UI/UX Pro Max | 153 | 13 |

### Sensitive-file matches

Graphify flagged 8 paths. All are **false positives** caused by the word
"token" in design-token filenames, except one genuine fixture:

- `examples/ecc/docker/context-profiles/complex-eval/cases/sentinel-api/files/data/secret.txt`
  — a synthetic evaluation fixture, not a real credential.
- The remaining 7 are CSS/JSON design-token files and test fixtures under
  `examples/impeccable/`.

No real secret was found. These paths are intentionally left in the snapshots
because they are upstream test fixtures; they must never be published.

## Why the graph was not built yet

The Graphify runbook requires narrowing the corpus when it exceeds either
threshold (`total_words > 2,000,000` or `total_files > 500`). This corpus is
**22× the file threshold and 5.6× the word threshold**.

Semantic extraction of 4,927 documents would require either:

- a Gemini key (not configured), or
- dispatching the host agent over roughly **200 chunks of 20–25 files** —
  hundreds of model calls against third-party reference material, with a cost
  that has not been approved.

Building the full graph is therefore a resource decision, not a technical
impossibility. Per `AGENTS.md`, it is reported rather than silently approximated.

## Proposed scope (recommended, needs approval)

Build a scoped navigation index that covers the material the plan actually
depends on, and record exclusions explicitly:

| Scope | Included | Estimated files |
|---|---|---|
| `specs/` | all 4 specifications | 4 |
| ECC canonical skills | `examples/ecc/skills/**/SKILL.md` | 328 |
| ECC roles and workflows | `examples/ecc/agents/*.md`, `examples/ecc/commands/*.md` | 171 |
| ECC rules | `examples/ecc/rules/**/*.md` | ~40 |
| Impeccable | `skill/SKILL.src.md`, `skill/reference/*.md`, `skill/agents/*.md`, `PRODUCT.md`, `DESIGN.md` | ~52 |
| UI/UX Pro Max | `.claude/skills/**/SKILL.md`, `skill.json`, `src/ui-ux-pro-max/data/*.csv` metadata | ~15 |
| Root | `AGENTS.md` | 1 |

About **610 documents**. Still large for semantic extraction, so a second
narrowing may be needed (for example, ECC `skills/` limited to
planning/architecture/verification/security/context skills, ≈40 files).

Alternatives:

1. **Scoped semantic graph (recommended).** ~100–200 curated docs; covers both
   `specs/` and `examples/`; reproducible; bounded cost.
2. **Code-only AST graph over `examples/`.** Free and deterministic, but it
   indexes implementation code, not the skill/planning documents that matter
   here. Low value for this planning phase.
3. **Full semantic graph.** Maximum coverage, unapproved and expensive without a
   Gemini key.
4. **Defer the graph** until after the v1/v2 decision, then index only the chosen
   architecture's inputs.

## Freshness and coverage checks (to run after the build)

- `graphify-out/.graphify_root` and `.graphify_python` both exist (done).
- After building: assert `graph.json` contains node `source_file` values under
  both `specs/` and `examples/`.
- Compare the manifest in `graphify-out/` against source hashes; `mtime` alone is
  not accepted as proof of freshness (this is also conflict C10 against `03`).
- Record Graphify version, command, input scope, exclusions, and output paths in
  this file after the build.
- Treat graph output as an auxiliary index. Every planning decision was and will
  be verified against the original specification text.
