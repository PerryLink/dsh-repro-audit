# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)](package.json)

<!-- automd:compat -->
Verified on DeepSeek Harness `dsh-v0.4.0-rc.1` · Node `>=24.9.0 <25 || >=26.13.1` · Peer `dsh-research-core ^0.1.0` · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **4,206** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-repro-audit); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

![dsh-repro-audit real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## Visão geral

`dsh-repro-audit` realiza uma varredura limitada e somente leitura de um projeto de pesquisa para capturar evidências de reprodutibilidade: commit Git e estado modificado, lockfiles de dependências, pinos de ambiente, hashes de dados de entrada, hashes de figuras, notebooks, sementes aleatórias explícitas e comandos executáveis. Ele classifica o nível de reprodutibilidade (`reproducible`, `partial`, `not_reproducible`), detecta deriva de artefatos pós-manifesto e gera cartões de relatório em Markdown e SARIF 2.1.0.

## Início rápido

Instale o plugin junto com o peer compartilhado do núcleo de pesquisa:

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
dsh --profile <name> --dump-config | grep dsh-repro-audit
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String dsh-repro-audit
```

Peça ao agente para gerar um manifesto com `repro_manifest`, verificar alterações posteriores com `repro_check` e renderizar um resumo pronto para revisão com `repro_card`.

## Recursos principais

- **Manifesto limitado de reprodutibilidade (`repro_manifest`)**: Registra estado do Git, lockfiles, pinos de runtime (`.nvmrc`, `.python-version`, `pyproject.toml`, `Dockerfile`), hashes SHA-256 de dados e figuras, notebooks, literais de semente aleatória e comandos de entrada em um `ResearchRecord` REP com códigos de lacuna e um nível de reprodutibilidade derivado.
- **Detecção de deriva pós-manifesto (`repro_check`)**: Reexamina o projeto em comparação a um manifesto registrado e sinaliza artefatos alterados, ausentes ou recém-adicionados.
- **Cartões de relatório para revisores (`repro_card`)**: Renderiza resumos em Markdown e SARIF 2.1.0 listando cada código de lacuna, severidade e dica prática de remediação.

## Como funciona

![dsh-repro-audit workflow diagram](docs/assets/dsh-repro-audit-flow-v5-light.svg)

Uma varredura somente leitura coleta artefatos e lacunas do projeto em um manifesto (`repro_manifest`), uma varredura subsequente compara os arquivos atuais com esse manifesto para detectar deriva (`repro_check`), e `repro_card` renderiza ambos em Markdown e SARIF 2.1.0 mantendo o veredito científico final com o revisor.

## Comandos, ferramentas e interface

- `repro_manifest` — Examina `{ path? }` e retorna `{ ok, manifest, recordPath }`.
- `repro_check` — Compara `{ manifest | manifestPath, path? }` e retorna `{ ok, drift }`.
- `repro_card` — Renderiza `{ manifest, drift? }` em `{ ok, markdown, sarif }`.

## Configuração

Opções principais: `enabled` (`true`), `root` (`".repro-audit"`), `workspaceRoot` (`process.cwd()`), `maxFiles` (`2000`), `maxDepth` (`6`) e `maxFileBytes` (`8388608`). Tabelas completas de opções, códigos de lacuna e códigos de erro estão em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Sem execução do projeto**: O código do projeto nunca é executado; os únicos subprocessos são `git rev-parse` e `git status` somente leitura com timeout de 5 s, `-c core.fsmonitor=false`, `GIT_OPTIONAL_LOCKS=0`, variáveis de ambiente `GIT_*` removidas e sem shell.
- **Varredura limitada e isolada**: Links simbólicos são relatados e ignorados, nunca seguidos; `.repro-audit` (ou qualquer `root` de armazenamento configurado dentro do projeto) é excluído das varreduras; limites de quantidade de arquivos e bytes de hash são aplicados e relatados via `scan_truncated` e `unhashed_data`.
- **Limite de evidência**: Um manifesto comprova quais bytes existiam no momento da varredura; não comprova que a análise seja cientificamente válida.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (verificado em `dsh-v0.4.0-rc.1`).
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (somente ESM).
- **Peers**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery`.

## Extensões e uso avançado

- Combine com `dsh-notebook-capture` para inspeção de `.ipynb` por célula e `dsh-research-report` para selar pacotes REP em nível de projeto.
- Execute o benchmark sintético congelado via `pnpm run bench:repro` contra `dsh-research-bench` (`data/repro`).

## Perguntas frequentes

- **O que torna um projeto `not_reproducible` vs. `partial`?** Qualquer lacuna `error` (`no_git_commit`, `no_lockfile`, `no_run_command`) ou deriva resulta em `not_reproducible`; lacunas apenas de aviso (como `no_environment` ou `no_seed`) resultam em `partial`.
- **O `repro_manifest` modifica o índice do Git?** Não. Ele invoca `git` com `GIT_OPTIONAL_LOCKS=0` e `-c core.fsmonitor=false` para que a árvore de trabalho e o índice permaneçam intactos.

## Ecossistema e interoperabilidade

Parte da família de plugins PerryLink para DeepSeek Harness. Navegue pelo catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE). Política de segurança em [SECURITY.md](SECURITY.md).

<!-- automd:footer -->
© PerryLink contributors · Apache-2.0
<!-- /automd:footer -->
