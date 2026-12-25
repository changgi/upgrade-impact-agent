# EVIDENCE — 업그레이드 지킴이 (upgrade-impact-agent) 5호

> 2026-12-25 실측 증빙. 모든 수치는 직접 돌려 얻은 값이며, 재현 명령을 함께 적는다.
> 저장소: https://github.com/changgi/upgrade-impact-agent · 라이브: https://changgi.github.io/upgrade-impact-agent/

## 1. 한눈에

| 확인 | 결과 | 근거 |
| --- | --- | --- |
| 벤치마크 (32개 업그레이드 · 호출부 128건 · 정답 깨짐 26건 · 7회 반복) | Baseline F1 **0.333** → 에이전트 기본 **0.912** → 학습 규칙 후 **0.981** · 미탐 **0** | `BENCHMARK_REPORT.md` · `reports/benchmark.json` · `node scripts/benchmark.mjs --gate --no-write` |
| 거절 → 규칙 → 회귀시험 | 3건 중 2건 활성(R-1 동적 호출 오탐 5→3, R-2 동작 변경 3→1, 미탐 0) · 1건 차단(R-3 미탐 1) | `BENCHMARK_REPORT.md §4` · `tests/policy.test.mjs` |
| 단위 시험 | **64 / 64** 통과 | `npm test` |
| 화면 E2E (Chromium) | 로컬 **37 / 37** · 라이브 **37 / 37** | `python3 tests/e2e_ui.py --base …` · `docs/screenshots/e2e-results.json` · `e2e-results-live.json` |
| `agentic-repo-standard` lint | **PASS 100.0 / 100** (RS-1~RS-10 전부) | `python3 …/repo_standard.py lint --project .` |
| `agentic-repo-standard` run | **PASS** · 체크 7/7 · 기동 256ms (`ready_ms` 한도 1500) | `docs/verify-report.json` · `.verify/` |
| 문서-수치 대조 | **55 / 55** 통과 · 어긋남 0 | `python3 scripts/verify_doc_sync.py --gate` |
| AI 티 정적 스캔 (`slop_scan.py`) | 파일 11 · **fail 0 · warn 0 · info 0** (신호 0) | `python3 …/scripts/slop_scan.py check --path .` |
| UI Craft 감사 (`audit_ui_craft.py`, 로컬 · 라이브) | **100.0 A+** · core 6/6 · extended 9/9 · release gate ok (failed 0 · warned 0) | 로컬 `--url http://127.0.0.1:8787/` (`docs/ui-craft-local.json`) · 라이브 `--url https://changgi.github.io/upgrade-impact-agent/` (`docs/ui-craft-live.json`) |
| GitHub Actions CI | **success** — run `51782212006` (커밋 `d99bf1a`, 잡 7초) | https://github.com/changgi/upgrade-impact-agent/actions/runs/51782212006 |
| GitHub Pages | **success** — pages build `51781783648` (`4d34219`) · `51782101396` (`17f0d7b`) · 라이브 `/` **200**, 14,342 B · `/app/app.js` 200 · `/reports/benchmark.js` 200 · og-cover 200 | https://changgi.github.io/upgrade-impact-agent/ |

## 2. 벤치마크 실측 (7회 반복 평균 · 시스템당 224회 실행)

