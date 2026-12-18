<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-repro-audit/main/docs/assets/dsh-repro-audit-tool-card-2026-12-13.png" width="100%" alt="Tarjeta real del resultado de dsh-repro-audit: la llamada repro_card expandida en la interfaz web de DeepSeek Harness, con sus argumentos de entrada y la salida real de la herramienta">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): representación de la interfaz web del resultado de <code>repro_card</code> — la entrada es este mismo repositorio (escaneo de solo lectura y acotado, registro en /tmp), y la salida es la tarjeta de informe real de la herramienta: nivel partial, 19 artefactos, la brecha no_environment, el commit de git y la tabla de hashes, más el informe de deriva limpio de repro_check del mismo turno. La sesión es un fixture construido a partir de la salida real de la herramienta y cargado por el host, no un mockup.</sub>

# dsh-repro-audit

Versión actual `0.1.16`.

**¿Podría otra persona reproducir este análisis — y ha cambiado algo desde que lo registraste?**

*Un escaneo acotado y de solo lectura que registra el commit, los lockfiles, el entorno, los hashes de los datos, las figuras, las semillas y los comandos de ejecución; una comprobación de drift contra ese registro; y un informe que puedes entregar a un revisor.*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## Qué hace

- **`repro_manifest`** escanea un proyecto del espacio de trabajo y registra: commit de git + estado sucio, lockfiles de dependencias, fijaciones de entorno (`.nvmrc`, `.python-version`, `pyproject.toml`, Dockerfile…), hashes de los datos de entrada, hashes de figuras, notebooks, semillas aleatorias explícitas (`random_state`, `np.random.seed`, `set.seed`, `torch.manual_seed`…) y comandos ejecutables (scripts de package.json, objetivos de Makefile, scripts de entrada `run`/`reproduce`/`analysis`).
- **`repro_check`** vuelve a escanear y compara: un artefacto que **cambió** o **desapareció** es un hallazgo — así se detecta un archivo de datos editado después del manifiesto.
- **`repro_card`** renderiza la evidencia como Markdown + SARIF 2.1.0, con cada hueco, su gravedad y una sugerencia concreta.

Niveles: `reproducible` (sin hueco de error/aviso), `partial` (solo avisos), `not_reproducible` (cualquier hueco de error o drift), `unknown` (reservado).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-repro-audit/main/docs/assets/dsh-repro-audit-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-repro-audit/main/docs/assets/dsh-repro-audit-flow-v5-light.svg" width="100%" alt="dsh-repro-audit estructura: un escaneo acotado y de solo lectura recoge el commit de git y el estado sucio, lockfiles, fijaciones de entorno, hashes de datos y figuras, semillas y comandos; el manifiesto registra artefactos y huecos y deriva un nivel; un nuevo escaneo compara con el manifiesto los artefactos cambiados, desaparecidos o añadidos y renderiza un informe Markdown + SARIF; el veredicto queda en el revisor">
</picture>

*Estructura: escanear → registrar → comprobar; `gaps[]` y `level` son las dos salidas, y un artefacto cambiado o desaparecido es un hallazgo de drift, no un fallo del análisis. Las etiquetas de token dentro del diagrama son los nombres reales de las herramientas, los códigos de hueco y los campos, así que la misma imagen sirve para los cinco idiomas.*

## Qué no hace

- **Sin ejecución.** El código del proyecto nunca se ejecuta; los únicos subprocesos son `git rev-parse` y `git status`, con timeout y sin shell.
- **Sin subida ni build.** No descarga datos, no instala dependencias ni reproduce figuras.
- **Sin afirmación de verdad.** Un manifiesto prueba que estos bytes existían; no prueba que el análisis sea correcto o completo.
- **Sin UI.** Solo JSON + Markdown + SARIF.

## Códigos de hueco

| Código | Gravedad | Significado |
|---|---|---|
| `no_git_commit` | error | no es un repositorio git, o no hay commit |
| `no_lockfile` | error | no se registró ningún lockfile de dependencias |
| `no_run_command` | error | no se encontró ningún punto de entrada |
| `dirty_worktree` | warning | cambios sin confirmar; el commit no describe los archivos |
| `no_seed` | warning | hay scripts pero no se encontró ninguna semilla literal |
| `no_data` | warning | no hay archivo de datos de entrada en el proyecto |
| `no_environment` | warning | no hay fijación de runtime/entorno |
| `unhashed_data` | warning | un archivo de datos superó el límite de hash |
| `no_figures` | info | sin salida de figuras/tablas |
| `scan_truncated` | warning | se alcanzó el límite de archivos |

Los huecos de error hacen que el nivel sea `not_reproducible`; los avisos lo hacen `partial`.

## Herramientas

### `repro_manifest`

`{ path? }` → `{ ok, manifest, recordPath }`. El registro es un `ResearchRecord` de REP válido cuyos `artifacts` son la evidencia de código/entorno/datos/semillas/comandos/figuras/notebooks.

### `repro_check`

