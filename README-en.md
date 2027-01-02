# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Reproducibility evidence audit plugin for DeepSeek Harness (`repro_manifest`, `repro_check`, `repro_card`): performs a bounded read-only scan of Git state, lockfiles, environment pins, data and figure hashes, notebooks, seeds, and runnable commands, scores reproducibility level, detects artifact drift, and renders Markdown and SARIF 2.1.0 report cards.

![dsh-repro-audit real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## Overview

`dsh-repro-audit` performs a bounded, read-only scan of a research project to capture reproducibility evidence: Git commit and dirty state, dependency lockfiles, environment pins, input data hashes, figure hashes, notebooks, explicit random seeds, and runnable commands. It scores a reproducibility level (`reproducible`, `partial`, `not_reproducible`), detects post-manifest artifact drift, and renders Markdown and SARIF 2.1.0 report cards.

## Quick Start

Install the plugin alongside `dsh-research-core`:

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
```

Minimal workflow:

1. Run `repro_manifest` on the current project to record a REP `ResearchRecord` manifest and derive the reproducibility level.
2. Run `repro_check` later against that manifest to detect changed, missing, or newly added artifacts.
3. Run `repro_card` to render a reviewer-ready Markdown report card and SARIF 2.1.0 findings.

## Core Capabilities

- **Bounded reproducibility manifest (`repro_manifest`)**: Records Git state, lockfiles, runtime pins (`.nvmrc`, `.python-version`, `pyproject.toml`, `Dockerfile`), data and figure SHA-256 hashes, notebooks, random seed literals, and entry commands into a REP `ResearchRecord` with gap codes and a derived reproducibility level.
- **Post-manifest drift detection (`repro_check`)**: Re-scans the project against a recorded manifest and flags changed, missing, or newly added artifacts.
- **Reviewer report cards (`repro_card`)**: Renders Markdown and SARIF 2.1.0 summaries listing every gap code, severity, and actionable remediation hint.

## How It Works

![dsh-repro-audit workflow diagram](docs/assets/dsh-repro-audit-flow-v5-light.svg)

A read-only scan collects project artifacts and gaps into a manifest (`repro_manifest`), a subsequent scan compares current files against that manifest to detect drift (`repro_check`), and `repro_card` renders both into Markdown and SARIF 2.1.0 while keeping the final scientific verdict with the reviewer.

## Commands, Tools & UI

| Tool | Purpose | Key Outputs |
| --- | --- | --- |
| `repro_manifest` | Scan `{ path? }` and capture reproducibility evidence | `{ ok, manifest, recordPath }` |
| `repro_check` | Compare `{ manifest \| manifestPath, path? }` against current files | `{ ok, drift }` |
| `repro_card` | Render `{ manifest, drift? }` into reviewer reports | `{ ok, markdown, sarif }` |

## Configuration

Key options (full option, gap-code, and error-code tables live in [docs/configuration.md](docs/configuration.md)):

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Enable or disable `dsh-repro-audit`. |
| `root` | `string` | `".repro-audit"` | Relative store directory for REP manifest records. |
| `workspaceRoot` | `string` | `process.cwd()` | Workspace boundary for bounded project scanning. |
| `maxFiles` | `number` | `2000` | Maximum files scanned before flagging `scan_truncated`. |
| `maxDepth` | `number` | `6` | Maximum directory traversal depth. |
| `maxFileBytes` | `number` | `8388608` | Maximum file byte size hashed (8 MiB; larger files flagged `unhashed_data`). |

## Security Boundaries, Permissions & Known Limitations

- **No project execution**: Project code is never executed; the only subprocesses are read-only `git rev-parse` and `git status` with a 5 s timeout, `-c core.fsmonitor=false`, `GIT_OPTIONAL_LOCKS=0`, stripped `GIT_*` environment variables, and no shell.
- **Bounded & isolated scanning**: Symlinks are reported and skipped, never followed; `.repro-audit` (or any configured store `root` inside the project) is excluded from scans; file count and hash byte caps are enforced and reported via `scan_truncated` and `unhashed_data`.
- **Evidence boundary**: A manifest proves which bytes existed at scan time; it does not prove that the analysis is scientifically valid.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (verified on `dsh-v0.4.0-rc.1`, adapted for `0.4.1-alpha.1` PTC default mode).
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM only).
- **Peers**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery`.

## Extensions & Advanced Usage

- Pair with `dsh-notebook-capture` for cell-level `.ipynb` inspection and `dsh-research-report` for sealing project-level REP packages.
- Run the frozen synthetic benchmark via `pnpm run bench:repro` against `dsh-research-bench` (`data/repro`).

## FAQ

**What makes a project `not_reproducible` vs. `partial`?**  
Any `error` gap (`no_git_commit`, `no_lockfile`, `no_run_command`) or drift yields `not_reproducible`; warning-only gaps (such as `no_environment` or `no_seed`) yield `partial`.

**Does `repro_manifest` modify the Git index?**  
No. It invokes `git` with `GIT_OPTIONAL_LOCKS=0` and `-c core.fsmonitor=false` so the working tree and index remain untouched.

## Ecosystem & Interoperability

Part of the PerryLink DeepSeek Harness plugin family. Browse the full catalog in [docs/family.md](docs/family.md).

## Development & License

- Verification: `pnpm run check`
- Benchmark suite: `pnpm run bench:repro`
- License & security: [LICENSE](LICENSE) (Apache-2.0), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md)
