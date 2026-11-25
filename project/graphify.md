# Graphify report

Date: 2026-11-25
Status: **detection complete; full build deferred. A scoped build is pending a
developer go/no-go.**

Why deferred: the corpus is 22× the runbook file threshold and no Gemini key is
configured, so a full semantic build is an unapproved cost. Detection artifacts
are retained so the build can resume without rescanning.

The developer's goal for the graph is **faster access to the context of all specs
and examples**. The value assessment below answers that directly: the graph is
useful for `examples/`, but not for the four specs, and a scoped build captures
most of the value at a fraction of the cost.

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

## Would the graph help planning?

Partly. The honest breakdown:

| Input | Size | Marginal value of a graph | Why |
|---|---|---|---|
| `specs/` | 4 files, ~2.1k lines | **Low** | They were already read in full. A graph adds navigation over material that fits in context, and risks adding an outdated summary between the agent and the source text. |
| `examples/` skill and workflow docs | ~1,100 `SKILL.md` + agents/commands/rules | **High** | Cross-document discovery is the real problem: which command references which skill, which rule applies to which stack, where a concept like verification or memory is handled across ECC, Impeccable, and UIPRO. |
| `examples/` code | ~5,100 code files | **Low for now** | AST extraction is free and deterministic, but the package design depends on the skill/workflow documents, not on ECC's or Impeccable's implementation code. |
| `examples/` bulk docs, translations, demos, assets | ~3,800 docs + images | **Low** | Mostly duplicated translations, demos, screenshots, and changelogs. Indexing them adds noise and cost. |

So the graph **would help**, but the benefit is concentrated in a small part of the
corpus and is a convenience, not a blocker. It does not replace reading the
original file: Graphify edges are `EXTRACTED`, `INFERRED`, or `AMBIGUOUS`, and the
index can be stale.

Recommended use:

- **Now:** targeted `grep` plus direct reads. The key files for planning were found
  quickly this way, and their conclusions are already recorded in `project/`.
- **Scoped build (optional, recommended if approved):** index `specs/` plus the
  canonical skill/agent/command/rule documents and the two design references.
  Query it for cross-document discovery during M1–M3.
- **Full build:** not recommended. The cost is disproportionate and the extra
  material is mostly noise.

## Proposed scope (recommended, needs approval)

Two viable scopes. Both exclude bulk `docs/`, translations, demos, screenshots,
and implementation code.

| Scope | Included | Files |
|---|---|---|
| **Tier A (recommended)** | `specs/`; ECC skills relevant to planning, architecture, verification, review, security, context, and UI; ECC `agents/` and the commands that drive those workflows; ECC `rules/`; Impeccable `SKILL.src.md`, `skill/reference/*`, `skill/agents/*`, `PRODUCT.md`, `DESIGN.md`; UIPRO `SKILL.md` files and data schemas | ~150–200 |
| **Tier B (breadth)** | Tier A plus every canonical ECC skill (`examples/ecc/skills/**/SKILL.md`, 328) and all ECC agents/commands (171) | ~600 |

Cost model: semantic extraction runs in chunks of 20–25 files bounded by ~6,000
lines. Tier A is roughly 8–10 chunks; Tier B is roughly 25–30. Both are feasible
with host subagents and no Gemini key, but Tier B costs several times more and
adds many near-duplicate skills.

Recommendation: **Tier A now**, expand to Tier B only if queries repeatedly miss
material that Tier A excluded.

Alternatives:

1. **Tier A scoped semantic graph (recommended).** Covers the decision-relevant
   material; bounded cost; reproducible.
2. **Tier B broad graph.** Closer to "all examples", still excludes the 4.3M words
   of bulk docs and demos; higher cost.
3. **Code-only AST graph.** Free and deterministic, but indexes implementation
   code rather than the skill documents that drive the design. Low value here.
4. **No graph.** Targeted `grep` plus direct reads remains sufficient; the
   conclusions are already recorded in `project/`.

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
