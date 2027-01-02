# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DeepSeek Harness 的可複現性證據稽核外掛（`repro_manifest`、`repro_check`、`repro_card`）：以有界唯讀掃描記錄 Git 狀態、鎖定檔、環境版本、資料與圖表雜湊、Notebook、隨機種子與執行指令，評定可複現等級、偵測產物漂移，並輸出 Markdown 與 SARIF 2.1.0 報告卡。

![dsh-repro-audit 工具卡片](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## 概覽

`dsh-repro-audit` 對研究專案進行有界唯讀掃描以採集可複現性證據，包含 Git 提交與髒狀態、依賴鎖定檔、環境固定宣告、輸入資料與圖表 SHA-256 雜湊、Notebook、顯式隨機種子及可執行指令；依此評定可複現等級（`reproducible`、`partial`、`not_reproducible`），偵測清單建立後的產物漂移，並產出 Markdown 與 SARIF 2.1.0 報告卡。

## 快速開始

連同 `dsh-research-core` 一併安裝：

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
```

最小工作流程：

1. 對目前專案執行 `repro_manifest`，寫入 REP `ResearchRecord` 清單並計算可複現等級。
2. 後續執行 `repro_check` 比對該清單，識別變動、缺失或新增的產物。
3. 執行 `repro_card` 產出審閱就緒的 Markdown 報告卡與 SARIF 2.1.0 結果。

## 核心能力

- **有界可複現清單（`repro_manifest`）**：記錄 Git 狀態、鎖定檔、執行環境宣告（`.nvmrc`、`.python-version`、`pyproject.toml`、`Dockerfile`）、資料與圖表 SHA-256 雜湊、Notebook、隨機種子字面量與執行指令，寫入含缺口代碼的 REP `ResearchRecord`。
- **清單後漂移偵測（`repro_check`）**：重新掃描專案並對照已記錄清單，標示修改、缺失或新增檔案。
- **審閱報告卡（`repro_card`）**：產出 Markdown 與 SARIF 2.1.0 摘要，列出每項缺口代碼、嚴重度與修復提示。

## 工作原理

![dsh-repro-audit 流程圖](docs/assets/dsh-repro-audit-flow-v5-light.svg)

唯讀掃描收集專案產物與缺口形成清單（`repro_manifest`），後續掃描比對現行檔案偵測漂移（`repro_check`），最後由 `repro_card` 輸出 Markdown 與 SARIF 2.1.0，並將科學判斷留給審閱者。

## 指令、工具與介面

| 工具 | 用途 | 主要輸出 |
| --- | --- | --- |
| `repro_manifest` | 掃描 `{ path? }` 並採集可複現證據 | `{ ok, manifest, recordPath }` |
| `repro_check` | 比對 `{ manifest \| manifestPath, path? }` 與現行檔案 | `{ ok, drift }` |
| `repro_card` | 將 `{ manifest, drift? }` 渲染為審閱報告 | `{ ok, markdown, sarif }` |

## 設定說明

主要設定項（完整設定、缺口碼與錯誤碼表見 [docs/configuration.md](docs/configuration.md)）：

| 鍵名 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 啟用或停用 `dsh-repro-audit`。 |
| `root` | `string` | `".repro-audit"` | REP 清單紀錄的相對儲存目錄。 |
| `workspaceRoot` | `string` | `process.cwd()` | 有界掃描允許的工作區邊界。 |
| `maxFiles` | `number` | `2000` | 掃描檔案數上限（超出標記 `scan_truncated`）。 |
| `maxDepth` | `number` | `6` | 最大目錄遍歷深度。 |
| `maxFileBytes` | `number` | `8388608` | 單檔雜湊上限（8 MiB；超出標記 `unhashed_data`）。 |

## 安全邊界、權限與已知限制

- **不執行專案程式碼**：絕不執行研究程式碼；僅有的子行程為唯讀 `git rev-parse` 與 `git status`（5 秒逾時、`-c core.fsmonitor=false`、`GIT_OPTIONAL_LOCKS=0`、清空 `GIT_*` 環境變數且不經 shell）。
- **有界且隔離的掃描**：符號連結僅回報並跳過、絕不追蹤；自動排除 `.repro-audit`（或自訂 `root`）；檔案數與雜湊位元組上限受強制執行並回報 `scan_truncated` 與 `unhashed_data`。
- **證據邊界**：清單僅證明掃描當下的位元組狀態，不代表分析結論具科學正確性。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已於 `dsh-v0.4.0-rc.1` 驗證，適配 `0.4.1-alpha.1` PTC 預設模式）。
- **Node.js**：`^24.22.3 || >=26.13.1`（僅支援 ESM）。
- **Peer 依賴**：`dsh-research-core ^0.1.0`、`@deepseek-ai/cordis`、`@deepseek-ai/dsh-tools`、`@deepseek-ai/schemastery`。

## 擴充與進階用法

- 搭配 `dsh-notebook-capture` 進行 `.ipynb` 儲存格級檢查，並搭配 `dsh-research-report` 封裝專案級 REP 套件。
- 執行 `pnpm run bench:repro` 對照 `dsh-research-bench`（`data/repro`）跑合成基準測試。

## 常見問題

**`not_reproducible` 與 `partial` 如何判定？**  
凡出現任何 `error` 等級缺口（`no_git_commit`、`no_lockfile`、`no_run_command`）或漂移即判為 `not_reproducible`；僅含警告缺口（如 `no_environment`、`no_seed`）則為 `partial`。

**`repro_manifest` 會修改 Git 索引嗎？**  
不會。呼叫 `git` 時強制帶入 `GIT_OPTIONAL_LOCKS=0` 與 `-c core.fsmonitor=false`，不觸動工作樹與索引。

## 生態系統與互通性

屬於 PerryLink DeepSeek Harness 外掛家族，完整目錄請參閱 [docs/family.md](docs/family.md)。

## 開發與授權

- 驗證指令：`pnpm run check`
- 基準測試：`pnpm run bench:repro`
- 授權與安全政策：[LICENSE](LICENSE)（Apache-2.0）、[SECURITY.md](SECURITY.md)、[CHANGELOG.md](CHANGELOG.md)
