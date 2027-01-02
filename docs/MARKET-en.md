# dsh-repro-audit — Market Details

**One-line summary**: Reproducibility evidence audit plugin for DeepSeek Harness (`repro_manifest`, `repro_check`, `repro_card`) that captures Git state, lockfiles, runtime pins, data/figure hashes, seeds, and run commands via bounded read-only scans, scores reproducibility, and detects artifact drift.

![dsh-repro-audit tool card](assets/dsh-repro-audit-tool-card-2026-12-13.png)

## Key Highlights

- **Bounded Reproducibility Manifest (`repro_manifest`)**: Records Git commit/dirty status, lockfiles, environment pins (`.nvmrc`, `.python-version`, `pyproject.toml`, `Dockerfile`), data and figure SHA-256 hashes, notebooks, seed literals, and entry commands into a REP `ResearchRecord` and scores `reproducible`, `partial`, or `not_reproducible`.
- **Post-Manifest Drift Detection (`repro_check`)**: Compares current workspace files against a recorded manifest to flag modified, missing, or newly added artifacts.
- **Reviewer Report Cards (`repro_card`)**: Renders Markdown report cards and SARIF 2.1.0 findings with gap codes, severities, and remediation hints.
- **Strict Zero-Execution Boundary**: Never runs project code; read-only `git` invocations use a 5 s timeout, `-c core.fsmonitor=false`, `GIT_OPTIONAL_LOCKS=0`, and no shell, while symlinks are reported and skipped.

## Quick Install

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
```

## Key Configuration

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Enable or disable the plugin. |
| `root` | `string` | `".repro-audit"` | Relative store directory for REP manifests. |
| `workspaceRoot` | `string` | `process.cwd()` | Workspace boundary for bounded scanning. |
| `maxFiles` | `number` | `2000` | File count cap (`scan_truncated` when exceeded). |
| `maxDepth` | `number` | `6` | Maximum directory traversal depth. |
| `maxFileBytes` | `number` | `8388608` | Per-file hash cap in bytes (8 MiB; `unhashed_data` when exceeded). |

See [docs/configuration.md](configuration.md) for full option, gap-code, and error-code tables, and [docs/family.md](family.md) for ecosystem interoperability.
