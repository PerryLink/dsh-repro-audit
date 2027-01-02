# dsh-repro-audit

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness용 재현성 증거 감사 플러그인(`repro_manifest`, `repro_check`, `repro_card`)입니다. 제한된 읽기 전용 스캔으로 Git 상태, 락파일, 환경 핀, 데이터·그림 해시, Notebook, 시드 및 실행 명령을 기록하고 재현성 등급 산정, 드리프트 탐지, Markdown/SARIF 2.1.0 보고서 카드를 제공합니다.

![dsh-repro-audit 도구 카드](docs/assets/dsh-repro-audit-tool-card-2026-12-13.png)

## 개요

`dsh-repro-audit`는 연구 프로젝트를 제한된 읽기 전용 방식으로 스캔하여 Git 커밋·dirty 상태, 의존성 락파일, 환경 고정 파일, 입력 데이터 및 그림 SHA-256 해시, Notebook, 명시적 난수 시드, 실행 명령을 수집합니다. 재현성 수준(`reproducible`, `partial`, `not_reproducible`)을 평가하고 매니페스트 이후의 산출물 드리프트를 탐지해 Markdown 및 SARIF 2.1.0 보고서 카드를 생성합니다.

## 빠른 시작

`dsh-research-core`와 함께 설치하세요.

```sh
dsh plugin --profile <name> add dsh-research-core dsh-repro-audit
```

최소 워크플로:

1. 현재 프로젝트에서 `repro_manifest`를 실행해 REP `ResearchRecord` 매니페스트와 재현성 등급을 기록합니다.
2. 추후 `repro_check`로 매니페스트 대비 변경·누락·신규 산출물을 점검합니다.
3. `repro_card`로 검토용 Markdown 보고서 카드와 SARIF 2.1.0 결과를 렌더링합니다.

## 핵심 기능

- **제한된 재현성 매니페스트(`repro_manifest`)**: Git 상태, 락파일, 런타임 핀(`.nvmrc`, `.python-version`, `pyproject.toml`, `Dockerfile`), 데이터·그림 SHA-256 해시, Notebook, 시드 리터럴, 실행 명령을 갭 코드와 함께 REP `ResearchRecord`에 기록합니다.
- **매니페스트 이후 드리프트 탐지(`repro_check`)**: 기록된 매니페스트와 현재 파일을 비교해 변경·누락·추가된 산출물을 표시합니다.
- **검토용 보고서 카드(`repro_card`)**: 모든 갭 코드, 심각도 및 조치 힌트를 Markdown과 SARIF 2.1.0으로 출력합니다.

## 작동 방식

![dsh-repro-audit 워크플로](docs/assets/dsh-repro-audit-flow-v5-light.svg)

읽기 전용 스캔으로 프로젝트 산출물과 갭을 매니페스트에 기록(`repro_manifest`)하고, 후속 스캔으로 드리프트를 탐지(`repro_check`)한 뒤 `repro_card`가 Markdown 및 SARIF 2.1.0으로 렌더링합니다.

## 명령어, 도구 및 UI

| 도구 | 용도 | 주요 출력 |
| --- | --- | --- |
| `repro_manifest` | `{ path? }` 스캔 및 재현성 증거 수집 | `{ ok, manifest, recordPath }` |
| `repro_check` | `{ manifest \| manifestPath, path? }`와 현재 파일 비교 | `{ ok, drift }` |
| `repro_card` | `{ manifest, drift? }` 기반 보고서 렌더링 | `{ ok, markdown, sarif }` |

## 설정

주요 설정 옵션(전체 옵션·갭 코드·오류 코드 표는 [docs/configuration.md](docs/configuration.md) 참조):

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-repro-audit` 활성화 여부. |
| `root` | `string` | `".repro-audit"` | REP 매니페스트 저장용 상대 디렉터리. |
| `workspaceRoot` | `string` | `process.cwd()` | 제한 스캔이 허용되는 워크스페이스 경계. |
| `maxFiles` | `number` | `2000` | 스캔할 최대 파일 수(초과 시 `scan_truncated`). |
| `maxDepth` | `number` | `6` | 최대 디렉터리 탐색 깊이. |
| `maxFileBytes` | `number` | `8388608` | 해시 대상 최대 파일 크기(8 MiB; 초과 시 `unhashed_data`). |

## 보안 경계, 권한 및 알려진 제한사항

- **프로젝트 코드 미실행**: 프로젝트 코드는 전혀 실행하지 않습니다. 하위 프로세스는 읽기 전용 `git rev-parse` 및 `git status`만 사용합니다(5초 타임아웃, `-c core.fsmonitor=false`, `GIT_OPTIONAL_LOCKS=0`, `GIT_*` 환경 변수 제거, 셸 미사용).
- **제한·격리 스캔**: 심볼릭 링크는 보고 후 건너뛰며 추적하지 않습니다. `.repro-audit`(또는 설정된 `root`)는 스캔에서 제외되며 파일 수·바이트 상한 초과는 `scan_truncated`/`unhashed_data`로 보고됩니다.
- **증거 경계**: 매니페스트는 스캔 시점의 바이트 상태를 증명할 뿐 분석의 과학적 타당성을 증명하지는 않습니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`(`dsh-v0.4.0-rc.1` 검증, `0.4.1-alpha.1` PTC 기본 모드 대응).
- **Node.js**: `^24.22.3 || >=26.13.1`(ESM 전용).
- **Peer 의존성**: `dsh-research-core ^0.1.0`, `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery`.

## 확장 및 고급 사용법

- 셀 단위 `.ipynb` 검사는 `dsh-notebook-capture`, 프로젝트 단위 REP 봉인은 `dsh-research-report`와 함께 사용하세요.
- `pnpm run bench:repro`로 `dsh-research-bench`(`data/repro`) 합성 벤치마크를 실행할 수 있습니다.

## 자주 묻는 질문

**`not_reproducible`과 `partial`의 기준은 무엇인가요?**  
`error` 갭(`no_git_commit`, `no_lockfile`, `no_run_command`)이나 드리프트가 있으면 `not_reproducible`, 경고 갭(`no_environment`, `no_seed` 등)만 있으면 `partial`로 분류됩니다.

**`repro_manifest`가 Git 인덱스를 수정하나요?**  
아니요. `GIT_OPTIONAL_LOCKS=0`과 `-c core.fsmonitor=false`를 사용해 작업 트리와 인덱스를 전혀 건드리지 않습니다.

## 생태계 및 상호운용성

PerryLink DeepSeek Harness 플러그인 패밀리의 일부입니다. 전체 목록은 [docs/family.md](docs/family.md)를 참조하세요.

## 개발 및 라이선스

- 검증: `pnpm run check`
- 벤치마크: `pnpm run bench:repro`
- 라이선스 및 보안: [LICENSE](LICENSE)(Apache-2.0), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md)
