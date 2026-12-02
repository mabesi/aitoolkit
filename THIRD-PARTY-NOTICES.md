# Third-party notices

The root MIT license in `LICENSE` covers agent-kit source code, documentation,
templates, and scripts authored by this project.

During planning, three third-party repositories were consulted as reference
material. They are kept **locally** in `examples/` and are intentionally **not
versioned**, not distributed, and not part of the npm package.

| Directory (local only) | Upstream | Revision | License |
|---|---|---|---|
| `examples/ecc/` | https://github.com/affaan-m/ECC | `4adeee6732a12d1540f49a4d50a38ce8c97f9a53` | MIT |
| `examples/impeccable/` | https://github.com/pbakaus/impeccable | `b49177d32788f2dc585c42831d845dacf1ebed2c` | Apache-2.0 |
| `examples/ui-ux-pro-max/` | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | `8db36338810d0942567b97ce439affd1619fcf31` | MIT |

Each local snapshot retains its upstream `LICENSE` and, where present, `NOTICE`
file. Restore commands and attribution obligations are recorded in
`project/reference-sources.md` in the repository; `project/` is not part of the
npm package.

Nothing from these repositories is imported by agent-kit code. No upstream
install script was executed. If any concept or wording from a reference is
reused in the future, it must be attributed and checked against that license
before being committed.