`{ manifest | manifestPath, path? }` → `{ ok, drift }`. `manifestPath` es relativo al espacio de trabajo; `path` es el proyecto a reescanear (por defecto, la raíz del espacio de trabajo).

### `repro_card`

`{ manifest, drift? }` → `{ ok, markdown, sarif }`.

### Códigos de error

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_DIRECTORY` · `INVALID_MANIFEST` · `STORE_ERROR`

## Compatibilidad e instalación

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.4`** (verificado 2026-12-18); peer `>=0.1.2-rc.1 <0.2.0 \|\| >=0.1.5-alpha.1 <0.2.0 \|\| >=0.1.6-0 <0.2.0 \|\| >=0.1.7-0 <0.2.0 \|\| >=0.2.0-0 <0.4.0-0 \|\| >=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0 \|\| >=0.3.0-0 <0.4.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (probado en `24.22.1`), solo ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| Dependencias en tiempo de ejecución | **cero** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-repro-audit
dsh --profile <name> --dump-config | grep dsh-repro-audit
```

## Configuración

| Clave | Por defecto | Significado |
|---|---|---|
| `enabled` | `true` | `false` no monta nada |
| `root` | `.repro-audit` | raíz del manifiesto y del registro |
| `workspaceRoot` | `process.cwd()` | las rutas del proyecto deben resolverse dentro de ella |
| `maxFiles` | `2000` | archivos visitados por escaneo (el exceso se informa) |
| `maxDepth` | `6` | profundidad de directorios |
| `maxFileBytes` | `8388608` | límite de hash por archivo (los datos mayores se registran sin hash + hueco) |

Directorios ignorados: `.git`, `node_modules`, `.venv`, `dist`, `build`, `target`, `__pycache__`, `coverage`, `.next`, las cachés, `.repro-audit`, más la raíz del almacén configurada cuando está dentro del proyecto.

## Límites de seguridad

- El proyecto es de solo lectura; los registros van bajo `root`. Un almacén que vive dentro del árbol escaneado (el `.repro-audit/` por defecto) queda excluido del escaneo, así que el manifiesto no puede incluir sus propios registros.
- Los enlaces simbólicos dentro del proyecto se informan y se omiten, nunca se siguen.
- Los límites de hash evitan picos de memoria; el límite de archivos se informa, no se ignora.
- `git` se ejecuta con argumentos fijos de solo lectura, timeout de 5 s y `windowsHide`; sin shell. Los hooks fsmonitor locales del repositorio se desactivan (`-c core.fsmonitor=false`) y `GIT_OPTIONAL_LOCKS=0` evita que `git status` refresque o escriba el índice; las variables `GIT_*` heredadas se eliminan para que `git -C <root>` no pueda redirigirse a otro repositorio.

## Evaluación

