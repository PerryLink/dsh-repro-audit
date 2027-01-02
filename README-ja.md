# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness 向けの再現性証跡監査プラグイン（`repro_manifest`・`repro_check`・`repro_card`）です。有界・読み取り専用スキャンで Git 状態、ロックファイル、環境ピン、データ・図表ハッシュ、Notebook、乱数シード、実行コマンドを記録し、再現性レベル評価・ドリフト検知・Markdown／SARIF 2.1.0 レポートを生成します。

![dsh-repro-audit ツールカード](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## 概要

`dsh-repro-audit` は研究プロジェクトを有界・読み取り専用でスキャンし、Git コミット・dirty 状態、依存ロックファイル、環境ピン、データおよび図表の SHA-256 ハッシュ、Notebook、明示的乱数シード、実行コマンドを収集します。再現性レベル（`reproducible`・`partial`・`not_reproducible`）を算出し、マニフェスト作成後のドリフトを検知して Markdown と SARIF 2.1.0 カードを出力します。

## クイックスタート

`dsh-research-core` とあわせてインストールします。

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
```

最小ワークフロー：

1. 現在のプロジェクトで `repro_manifest` を実行し、REP `ResearchRecord` と再現性レベルを記録します。
2. 後日 `repro_check` を実行し、変更・欠落・新規追加された成果物を検知します。
3. `repro_card` でレビュー向け Markdown カードと SARIF 2.1.0 を出力します。

## 主な機能

- **有界再現性マニフェスト（`repro_manifest`）**：Git 状態、ロックファイル、ランタイムピン（`.nvmrc`、`.python-version`、`pyproject.toml`、`Dockerfile`）、データ／図表 SHA-256 ハッシュ、Notebook、シード定数、実行コマンドをギャップコード付きで記録します。
- **マニフェスト後ドリフト検知（`repro_check`）**：記録済みマニフェストと現行ファイルを照合し、変更・欠落・追加を検出します。
- **レビュー用レポートカード（`repro_card`）**：すべてのギャップコード・深刻度・修正ヒントを Markdown と SARIF 2.1.0 にまとめます。

## 仕組み

![dsh-repro-audit ワークフロー](docs/assets/dsh-repro-audit-flow-v5-light.svg)

読み取り専用スキャンでプロジェクト成果物とギャップを収集し（`repro_manifest`）、後続スキャンでドリフトを照合（`repro_check`）、`repro_card` が Markdown と SARIF 2.1.0 を描画します。

## コマンド・ツール・UI

| ツール | 用途 | 主な出力 |
| --- | --- | --- |
| `repro_manifest` | `{ path? }` をスキャンして再現性証跡を収集 | `{ ok, manifest, recordPath }` |
| `repro_check` | `{ manifest \| manifestPath, path? }` と現行ファイルを比較 | `{ ok, drift }` |
| `repro_card` | `{ manifest, drift? }` をレビュー用レポートへ変換 | `{ ok, markdown, sarif }` |

## 設定

主な設定項目（完全な一覧・ギャップコード・エラーコードは [docs/configuration.md](docs/configuration.md) を参照）：

| キー | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-repro-audit` の有効／無効。 |
| `root` | `string` | `".repro-audit"` | REP マニフェストの相対保存先ディレクトリ。 |
| `workspaceRoot` | `string` | `process.cwd()` | 有界スキャンのワークスペース境界。 |
| `maxFiles` | `number` | `2000` | スキャン対象ファイル数上限（超過時は `scan_truncated`）。 |
| `maxDepth` | `number` | `6` | ディレクトリ走査の最大深度。 |
| `maxFileBytes` | `number` | `8388608` | ハッシュ対象の最大ファイルサイズ（8 MiB；超過時は `unhashed_data`）。 |

## セキュリティ境界・権限・既知の制限

- **プロジェクトコード非実行**：コードは一切実行しません。サブプロセスは読み取り専用 `git rev-parse`・`git status` のみ（タイムアウト 5 秒、`-c core.fsmonitor=false`、`GIT_OPTIONAL_LOCKS=0`、`GIT_*` 環境変数除去、シェル不使用）。
- **有界・隔離スキャン**：シンボリックリンクは報告してスキップし辿りません。`.repro-audit`（または設定 `root`）はスキャンから除外され、ファイル数・バイト上限超過は `scan_truncated`／`unhashed_data` として報告されます。
- **証跡の境界**：マニフェストはスキャン時点のバイト列を証明するものであり、科学的妥当性を保証するものではありません。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`dsh-v0.4.0-rc.1` で検証済み、`0.4.1-alpha.1` PTC 既定モード対応）。
- **Node.js**：`^24.22.3 || >=26.13.1`（ESM 専用）。
- **Peer 依存**：`dsh-research-core ^0.1.0`、`@deepseek-ai/cordis`、`@deepseek-ai/dsh-tools`、`@deepseek-ai/schemastery`。

## 拡張と高度な使い方

- セル単位の `.ipynb` 検査には `dsh-notebook-capture`、プロジェクト単位の REP 封緘には `dsh-research-report` と連携できます。
- `pnpm run bench:repro` で `dsh-research-bench`（`data/repro`）に対する合成ベンチマークを実行できます。

## よくある質問

**`not_reproducible` と `partial` の違いは何ですか？**  
`error` ギャップ（`no_git_commit`・`no_lockfile`・`no_run_command`）またはドリフトがある場合は `not_reproducible`、警告のみ（`no_environment`・`no_seed` 等）の場合は `partial` になります。

**`repro_manifest` は Git インデックスを変更しますか？**  
いいえ。`GIT_OPTIONAL_LOCKS=0` と `-c core.fsmonitor=false` を付与するため、作業ツリーとインデックスは一切変更されません。

## エコシステムと相互運用性

PerryLink DeepSeek Harness プラグインファミリーの一部です。全体一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

- 検証：`pnpm run check`
- ベンチマーク：`pnpm run bench:repro`
- ライセンス・セキュリティ：[LICENSE](LICENSE)（Apache-2.0）、[SECURITY.md](SECURITY.md)、[CHANGELOG.md](CHANGELOG.md)
