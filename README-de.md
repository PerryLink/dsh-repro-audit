# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Reproduzierbarkeits-Audit-Plugin für DeepSeek Harness (`repro_manifest`, `repro_check`, `repro_card`): erfasst per begrenztem Read-only-Scan Git-Zustand, Lockfiles, Umgebungspins, Daten-/Abbildungs-Hashes, Notebooks, Seeds und Startbefehle, bewertet das Reproduzierbarkeitsniveau, erkennt Drift und erzeugt Markdown- sowie SARIF-2.1.0-Berichte.

![dsh-repro-audit Tool-Karte](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## Überblick

`dsh-repro-audit` führt einen begrenzten Read-only-Scan eines Forschungsprojekts durch, um Reproduzierbarkeitsnachweise zu erfassen: Git-Commit und Dirty-Status, Lockfiles, Umgebungspins, Daten- und Abbildungs-Hashes, Notebooks, explizite Zufalls-Seeds sowie ausführbare Befehle. Das Plugin ermittelt ein Niveau (`reproducible`, `partial`, `not_reproducible`), erkennt Artefakt-Drift und erstellt Markdown- sowie SARIF-2.1.0-Karten.

## Schnellstart

Gemeinsam mit `dsh-research-core` installieren:

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
```

Minimaler Ablauf:

1. `repro_manifest` im Projekt ausführen, um ein REP-`ResearchRecord`-Manifest und die Bewertung zu erzeugen.
2. Später `repro_check` gegen das Manifest laufen lassen, um geänderte, fehlende oder neue Artefakte zu finden.
3. Mit `repro_card` eine Markdown-Berichtskarte und SARIF-2.1.0-Befunde rendern.

## Kernfunktionen

- **Begrenztes Reproduzierbarkeits-Manifest (`repro_manifest`)**: Erfasst Git-Status, Lockfiles, Runtime-Pins (`.nvmrc`, `.python-version`, `pyproject.toml`, `Dockerfile`), SHA-256-Hashes von Daten/Abbildungen, Notebooks, Seed-Literale und Befehle samt Gap-Codes.
- **Drift-Erkennung (`repro_check`)**: Vergleicht aktuelle Dateien mit einem gespeicherten Manifest und meldet Änderungen, Löschungen oder Ergänzungen.
- **Review-Berichtskarten (`repro_card`)**: Gibt Markdown- und SARIF-2.1.0-Zusammenfassungen mit Schweregraden und Behebungshinweisen aus.

## Funktionsweise

![dsh-repro-audit Ablauf](docs/assets/dsh-repro-audit-flow-v5-light.svg)

Ein Read-only-Scan sammelt Artefakte und Lücken in einem Manifest (`repro_manifest`), ein Folgescan prüft auf Drift (`repro_check`), und `repro_card` rendert beides in Markdown sowie SARIF 2.1.0.

## Befehle, Tools & UI

| Tool | Zweck | Zentrale Ausgaben |
| --- | --- | --- |
| `repro_manifest` | Scannt `{ path? }` und speichert Nachweise | `{ ok, manifest, recordPath }` |
| `repro_check` | Vergleicht `{ manifest \| manifestPath, path? }` mit dem Bestand | `{ ok, drift }` |
| `repro_card` | Rendert `{ manifest, drift? }` als Review-Bericht | `{ ok, markdown, sarif }` |

## Konfiguration

Wichtige Optionen (vollständige Tabellen zu Optionen, Gap-Codes und Fehlercodes in [docs/configuration.md](docs/configuration.md)):

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Aktiviert oder deaktiviert `dsh-repro-audit`. |
| `root` | `string` | `".repro-audit"` | Relatives Verzeichnis für REP-Manifeste. |
| `workspaceRoot` | `string` | `process.cwd()` | Workspace-Grenze für den begrenzten Scan. |
| `maxFiles` | `number` | `2000` | Maximale Dateianzahl vor `scan_truncated`. |
| `maxDepth` | `number` | `6` | Maximale Verzeichnistiefe. |
| `maxFileBytes` | `number` | `8388608` | Maximale gehashte Dateigröße (8 MiB; darüber `unhashed_data`). |

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Keine Ausführung von Projektcode**: Einzige Subprozesse sind Read-only-Aufrufe von `git rev-parse` und `git status` (5 s Timeout, `-c core.fsmonitor=false`, `GIT_OPTIONAL_LOCKS=0`, bereinigte `GIT_*`-Variablen, keine Shell).
- **Begrenzter & isolierter Scan**: Symlinks werden gemeldet und übersprungen; `.repro-audit` (bzw. `root`) wird ausgeschlossen; Datei- und Byte-Limits melden `scan_truncated` und `unhashed_data`.
- **Nachweisgrenze**: Ein Manifest belegt die zum Scan-Zeitpunkt vorhandenen Bytes, nicht die wissenschaftliche Gültigkeit der Analyse.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (verifiziert auf `dsh-v0.4.0-rc.1`, angepasst an `0.4.1-alpha.1` PTC-Standardmodus).
- **Node.js**: `^24.22.3 || >=26.13.1` (nur ESM).
- **Peers**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery`.

## Erweiterungen & fortgeschrittene Nutzung

- Kombinierbar mit `dsh-notebook-capture` für zellbasierte `.ipynb`-Prüfungen und `dsh-research-report` zum Siegeln kompletter REP-Pakete.
- Synthetischer Benchmark via `pnpm run bench:repro` gegen `dsh-research-bench` (`data/repro`).

## FAQ

**Wann gilt ein Projekt als `not_reproducible` statt `partial`?**  
Jede `error`-Lücke (`no_git_commit`, `no_lockfile`, `no_run_command`) oder Drift ergibt `not_reproducible`; reine Warnungen (`no_environment`, `no_seed`) ergeben `partial`.

**Verändert `repro_manifest` den Git-Index?**  
Nein. `git` wird mit `GIT_OPTIONAL_LOCKS=0` und `-c core.fsmonitor=false` aufgerufen, sodass Arbeitsbaum und Index unverändert bleiben.

## Ökosystem & Interoperabilität

Teil der PerryLink-DeepSeek-Harness-Plugin-Familie. Der vollständige Katalog steht in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

- Prüfung: `pnpm run check`
- Benchmark-Suite: `pnpm run bench:repro`
- Lizenz & Sicherheit: [LICENSE](LICENSE) (Apache-2.0), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md)