El hero del README es ahora una **captura real de la tarjeta de resultado de la herramienta**, `docs/assets/dsh-repro-audit-tool-card-2026-12-13.png`: la salida real de la herramienta se convirtió con `make-session.mjs` en una sesión fixture v4 validada por el host, la renderizó la interfaz web de DSH dsh-v0.3.0-rc.1 en un `DSH_HOME` aislado y se capturó con Playwright (2026-12-13; este repositorio no incluye `samples/quickstart`, así que cada captura registra el origen de su entrada en `input_constructed`/`input_note` dentro de `capture.json` y en el `spec-<repo>.json` del lote; tubería de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Los banners hero antiguos generados, el diagrama de flujo y las imágenes de demostración permanecen en `docs/assets/` para enlaces externos y siguen siendo mockups ilustrativos.

![dsh-repro-audit benchmark: una mockup ilustrativo (salida real renderizada) sobre el conjunto congelado de 10 casos sintéticos de reproducibilidad — 10/10 casos pasan, precisión de nivel 10/10, precisión y exhaustividad de huecos 1.000, detección de drift y hallazgo de drift exacto 3/3](https://raw.githubusercontent.com/PerryLink/dsh-repro-audit/main/docs/assets/dsh-repro-audit-demo.gif)

*Animado: la stdout real del adaptador del benchmark — un `mkdtemp` nuevo por receta, fixtures git aislados, drift aplicado después del manifiesto, sin red (reejecutado el 2026-11-21).*

**27 pruebas**: escaneo (lockfiles/datos/figuras/semillas/comandos/runtimes, `node_modules` omitido, enlaces simbólicos omitidos pero informados, la configuración del proyecto no se cuenta como datos, scripts `.r` en minúscula, límite de archivos, almacén propio excluido (incluso a través de rutas de espacio de trabajo enlazadas o cortas), hook fsmonitor no ejecutado, `GIT_*` heredadas ignoradas), niveles del manifiesto (limpio → reproducible, sin semilla → partial, sin git → not_reproducible, sucio → partial, conjunto de huecos de un proyecto vacío), drift (datos cambiados + figura desaparecida, reverificación limpia), runtime (registro REP válido, manifiesto en línea, manifiesto guardado con ruta de proyecto, manifiestos guardados malformados rechazados con `INVALID_MANIFEST`, escape a través de un manifiesto enlazado rechazado, escape de ruta), herramientas (esquemas, extremo a extremo manifiesto→check→card, rama de fallo, entrada de card malformada), contrato del paquete.

### Benchmark sintético de reproducibilidad

Un **benchmark sintético determinista de 10 casos** (conjunto de datos `repro` v0.1.0) vive en el repositorio hermano `dsh-research-bench`, bajo `data/repro`; no se incluye en este paquete. Cada caso es una **receta** — un mapa ruta relativa→contenido de archivos, un modo git (`none`, `commit`, `dirty`, `commit-then-modify`) y una operación de drift (`none`, `modify:<path>`, `delete:<path>`). El adaptador materializa la receta en un `mkdtemp` nuevo, registra un manifiesto con `ReproAuditRuntime.manifest`, aplica el drift al árbol y después llama a `ReproAuditRuntime.check`. Los niveles y conjuntos de códigos esperados están escritos a mano a partir de la receta y de las reglas documentadas; el adaptador nunca deriva un valor esperado de la salida del plugin.

Cobertura: 1 proyecto completo limpio; 2 huecos de evidencia (falta semilla, falta lockfile); 2 huecos de runtime (sin comando de ejecución, sin fijación de entorno); 2 huecos de git (sin repositorio, árbol sucio); 3 casos de drift (datos registrados modificados, datos registrados eliminados, lockfile registrado modificado). El fixture sin semilla también lleva una edición rastreada después del commit, así que ejercita dos avisos a la vez. Los cuatro modos de git y los tres modos de drift están representados.

Medido con los comandos de abajo (Node 24.22.1, git 2.43.0):

| Métrica | Resultado |
|---|---:|
| Precisión de nivel (manifiesto, momento del registro) | 10/10 (100%) |
| Precisión / exhaustividad de huecos (micro, conjuntos exactos) | 1.000 / 1.000 |
| Coincidencia exacta del conjunto de huecos | 10/10 |
| Detección de drift (hallazgos no vacíos) | 3/3 |
| Hallazgo de drift exacto (estado + ruta) | 3/3 |
| Sin falsos positivos en casos limpios | 7/7 |
| Casos superados | 10/10 |

```sh
pnpm run build
pnpm run bench:repro        # lee ../dsh-research-bench/data/repro (BENCH_DIR / --data lo sobrescriben)
```

Escribe `bench/results-repro.json` y `bench/results-repro.md` (sin marcas de tiempo; volver a ejecutarlo sobre el mismo conjunto es idéntico byte a byte). Git es un requisito duro: el adaptador termina con código 2 si `git` no está en `PATH`. Los repositorios de fixture usan la identidad fija `fixture@example.invalid`, una configuración git global vacía y un almacén temporal fuera del proyecto, así que la configuración git del host y el almacén registrado no pueden cambiar las etiquetas.

Matriz de escenarios de las pruebas unitarias (los mismos escenarios también están cubiertos por las pruebas unitarias):

| Escenario | Esperado | Cubierto |
|---|---|---|
| proyecto completo, árbol limpio | `reproducible`, 0 huecos | test + benchmark |
| sin semilla | `partial`, `no_seed` | test + benchmark |
| sin git | `not_reproducible`, `no_git_commit` | test + benchmark |
| cambio sin confirmar | `partial`, `dirty_worktree` | test + benchmark |
| datos editados tras el manifiesto | drift `changed`, `not_reproducible` | test + benchmark |
| figura eliminada | drift `missing` | test |
| datos eliminados tras el manifiesto | drift `missing`, `not_reproducible` | benchmark |
| lockfile editado tras el manifiesto | drift `changed`, `not_reproducible` | benchmark |
| manifiesto recién registrado | drift vacío | test + benchmark |

## Limitaciones conocidas (v0.1)

- Solo a nivel de metadatos: no verifica que el comando registrado reproduzca realmente las figuras.
- Las semillas se encuentran por patrones literales; las semillas inyectadas vía archivos de configuración o variables de entorno se pierden.
- Las figuras se hashean pero no se ligan al script que las produjo (aún no hay grafo de procedencia).
- Los archivos de datos grandes se registran sin hash (con un hueco) en lugar de procesarse en streaming.
- Sin conocimiento de `.gitignore`: los archivos ignorados pero presentes se hashean igualmente si son de datos/figuras/extensiones correspondientes.
- El benchmark de reproducibilidad es sintético y pequeño (10 recetas): mide las reglas de huecos y drift a nivel de escáner, no la reproducibilidad del mundo real. Una puntuación de 1.0 es una línea base de regresión, no una estimación insesgada de la precisión en repositorios reales.
- El benchmark necesita `git`; en una máquina sin él, `bench:repro` termina con código 2 y no escribe resultados.

## Licencia

Apache-2.0. Sin código de terceros en tiempo de ejecución.

## Familia y agradecimientos

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
