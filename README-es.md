# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)](package.json)

<!-- automd:compat -->
Verified on DeepSeek Harness `dsh-v0.4.0-rc.1` · Node `>=24.9.0 <25 || >=26.13.1` · Peer `dsh-research-core ^0.1.0` · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **4,206** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-repro-audit); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

![dsh-repro-audit real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## Descripción general

`dsh-repro-audit` realiza un escaneo acotado y de solo lectura de un proyecto de investigación para capturar evidencias de reproducibilidad: commit de Git y estado modificado, archivos de bloqueo de dependencias, pines de entorno, hashes de datos de entrada, hashes de figuras, cuadernos, semillas aleatorias explícitas y comandos ejecutables. Calcula un nivel de reproducibilidad (`reproducible`, `partial`, `not_reproducible`), detecta la deriva de artefactos posterior al manifiesto y genera informes en Markdown y SARIF 2.1.0.

## Inicio rápido

Instala el complemento junto con el peer compartido del núcleo de investigación:

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
dsh --profile <name> --dump-config | grep dsh-repro-audit
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String dsh-repro-audit
```

Pide al agente que genere un manifiesto con `repro_manifest`, compruebe cambios posteriores con `repro_check` y renderice un resumen listo para revisión con `repro_card`.

## Capacidades principales

- **Manifiesto acotado de reproducibilidad (`repro_manifest`)**: Registra el estado de Git, archivos de bloqueo, pines de ejecución (`.nvmrc`, `.python-version`, `pyproject.toml`, `Dockerfile`), hashes SHA-256 de datos y figuras, cuadernos, literales de semillas aleatorias y comandos de entrada en un `ResearchRecord` REP con códigos de brecha y un nivel de reproducibilidad derivado.
- **Detección de deriva posterior al manifiesto (`repro_check`)**: Vuelve a escanear el proyecto frente a un manifiesto registrado y señala artefactos modificados, faltantes o recién añadidos.
- **Tarjetas de informe para revisores (`repro_card`)**: Renderiza resúmenes en Markdown y SARIF 2.1.0 que listan cada código de brecha, gravedad y sugerencia práctica de remediación.

## Cómo funciona

![dsh-repro-audit workflow diagram](docs/assets/dsh-repro-audit-flow-v5-light.svg)

Un escaneo de solo lectura recopila artefactos y brechas del proyecto en un manifiesto (`repro_manifest`), un escaneo posterior compara los archivos actuales con ese manifiesto para detectar deriva (`repro_check`) y `repro_card` renderiza ambos en Markdown y SARIF 2.1.0 dejando el veredicto científico final en manos del revisor.

## Comandos, herramientas e interfaz

- `repro_manifest` — Escanea `{ path? }` y devuelve `{ ok, manifest, recordPath }`.
- `repro_check` — Compara `{ manifest | manifestPath, path? }` y devuelve `{ ok, drift }`.
- `repro_card` — Renderiza `{ manifest, drift? }` en `{ ok, markdown, sarif }`.

## Configuración

Opciones clave: `enabled` (`true`), `root` (`".repro-audit"`), `workspaceRoot` (`process.cwd()`), `maxFiles` (`2000`), `maxDepth` (`6`) y `maxFileBytes` (`8388608`). Las tablas completas de opciones, códigos de brecha y códigos de error están en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin ejecución del proyecto**: Nunca se ejecuta código del proyecto; los únicos subprocesos son `git rev-parse` y `git status` de solo lectura con un tiempo de espera de 5 s, `-c core.fsmonitor=false`, `GIT_OPTIONAL_LOCKS=0`, variables de entorno `GIT_*` eliminadas y sin shell.
- **Escaneo acotado y aislado**: Los enlaces simbólicos se informan y omiten, nunca se siguen; `.repro-audit` (o cualquier `root` de almacén configurado dentro del proyecto) se excluye de los escaneos; se aplican límites de número de archivos y bytes de hash y se informan mediante `scan_truncated` y `unhashed_data`.
- **Límite de evidencia**: Un manifiesto demuestra qué bytes existían en el momento del escaneo; no demuestra que el análisis sea científicamente válido.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (verificado en `dsh-v0.4.0-rc.1`).
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (solo ESM).
- **Peers**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery`.

## Extensiones y uso avanzado

- Combínalo con `dsh-notebook-capture` para inspección de `.ipynb` a nivel de celda y con `dsh-research-report` para sellar paquetes REP a nivel de proyecto.
- Ejecuta el benchmark sintético congelado mediante `pnpm run bench:repro` contra `dsh-research-bench` (`data/repro`).

## Preguntas frecuentes

- **¿Qué hace que un proyecto sea `not_reproducible` frente a `partial`?** Cualquier brecha de nivel `error` (`no_git_commit`, `no_lockfile`, `no_run_command`) o deriva produce `not_reproducible`; las brechas solo de advertencia (como `no_environment` o `no_seed`) producen `partial`.
- **¿Modifica `repro_manifest` el índice de Git?** No. Invoca `git` con `GIT_OPTIONAL_LOCKS=0` y `-c core.fsmonitor=false` para que el árbol de trabajo y el índice permanezcan intactos.

## Ecosistema e interoperabilidad

Parte de la familia de complementos PerryLink para DeepSeek Harness. Explora el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm run check
```

Licenciado bajo [Apache-2.0](LICENSE). Política de seguridad en [SECURITY.md](SECURITY.md).

<!-- automd:footer -->
© PerryLink contributors · Apache-2.0
<!-- /automd:footer -->