| 시스템 | 정밀도 | 재현율 | F1 | TP | FP | FN | 오알람률 | 지연 중앙(ms) | p95(ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 단순 Baseline (체인지로그 이름 매칭) | 0.220 | 0.692 | 0.333 | 18 | 64 | 8 | 78.0% | 0.00 | 0.01 |
| 에이전트 · 기본 규칙 | 0.839 | 1.000 | 0.912 | 26 | 5 | 0 | 16.1% | 0.04 | 0.06 |
| **에이전트 · 학습 규칙 후** | **0.963** | **1.000** | **0.981** | **26** | **1** | **0** | **3.7%** | **0.03** | **0.04** |

- 코퍼스 32개 업그레이드 · 호출부 128건 · 정답 깨짐 26건: 시그니처 변경 3 · 반환 타입·응답 구조 3 · 예외 타입·이름 3 · 삭제·이름 변경 API 4 · import 경로 3 · 기본값·동작 변경 4 · 복합 3 · 조용히 통과할 업그레이드 5 · 판단 갈림 4. 정답 유형 = signature 3 · return_type 5 · exception 3 · removed 8 · import_path 3 · behavior 4.
- 7회 반복에서 정밀도·재현율·F1 은 매번 같았다(결정적). 지연만 달라졌다: 학습 후 평균 0.036ms ± 0.023ms, 최소 0.02 · 최대 0.25 · 중앙 0.03 · p95 0.04. Baseline 평균 0.002ms ± 0.015ms.
- 학습 후 남은 오탐 1건 = U21 C3 `pydantic.BaseModel.parse_raw` deprecated 경고 전용(판단 갈림).
- 게이트(`--gate`) 통과 기준 6개: 재현율 1 · 정밀도 ≥ 0.95 · Baseline F1 + 0.25 초과 · 기본 규칙 대비 학습 효과 · Baseline 에 미탐 존재 · 학습 2건 활성/1건 차단 — 6/6 PASS.

## 3. 거절 → 규칙 → 회귀시험 (화면에서 직접 확인한 흐름)

| # | 화면 시나리오 | 거절 사유 | 회귀시험 결과 | 판정 |
| ---: | --- | --- | --- | --- |
| 1 | U29 pydantic validator 를 getattr 로 찾음 | 동적 호출은 알리지 않음 | 오탐 5 → 3 (−2) · 미탐 0 | R-1 활성화 |
| 2 | U31 pandas Copy-on-Write 연결 할당 | 동작 변경은 알리지 않음 | 오탐 3 → 1 (−2) · 미탐 0 | R-2 활성화 |
| 3 | U13 React ReactDOM.render 제거 | 이 호출부만 넘어감 | 오탐 1 → 1 (변화 없음) · **미탐 1** | R-3 차단 |

E2E 가 실제 Chromium 으로 같은 흐름을 몰았다: U21 `parse_raw` deprecated 경고 거절 → “규칙 활성화 · 오탐 1 → 0 · 미탐 0” 표시, 판단 갈림 0건, 카드에 “학습 규칙으로 조용히 R-4”; U13 `ReactDOM.render` 제거 거절 → “규칙 차단 · 미탐 1건 — 규칙 차단” 표시와 놓친 호출부(U13 · C1 · ReactDOM.render — 호출 C1) 목록.

## 4. 화면 증빙 (docs/screenshots/)

| 파일 | 무엇을 보여 주나 |
| --- | --- |
| `01-triage-desktop.png` | 영향 분석 첫 화면(1440px) — 기본 U21(pydantic 1.10 → 2.8) 자동 분석: 체인지로그 상자와 호출부 4건, 알림 3건(`.dict()` 제거 · `@validator` 제거 · `parse_raw` deprecated 판단 갈림) + 조용히 통과 1건(주석), 최소 안전 패치 전/후와 검증 테스트 |
| `02-hitl-approved.png` | U21 `.dict()` 제거 알림을 “타당 · 패치 승인”으로 승인 → 승인한 최소 안전 패치 목록으로 이동 |
| `03-reject-reasons.png` | U21 `parse_raw` deprecated 경고 알림의 거절 사유 선택 상자(5가지 사유 + 메모) |
| `04-rule-activated.png` | U21 거절 → 회귀시험 통과(오탐 1 → 0 · 미탐 0) → R-4 활성화, 판단 갈림 0건 |
| `05-rule-blocked.png` | U13 ReactDOM.render 제거 거절 → 미탐 1건으로 규칙 차단, 차단 사유와 놓친 호출부 표시 |
| `06-replay.png` | 재생 화면 — U21 9단계 타임라인(match_runbook 단계 선택)과 단계 데이터 |
| `07-rules.png` | 규칙 화면 — 활성 R-1·R-2·R-4, 차단 R-3·R-5, 스크립트 학습 기록 3건, 결정 기록 |
| `08-benchmark.png` | 벤치마크 화면 — 3시스템 비교표, F1 막대, 코퍼스 구성, 7회 반복, 업그레이드별 FP/FN, 학습 표 |
| `09-how.png` | 작동 방식 — 5대 필승 구조 · 9단계 상태 머신 파이프라인 · 한계 |
| `10-triage-390.png` | 390px 좁은 화면 — 가로 넘침 0 |
| `og-cover.png` | 1200×630 공유 카드(og:image) |
| `e2e-results.json` · `e2e-results-live.json` | 로컬·라이브 E2E 원시 결과 |

## 5. 저장소 · 커밋 · 배포

- 저장소: https://github.com/changgi/upgrade-impact-agent (public, MIT)
- 커밋: `4d34219` v1.0.0 (49파일) → `54c9630` Add CI workflow (웹 편집기 — `.github/workflows/ci.yml/ci.yml` 폴더로 잘못 들어감) → `17f0d7b` Delete misplaced → `d99bf1a` Add CI workflow (올바른 경로 `.github/workflows/ci.yml`) → 증빙 통합 커밋
- CI: `.github/workflows/ci.yml` — 구문 검사 → `npm test`(64) → `node scripts/benchmark.mjs --gate --no-write` → `python3 scripts/verify_doc_sync.py --gate` → 서버 `/api/health`·`/`·`/app/app.js` 200·`/api/scenarios`. run `51782212006` (`d99bf1a`) **success** (잡 7초).
- Pages: `main` / `/ (root)` (Deploy from a branch) — pages build `51781783648` (`4d34219`) · `51781944231` (`54c9630`) · `51782101396` (`17f0d7b`) **success** 후 라이브 200(14,342 B). 라이브 E2E 37/37 통과(같은 Chromium, GitHub Pages 대상). 라이브 `audit_ui_craft.py` 100.0 A+ (failed 0 · warned 0).
- `agentic-repo-standard` 구성: `docs/PRODUCT.md` · `DESIGN.md` · `docs/SECURITY.md` · `.claude/skills/verify/SKILL.md` + `verify.recipe.json` · `docs/WEEKLY_MAINTENANCE.md` · `AGENTS.md` 절. lint 10/10 게이트 100.0, run 7/7 체크 PASS(기동 256ms, `ci_p90_minutes` 는 못 잼 N/A).

## 6. Google Drive 백업

- `peacle`(폴더 `17Bdq5_KlIoiXu69X8JAibyOWtTWMZ8dL`) 아래 `2026_타산지석5호_upgrade-impact-agent_20261225` 폴더(폴더 `1Pr7j6xF9hl2AN1R3U3aIRnZbKLM9H_Hw`, https://drive.google.com/drive/folders/1Pr7j6xF9hl2AN1R3U3aIRnZbKLM9H_Hw).
- 업로드 12파일: `upgrade-impact-agent_20261225.zip`(저장소 원문 50파일 + 스크린샷 + 실측), `BENCHMARK_REPORT.md`, `EVIDENCE.md`, `README.md`, `benchmark.json`, 대표 스크린샷 7장(01·02·04·05·06·08·og-cover).

## 7. 확인하지 못한 것 · 경계

- `ci_p90_minutes` 예산은 `run` 이 직접 재지 못해 N/A 로 남겼다.
- 화면 E2E 는 레시피의 필수 체크가 아니다(Chromium 이 없는 CI 에서도 레시피가 통과해야 하므로). 로컬·라이브에서 따로 돌려 37/37 확인.
- 에이전트는 결정적 규칙 기반이라 구조화된 체인지로그(심볼·인자·필드·예외 이름)에 없는 암묵적 변경이나 런타임 데이터에 따른 동작 변화는 잡지 못한다. 런북 밖 신호는 “판단 갈림” 알림으로 사람에게 올림.
- 자동 코드 수정·자동 커밋·자동 배포는 하지 않는다(HITL 경계). 패치 승인은 적용 목록에 담기만 한다.
- 아직 하지 않은 것: 다른 타산지석 6~10호 프로젝트(각각 별도 핸드오프).
