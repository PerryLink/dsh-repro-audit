# dsh-repro-audit — 市场详情

**一句话定位**：面向 DeepSeek Harness 的科研可复现性证据审计插件，提供 `repro_manifest`、`repro_check` 与 `repro_card` 三个有界只读工具，自动采集 Git、锁文件、环境声明、数据/图表哈希与随机种子并检测清单漂移。

![dsh-repro-audit 工具卡片](assets/dsh-repro-audit-tool-card-2026-12-13.png)

## 核心价值

- **有界可复现清单（`repro_manifest`）**：只读扫描 Git 提交与脏状态、依赖锁文件、运行时环境声明（`.nvmrc`、`.python-version`、`pyproject.toml`、`Dockerfile`）、输入数据与图表 SHA-256 哈希、Notebook、随机种子字面量及入口命令，写入 REP `ResearchRecord` 并评定 `reproducible` / `partial` / `not_reproducible`。
- **清单后产物漂移检测（`repro_check`）**：对照既有清单重新扫描，精准定位被修改、缺失或新增的产物文件。
- **审稿级多形态报告（`repro_card`）**：输出 Markdown 报告卡与 SARIF 2.1.0 诊断载荷，逐条列出缺口码、严重度与修复建议。
- **严格零执行安全边界**：不运行项目代码；`git` 子进程带 5 秒超时、`-c core.fsmonitor=false`、`GIT_OPTIONAL_LOCKS=0` 与无 shell 限制，符号链接只报不跟。

## 快速安装

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
```

## 常用配置项

| 配置键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 是否启用插件。 |
| `root` | `string` | `".repro-audit"` | REP 清单相对存储目录。 |
| `workspaceRoot` | `string` | `process.cwd()` | 有界扫描的工作区根目录。 |
| `maxFiles` | `number` | `2000` | 扫描文件数上限（超限标记 `scan_truncated`）。 |
| `maxDepth` | `number` | `6` | 目录遍历最大深度。 |
| `maxFileBytes` | `number` | `8388608` | 单文件哈希字节上限（8 MiB；超限标记 `unhashed_data`）。 |

完整配置与缺口/错误码表见 [docs/configuration.md](configuration.md)，家族生态见 [docs/family.md](family.md)。
