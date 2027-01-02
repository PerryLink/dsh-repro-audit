# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](package.json)

<!-- automd:compat -->
Verified on DeepSeek Harness `dsh-v0.4.0-rc.1` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Peer `dsh-research-core ^0.1.0` · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**4,206**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-repro-audit)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

![dsh-repro-audit real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)


### Try This First

> Run `repro_manifest` on the current project and render a reviewer-ready Markdown card with `repro_card`.

## Overview

`dsh-repro-audit` performs a bounded, read-only scan of a research project to capture reproducibility evidence: Git commit and dirty state, dependency lockfiles, environment pins, input data hashes, figure hashes, notebooks, explicit random seeds, and runnable commands. It scores a reproducibility level (`reproducible`, `partial`, `not_reproducible`), detects post-manifest artifact drift, and renders Markdown and SARIF 2.1.0 report cards.

## Quick Start

Install the plugin alongside the shared research core peer:

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
# macOS / Linux
dsh --profile <name> --dump-config | grep dsh-repro-audit
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String dsh-repro-audit
```

Try a first prompt in chat: `Run repro_manifest on the current project and render a reviewer-ready Markdown card with repro_card` (then use `repro_check` later to detect artifact drift).

## Core Capabilities

- **Bounded reproducibility manifest (`repro_manifest`)**: Records Git state, lockfiles, runtime pins (`.nvmrc`, `.python-version`, `pyproject.toml`, `Dockerfile`), data and figure SHA-256 hashes, notebooks, random seed literals, and entry commands into a REP `ResearchRecord` with gap codes and a derived reproducibility level.
- **Post-manifest drift detection (`repro_check`)**: Re-scans the project against a recorded manifest and flags changed, missing, or newly added artifacts.
- **Reviewer report cards (`repro_card`)**: Renders Markdown and SARIF 2.1.0 summaries listing every gap code, severity, and actionable remediation hint.

## How It Works

![dsh-repro-audit workflow diagram](docs/assets/dsh-repro-audit-flow-v5-light.svg)

A read-only scan collects project artifacts and gaps into a manifest (`repro_manifest`), a subsequent scan compares current files against that manifest to detect drift (`repro_check`), and `repro_card` renders both into Markdown and SARIF 2.1.0 while keeping the final scientific verdict with the reviewer.

## Commands, Tools & UI

- `repro_manifest` — Scans `{ path? }` and returns `{ ok, manifest, recordPath }`.
- `repro_check` — Compares `{ manifest | manifestPath, path? }` and returns `{ ok, drift }`.
- `repro_card` — Renders `{ manifest, drift? }` into `{ ok, markdown, sarif }`.

## Configuration

Key options: `enabled` (`true`), `root` (`".repro-audit"`), `workspaceRoot` (`process.cwd()`), `maxFiles` (`2000`), `maxDepth` (`6`), and `maxFileBytes` (`8388608`). Full option, gap-code, and error-code tables live in [docs/configuration.md](docs/configuration.md).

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

- **What makes a project `not_reproducible` vs. `partial`?** Any `error` gap (`no_git_commit`, `no_lockfile`, `no_run_command`) or drift yields `not_reproducible`; warning-only gaps (such as `no_environment` or `no_seed`) yield `partial`.
- **Does `repro_manifest` modify the Git index?** No. It invokes `git` with `GIT_OPTIONAL_LOCKS=0` and `-c core.fsmonitor=false` so the working tree and index remain untouched.

## Ecosystem & Interoperability

Part of the PerryLink DeepSeek Harness plugin family. Browse the full catalog in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm run check
```

Licensed under [Apache-2.0](LICENSE). Security policy in [SECURITY.md](SECURITY.md).

<!-- automd:footer -->
© PerryLink contributors · Apache-2.0
<!-- /automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
