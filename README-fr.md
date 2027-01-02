# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin d'audit de preuves de reproductibilité pour DeepSeek Harness (`repro_manifest`, `repro_check`, `repro_card`) : effectue un scan borné en lecture seule de l'état Git, des lockfiles, des versions d'environnement, des hachages de données/figures, des notebooks, des graines et des commandes, évalue le niveau de reproductibilité, détecte la dérive et génère des rapports Markdown et SARIF 2.1.0.

![Carte outil dsh-repro-audit](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## Vue d'ensemble

`dsh-repro-audit` analyse en lecture seule et de façon bornée un projet de recherche pour consigner les preuves de reproductibilité : commit Git et état dirty, lockfiles, pins d'environnement, hachages SHA-256 des données et figures, notebooks, graines aléatoires explicites et commandes exécutables. Il calcule un niveau (`reproducible`, `partial`, `not_reproducible`), détecte toute dérive ultérieure et produit des cartes Markdown et SARIF 2.1.0.

## Démarrage rapide

Installez le plugin avec `dsh-research-core` :

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
```

Flux minimal :

1. Exécutez `repro_manifest` sur le projet courant pour enregistrer un manifeste REP `ResearchRecord` et calculer le niveau de reproductibilité.
2. Exécutez `repro_check` ultérieurement pour repérer tout artefact modifié, manquant ou ajouté.
3. Exécutez `repro_card` pour générer une carte Markdown et un rapport SARIF 2.1.0 prêts pour la revue.

## Capacités principales

- **Manifeste borné (`repro_manifest`)** : consigne état Git, lockfiles, pins runtime (`.nvmrc`, `.python-version`, `pyproject.toml`, `Dockerfile`), hachages SHA-256 de données/figures, notebooks, graines et commandes dans un `ResearchRecord` REP.
- **Détection de dérive (`repro_check`)** : compare l'état courant du projet au manifeste enregistré et signale fichiers modifiés, absents ou ajoutés.
- **Cartes de revue (`repro_card`)** : produit des résumés Markdown et SARIF 2.1.0 avec codes d'écart, sévérité et conseils de correction.

## Fonctionnement

![Flux de travail dsh-repro-audit](docs/assets/dsh-repro-audit-flow-v5-light.svg)

Un scan en lecture seule rassemble artefacts et écarts dans un manifeste (`repro_manifest`), un scan ultérieur vérifie la dérive (`repro_check`), et `repro_card` rend l'ensemble en Markdown et SARIF 2.1.0 tout en laissant le verdict scientifique au relecteur.

## Commandes, outils et interface

| Outil | Rôle | Sorties principales |
| --- | --- | --- |
| `repro_manifest` | Scanne `{ path? }` et capture les preuves | `{ ok, manifest, recordPath }` |
| `repro_check` | Compare `{ manifest \| manifestPath, path? }` aux fichiers courants | `{ ok, drift }` |
| `repro_card` | Rend `{ manifest, drift? }` en rapports de revue | `{ ok, markdown, sarif }` |

## Configuration

Options principales (tables complètes des options, codes d'écart et d'erreur dans [docs/configuration.md](docs/configuration.md)) :

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Active ou désactive `dsh-repro-audit`. |
| `root` | `string` | `".repro-audit"` | Répertoire relatif de stockage des manifestes REP. |
| `workspaceRoot` | `string` | `process.cwd()` | Limite du workspace pour le scan borné. |
| `maxFiles` | `number` | `2000` | Nombre maximal de fichiers scannés (`scan_truncated` au-delà). |
| `maxDepth` | `number` | `6` | Profondeur maximale de parcours des répertoires. |
| `maxFileBytes` | `number` | `8388608` | Taille maximale hachée par fichier (8 Mio ; `unhashed_data` au-delà). |

## Limites de sécurité, permissions et limitations connues

- **Aucune exécution du code projet** : seuls `git rev-parse` et `git status` en lecture seule sont appelés (timeout 5 s, `-c core.fsmonitor=false`, `GIT_OPTIONAL_LOCKS=0`, variables `GIT_*` purgées, sans shell).
- **Scan borné et isolé** : les liens symboliques sont signalés et ignorés ; `.repro-audit` (ou `root`) est exclu ; les plafonds de fichiers et d'octets sont appliqués (`scan_truncated`, `unhashed_data`).
- **Limite de preuve** : un manifeste atteste les octets présents au moment du scan, pas la validité scientifique de l'analyse.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (vérifié sur `dsh-v0.4.0-rc.1`, adapté au mode PTC par défaut `0.4.1-alpha.1`).
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM uniquement).
- **Peers** : `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery`.

## Extensions et usage avancé

- Associez-le à `dsh-notebook-capture` pour l'inspection cellulaire `.ipynb` et à `dsh-research-report` pour sceller des paquets REP complets.
- Exécutez le benchmark synthétique via `pnpm run bench:repro` sur `dsh-research-bench` (`data/repro`).

## FAQ

**Quelle différence entre `not_reproducible` et `partial` ?**  
Tout écart `error` (`no_git_commit`, `no_lockfile`, `no_run_command`) ou toute dérive donne `not_reproducible` ; des avertissements seuls (`no_environment`, `no_seed`) donnent `partial`.

**`repro_manifest` modifie-t-il l'index Git ?**  
Non. Il appelle `git` avec `GIT_OPTIONAL_LOCKS=0` et `-c core.fsmonitor=false` afin de laisser l'arbre et l'index intacts.

## Écosystème et interopérabilité

Membre de la famille PerryLink DeepSeek Harness. Consultez le catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

- Vérification : `pnpm run check`
- Benchmarks : `pnpm run bench:repro`
- Licence et sécurité : [LICENSE](LICENSE) (Apache-2.0), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md)
