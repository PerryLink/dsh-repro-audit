# dsh-repro-audit

[English](README-en.md) | 简体中文

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)](package.json)

<!-- automd:compat -->
已验证于 DeepSeek Harness `dsh-v0.4.0-rc.1` · Node `>=24.9.0 <25 || >=26.13.1` · 对等依赖 `dsh-research-core ^0.1.0` · 零运行时依赖
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**4,206**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-repro-audit)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

![dsh-repro-audit 在 DeepSeek Harness Web UI 中的真实工具结果卡片](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## 简介

`dsh-repro-audit` 对科研项目执行有界只读扫描，记录 Git 提交与工作区状态、依赖锁文件、运行环境声明、输入数据与图表哈希、Notebook、显式随机种子以及可运行入口命令，自动评定可复现等级（`reproducible` / `partial` / `not_reproducible`），支持清单后漂移检测，并输出 Markdown 与 SARIF 2.1.0 审计报告卡。

## 快速上手

安装本插件及科研基础对等依赖：

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
# macOS / Linux
dsh --profile <name> --dump-config | grep dsh-repro-audit
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String dsh-repro-audit
```

安装后在对话中直接试一句：`对当前项目运行 repro_manifest 生成可复现清单，并用 repro_card 输出审稿人报告卡`（后续变更可用 `repro_check` 检测漂移）。

## 核心能力

- **有界可复现清单（`repro_manifest`）**：采集 Git 状态、锁文件、环境固定文件（`.nvmrc`、`.python-version`、`pyproject.toml`、`Dockerfile`）、数据与图表 SHA-256 哈希、Notebook、随机种子字面量及入口命令，写入 REP `ResearchRecord` 并生成缺口列表与等级评定。
- **清单后漂移检测（`repro_check`）**：重新扫描项目并与已保存清单比对，精准标记被修改、缺失或新增的产物。
- **审稿报告卡（`repro_card`）**：输出包含每个缺口代码、严重级别与整改建议的 Markdown 与 SARIF 2.1.0 报告。

## 工作原理

![dsh-repro-audit 工作流程图](docs/assets/dsh-repro-audit-flow-v5-light.svg)

只读扫描先汇总产物与缺口形成清单（`repro_manifest`），后续复检比对当前文件与清单以识别漂移（`repro_check`），最后由 `repro_card` 渲染为 Markdown 与 SARIF 2.1.0，最终学术判断由审阅者保留。

## 命令、工具与界面

- `repro_manifest` — 扫描 `{ path? }` 并返回 `{ ok, manifest, recordPath }`。
- `repro_check` — 比对 `{ manifest | manifestPath, path? }` 并返回 `{ ok, drift }`。
- `repro_card` — 将 `{ manifest, drift? }` 渲染为 `{ ok, markdown, sarif }`。

## 配置

主要配置项为 `enabled`（`true`）、`root`（`".repro-audit"`）、`workspaceRoot`（`process.cwd()`）、`maxFiles`（`2000`）、`maxDepth`（`6`）与 `maxFileBytes`（`8388608`）。完整配置项、缺口代码与错误码表见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **不执行项目代码**：绝不运行用户脚本或构建命令；仅以无 shell、5 秒超时、`-c core.fsmonitor=false`、`GIT_OPTIONAL_LOCKS=0` 并剥离继承 `GIT_*` 环境变量的方式调用只读 `git rev-parse` 与 `git status`。
- **有界且隔离的扫描**：跳过并报告符号链接而不跟随；自动排除 `.repro-audit` 及位于项目内的 `root` 目录；超出文件数或单文件哈希上限时显式报告 `scan_truncated` / `unhashed_data`。
- **证据边界**：清单仅证明扫描时刻文件字节存在且一致，不代表分析方法或结论本身正确。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已验证于 `dsh-v0.4.0-rc.1`）。
- **Node.js**：`>=24.9.0 <25 || >=26.13.1`（仅 ESM）。
- **对等依赖**：`dsh-research-core ^0.1.0`、`@deepseek-ai/cordis`、`@deepseek-ai/dsh-tools`、`@deepseek-ai/schemastery`。

## 扩展与进阶

- 可配合 `dsh-notebook-capture` 做 `.ipynb` 单元格级审计，并由 `dsh-research-report` 统一封存 REP 证据包。
- 可通过 `pnpm run bench:repro` 对接 `dsh-research-bench`（`data/repro`）运行冻结基准测试。

## FAQ

- **`not_reproducible` 与 `partial` 的判定标准是什么？** 出现任意 `error` 级缺口（`no_git_commit`、`no_lockfile`、`no_run_command`）或检测到漂移即判为 `not_reproducible`；仅存在警告级缺口（如 `no_environment`、`no_seed`）则判为 `partial`。
- **`repro_manifest` 会修改 Git 索引吗？** 不会，调用 `git` 时固定传入 `GIT_OPTIONAL_LOCKS=0` 与 `-c core.fsmonitor=false`，确保索引与工作区零改动。

## 生态与互操作

属于 PerryLink DeepSeek Harness 插件家族。完整插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可发布，安全策略见 [SECURITY.md](SECURITY.md)。

<!-- automd:footer -->
© PerryLink contributors · Apache-2.0
<!-- /automd:footer -->
