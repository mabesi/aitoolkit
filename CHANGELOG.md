# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Repository scaffold: README, license, third-party notices, contribution and
  security policies.
- Documentation structure under `docs/` (product) and `project/` (control records).
- Planning records: source inventory, reference package inventory, specification
  conflict register, v1/v2 comparison, runtime compatibility, token economics,
  Graphify report.
- Local reference snapshots and specifications are intentionally **not
  versioned**; their pinned revisions are recorded in `project/reference-sources.md`.

### Not yet implemented

- CLI (`init`, `update`, `doctor`, `uninstall`).
- Router, skills, memory templates, and deterministic scripts.
- Runtime adapters and discovery probes.
- Evaluation harness.

No version has been published to npm.
