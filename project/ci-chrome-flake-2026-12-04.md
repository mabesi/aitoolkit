# Chrome DevTools flake — 2026-12-04

Status: mitigated; effect on CI **UNVERIFIED** until the next push runs the
workflow.

## Problem

`tests/browser-qa.test.mjs` and `tests/ui-audit.test.mjs` failed twice on GitHub
runners with `Chrome DevTools port did not open`. The rerun passed both times. The
runner failure was environmental, but the launcher gave no diagnostic and had no
retry.

## Change

In `templates/scripts/ui-audit.mjs`:

- Add `--disable-dev-shm-usage` to the Chrome arguments. A small `/dev/shm` in a
  container is a known cause of headless Chrome dying in startup.
- Capture Chrome stderr (bounded to 4 KB) instead of discarding it, and include
  the tail in the error message.
- Retry the launch with a fresh profile (three attempts, 20 s each) and kill the
  failed child before retrying.
- Error message now says "after 3 attempts" plus the captured stderr.

## Second occurrence

The first mitigation did not prevent the next failure: the run for push
`1849c5b..73694b6` failed in `Test suite`, and its rerun passed. GitHub returned
no log for the failed attempt, so the captured stderr never surfaced. Three
attempts at 20 s are a bounded absorber; if the failure returns and the log is
available, the stderr tail should name the cause.

## Verification

- `npm test`: 140/140, including the twelve browser and UI tests, locally.
- Local runs cannot reproduce the runner condition, so the retry path is exercised
  only by code inspection. The real check is the next CI run.

## Why not more

- A third attempt or a longer timeout would hide a real launch failure rather than
  absorb a transient one.
- The captured stderr is the important part: if the flake returns, the CI log will
  now say why Chrome died.

## Next

After the next push, check whether the browser tests pass on the first attempt and
whether any retry message appears in the log. If the same failure recurs with
stderr, fix the launch cause instead of adding retries.
