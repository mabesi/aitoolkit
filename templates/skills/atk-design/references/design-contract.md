# Design contract template

Use this to create or update `DESIGN.md`. Keep only the sections the project
needs; do not leave empty headings.

## Product

- What the product does, in one paragraph.
- Who uses it and in what context.
- The single most important task.

## Mode

`Persuade` | `Operate` | `Read` | `Experience`

One sentence explaining why this mode fits the surface.

## Direction

- Two or three concrete directions considered, with a one-line rationale each.
- The chosen direction and why it fits the product.
- What this direction deliberately avoids.
- The identity it preserves, for a refinement.

## Tokens

| Token | Value | Role |
|---|---|---|
| `--bg` |  | Page background |
| `--surface` |  | Cards, panels |
| `--text` |  | Primary text |
| `--muted` |  | Secondary text |
| `--accent` |  | One functional accent |
| `--danger` |  | Errors and destructive actions |
| `--space-*` |  | Spacing scale |
| `--radius-*` |  | Corner scale |
| `--shadow-*` |  | Elevation |
| `--font-*` |  | Type roles and scale |

Rules:

- One accent, used for one job.
- Text and background pairs must reach 4.5:1.
- No raw hex in components; use tokens.

## Components

For each core component: purpose, states, and constraints.

- States: default, hover, focus, active, disabled, loading.
- Data states: empty, partial, error, success.
- Do not create a component for a single use.

## Platform

### Web

- Breakpoints and what changes at each.
- Keyboard order and focus management.
- No horizontal scroll at 320px.

### Desktop

- Information density and panel behavior.
- Shortcuts and native conventions.

### Mobile

- 44px minimum targets.
- Thumb reach and one-handed navigation.
- Safe areas and orientation.

## States

- Empty: what the user sees and what action is offered.
- Loading: skeleton or progress, no layout shift.
- Error: what failed, what to do next, no stack trace.
- Success: confirmation without blocking.
- Partial: what is missing and how to recover.

## Accessibility floor

- 4.5:1 text contrast; 3:1 for large text and UI boundaries.
- Visible focus; no focus trap.
- Labels for every input; errors linked to fields.
- Keyboard reaches every action.
- `prefers-reduced-motion` respected.
- Icons have text or accessible names.

## Validation

- Static findings: `file:line — problem — fix`.
- Functional checks: form submit, validation, error path, keyboard.
- Rendered captures: viewport sizes and result.
- Local HTML: `node .aitoolkit/scripts/ui-audit.mjs <file>` checks 320/375/1280
  overflow, names, labels, alt, lang, and title. It does not check contrast or real
  keyboard traversal.
- Anything not checked is `UNVERIFIED` with a reason.
