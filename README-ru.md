# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Плагин аудита воспроизводимости для DeepSeek Harness (`repro_manifest`, `repro_check`, `repro_card`): выполняет ограниченное read-only сканирование состояния Git, lock-файлов, версий окружения, хешей данных и графиков, ноутбуков, seed и команд запуска, оценивает уровень воспроизводимости, выявляет дрейф и формирует отчёты Markdown и SARIF 2.1.0.

![Карточка инструмента dsh-repro-audit](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## Обзор

`dsh-repro-audit` выполняет ограниченное сканирование исследовательского проекта только для чтения, фиксируя коммит и состояние Git, lock-файлы зависимостей, версии окружения, SHA-256 хеши данных и рисунков, ноутбуки, явные seed и команды запуска. Плагин присваивает уровень воспроизводимости (`reproducible`, `partial`, `not_reproducible`), обнаруживает дрейф после создания манифеста и формирует карточки Markdown и SARIF 2.1.0.

## Быстрый старт

Установите плагин вместе с `dsh-research-core`:

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
```

Минимальный сценарий:

1. Запустите `repro_manifest` для текущего проекта, чтобы сохранить манифест REP `ResearchRecord` и оценить уровень воспроизводимости.
2. Позже выполните `repro_check` для обнаружения изменённых, отсутствующих или новых артефактов.
3. Вызовите `repro_card`, чтобы получить Markdown-карточку и отчёт SARIF 2.1.0 для рецензентов.

## Ключевые возможности

- **Ограниченный манифест воспроизводимости (`repro_manifest`)**: фиксирует состояние Git, lock-файлы, окружение (`.nvmrc`, `.python-version`, `pyproject.toml`, `Dockerfile`), SHA-256 хеши данных и графиков, ноутбуки, seed и команды запуска с кодами пробелов.
- **Выявление дрейфа (`repro_check`)**: сопоставляет текущие файлы с сохранённым манифестом и помечает изменения, удаления и добавления.
- **Карточки для ревью (`repro_card`)**: формирует сводки Markdown и SARIF 2.1.0 с кодами пробелов, критичностью и подсказками по исправлению.

## Как это работает

![Схема работы dsh-repro-audit](docs/assets/dsh-repro-audit-flow-v5-light.svg)

Read-only сканирование собирает артефакты и пробелы в манифест (`repro_manifest`), повторное сканирование выявляет дрейф (`repro_check`), а `repro_card` рендерит оба результата в Markdown и SARIF 2.1.0.

## Команды, инструменты и интерфейс

| Инструмент | Назначение | Основные результаты |
| --- | --- | --- |
| `repro_manifest` | Сканирование `{ path? }` и сбор доказательств | `{ ok, manifest, recordPath }` |
| `repro_check` | Сравнение `{ manifest \| manifestPath, path? }` с текущими файлами | `{ ok, drift }` |
| `repro_card` | Рендер `{ manifest, drift? }` в отчёты | `{ ok, markdown, sarif }` |

## Конфигурация

Основные параметры (полные таблицы опций, кодов пробелов и ошибок в [docs/configuration.md](docs/configuration.md)):

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Включает или отключает `dsh-repro-audit`. |
| `root` | `string` | `".repro-audit"` | Относительный каталог хранения REP-манифестов. |
| `workspaceRoot` | `string` | `process.cwd()` | Граница рабочего пространства для сканирования. |
| `maxFiles` | `number` | `2000` | Лимит числа файлов до флага `scan_truncated`. |
| `maxDepth` | `number` | `6` | Максимальная глубина обхода каталогов. |
| `maxFileBytes` | `number` | `8388608` | Максимальный размер хешируемого файла (8 МиБ; выше — `unhashed_data`). |

## Границы безопасности, права и известные ограничения

- **Код проекта не выполняется**: единственные подпроцессы — read-only `git rev-parse` и `git status` (таймаут 5 с, `-c core.fsmonitor=false`, `GIT_OPTIONAL_LOCKS=0`, очищенные переменные `GIT_*`, без shell).
- **Ограниченное и изолированное сканирование**: символические ссылки фиксируются и пропускаются; `.repro-audit` (или `root`) исключается; лимиты числа файлов и байтов отражаются через `scan_truncated` и `unhashed_data`.
- **Граница доказательства**: манифест подтверждает набор байтов на момент сканирования, но не научную корректность исследования.

## Совместимость

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (проверено на `dsh-v0.4.0-rc.1`, адаптировано под режим PTC по умолчанию `0.4.1-alpha.1`).
- **Node.js**: `^24.22.3 || >=26.13.1` (только ESM).
- **Peer-зависимости**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery`.

## Расширения и продвинутое использование

- Сочетается с `dsh-notebook-capture` для анализа ячеек `.ipynb` и `dsh-research-report` для запечатывания проектных REP-пакетов.
- Синтетический бенчмарк запускается командой `pnpm run bench:repro` против `dsh-research-bench` (`data/repro`).

## Частые вопросы

**Чем отличается `not_reproducible` от `partial`?**  
Любой пробел уровня `error` (`no_git_commit`, `no_lockfile`, `no_run_command`) или дрейф даёт `not_reproducible`; только предупреждения (`no_environment`, `no_seed`) — `partial`.

**Меняет ли `repro_manifest` индекс Git?**  
Нет. Вызов `git` выполняется с `GIT_OPTIONAL_LOCKS=0` и `-c core.fsmonitor=false`, не затрагивая рабочее дерево и индекс.

## Экосистема и совместимость

Входит в семейство плагинов PerryLink DeepSeek Harness. Полный каталог см. в [docs/family.md](docs/family.md).

## Разработка и лицензия

- Проверка: `pnpm run check`
- Бенчмарки: `pnpm run bench:repro`
- Лицензия и безопасность: [LICENSE](LICENSE) (Apache-2.0), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md)
