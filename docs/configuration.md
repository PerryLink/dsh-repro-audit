# Configuration & Tool Reference (`dsh-repro-audit`)

## Plugin Configuration

| Key | Type | Default | Description |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Set to `false` to disable mounting all tools. |
| `root` | `string` | `.repro-audit` | Directory for storing generated manifests and REP records. |
| `workspaceRoot` | `string` | `process.cwd()` | Project paths must resolve strictly inside this directory. |
| `maxFiles` | `number` | `2000` | Maximum files visited per scan; exceeding triggers `scan_truncated`. |
| `maxDepth` | `number` | `6` | Maximum directory recursion depth. |
| `maxFileBytes` | `number` | `8388608` | Per-file SHA-256 hash cap (8 MiB); larger data files trigger `unhashed_data`. |

Ignored directories: `.git`, `node_modules`, `.venv`, `dist`, `build`, `target`, `__pycache__`, `coverage`, `.next`, caches, `.repro-audit`, and the configured store `root` when inside the scanned tree.

## Tools

| Tool | Inputs | Outputs |
|---|---|---|
| `repro_manifest` | `{ path? }` | `{ ok, manifest, recordPath }` — bounded read-only scan recording git commit/dirty state, lockfiles, environment pins, data/figure hashes, notebooks, seeds, run commands, gaps, and reproducibility level. |
| `repro_check` | `{ manifest \| manifestPath, path? }` | `{ ok, drift }` — re-scans the project and flags changed, missing, or newly added artifacts against the recorded manifest. |
| `repro_card` | `{ manifest, drift? }` | `{ ok, markdown, sarif }` — Markdown and SARIF 2.1.0 report card with severity and remediation hints. |

## Gap Codes & Reproducibility Levels

| Code | Severity | Meaning |
|---|---|---|
| `no_git_commit` | `error` | Not a git repository or no commit present. |
| `no_lockfile` | `error` | No dependency lockfile recorded. |
| `no_run_command` | `error` | No runnable entry point found. |
| `dirty_worktree` | `warning` | Uncommitted changes exist in the working tree. |
| `no_seed` | `warning` | Scripts exist without any detected random seed literal. |
| `no_data` | `warning` | No input data file found in the project. |
| `no_environment` | `warning` | No runtime or environment pin found. |
| `unhashed_data` | `warning` | A data file exceeded `maxFileBytes`. |
| `scan_truncated` | `warning` | The `maxFiles` scan cap was reached. |
| `no_figures` | `info` | No figure or table output found. |

Levels: `reproducible` (no error/warning gap), `partial` (warnings only), `not_reproducible` (any error gap or drift), `unknown` (reserved).

Error codes: `INVALID_INPUT`, `NOT_FOUND`, `PATH_ESCAPE`, `NOT_A_DIRECTORY`, `INVALID_MANIFEST`, `STORE_ERROR`.
