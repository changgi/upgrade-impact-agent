# BENCHMARK REPORT — 업그레이드 지킴이 (upgrade-impact-agent)

> 2026-12-25 실측 · 재현 명령: `node scripts/benchmark.mjs` (7회 반복) · 게이트: `node scripts/benchmark.mjs --gate --no-write`
> 원시 결과: `reports/benchmark.json` · `reports/benchmark.js`

## 1. 한눈에

- 코퍼스: **시나리오 32개 · 정답 깨짐 26건 · 호출부 128건 · 조용히 통과 97건 · 판단 갈림 5건**
- 같은 32개 업그레이드 · 같은 채점, 시스템마다 7회 반복(224회 실행)
- 단순 Baseline(체인지로그 이름 매칭) 대비 에이전트(학습 규칙 후) F1 **0.333 → 0.981** (+0.648), 미탐 **8 → 0**, 오탐 **64 → 1**
- 거절 → 규칙 → 회귀시험: 3건 중 2건 활성화(오탐 5→1), 1건 차단(미탐 1건)
- 게이트 6/6 PASS · 단위 시험 (64개) · 화면 E2E (Chromium, 37개 검사)

## 2. 채점 정의

| 항목 | 정의 |
| --- | --- |
| 정답 (mustFlag) | 사람에게 반드시 알려야 하는 진짜 깨짐 — 시그니처 변경 `signature`, 반환 타입·응답 구조 변경 `return_type`, 예외 타입·이름 변경 `exception`, 삭제·이름 변경된 API `removed`, import 경로·이름 변경 `import_path`, 기본값·동작 변경 `behavior` |
| 예측 (알림) | 에이전트가 사람에게 올린 `alerts[]` — 높은 확신 알림과 판단 갈림(gray) 알림 |
| TP | 예측의 호출부가 정답과 같고 이유 유형까지 같음 |
| FP | 정답이 아닌 호출부를 알림으로 올림(판단 갈림 포함) 또는 이유 유형이 다름 |
| FN (미탐) | 정답인데 알림을 올리지 않음 |
| 정밀도 | TP / (TP + FP) |
| 재현율 | TP / (TP + FN) |
| F1 | 2·P·R / (P + R) |
| 오알람률 | FP / (TP + FP) — 불필요한 알림률 |
| 지연 | 시나리오 1건 분석에 걸린 ms(브라우저·Node 공용 `performance.now`) |

Baseline 예측은 이유 유형을 판별하지 않으므로(유형 `any`) 호출부만 같으면 맞춘 것으로 센다. Baseline 은 체인지로그의 `BREAKING`·`REMOVED`·`DEPRECATED` 줄에 내 호출부의 심볼 이름(또는 마지막 구간 이름)이 문자열로 보이면 그 호출부를 의심으로 올린다 — 문맥(주석·테스트·래퍼·이미 새 API·호환 사용)을 가리지 않는다.

## 3. 세 시스템 비교 (7회 반복 평균 · 시스템당 224회 실행)

| 시스템 | 정밀도 | 재현율 | F1 | TP | FP | FN | 오알람률 | 지연 중앙(ms) | p95(ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 단순 Baseline (체인지로그 이름 매칭) | 0.220 | 0.692 | 0.333 | 18 | 64 | 8 | 78.0% | 0.00 | 0.01 |
| 에이전트 · 기본 규칙 | 0.839 | 1.000 | 0.912 | 26 | 5 | 0 | 16.1% | 0.04 | 0.06 |
| **에이전트 · 학습 규칙 후** | **0.963** | **1.000** | **0.981** | **26** | **1** | **0** | **3.7%** | **0.03** | **0.04** |

- 에이전트는 기본 규칙만으로 정답 깨짐 26건을 모두 잡는다(재현율 1.000, 미탐 0). 남은 오탐 5건은 모두 **판단 갈림**(동적 호출 2 · 동작 변경 영향 불확실 2 · deprecated 경고 전용 1)이다.
- 사람이 거절한 두 사유(동적 호출 · 동작 변경)가 규칙이 되어 오탐 4건이 내려가고 1건(deprecated 경고 전용, U21 C3)이 남는다. 오알람률 16.1% → 3.7%.
- 단순 Baseline 은 체인지로그 브레이킹 줄에 심볼 이름이 보이면 문맥을 가리지 않고 호출부를 의심으로 올린다. 그래서 ① 응답 모양·예외 이동·동작 변경처럼 이름 없이 설명된 브레이킹(U05·U07–U09·U17–U20) 8건을 놓치고(미탐 8), ② 주석·테스트 픽스처·호환 래퍼·이미 새 API·영향 없는 호환 사용 호출부까지 의심으로 올려 오탐 64건을 낸다(오알람률 78.0%).

## 4. 거절 → 규칙 → 회귀시험 (스크립트 에피소드 3건)

| 업그레이드 | 호출 | 거절 사유 | 규칙 | 회귀시험 (32개 업그레이드 전체) | 판정 |
| --- | --- | --- | --- | --- | --- |
| U29 | C1 | 동적 호출은 알리지 않음 | R-1 | 오탐 5 → 3 (−2) · 미탐 0 | 활성화 |
| U31 | C1 | 동작 변경은 알리지 않음 | R-2 | 오탐 3 → 1 (−2) · 미탐 0 | 활성화 |
| U13 | C1 | ReactDOM.render 알림 건을 넘기려 함 (이 호출부만 넘어감) | R-3 | 오탐 1 → 1 (변화 없음) · **미탐 1** | **차단** |

- R-3 은 ReactDOM.render 제거 알림을 넘기려 한 거절이다. 회귀시험에서 정답 호출부 U13 C1 을 놓치게 되어(미탐 1건) **차단**되고, 차단 사유(놓치게 되는 호출부 목록)가 함께 남는다.
- 활성화 조건은 `미탐 === 0 && 오탐 감소`. 둘 중 하나라도 어긋나면 `blocked` 로만 남고 판단에 쓰지 않는다.
- 화면에서 직접 거절하는 흐름도 E2E 로 확인한다: U21 C3(deprecated 경고 전용)을 "Deprecated 경고 전용은 알리지 않음"으로 거절 → 오탐 1→0 · 미탐 0 통과(R-4 활성, 판단 갈림 0건) / U13 C1(ReactDOM.render 제거)을 "이 호출부만 넘어감"으로 거절 → 미탐 1건으로 차단(R-5).

## 5. 회차별 반복 — 에이전트(학습 규칙 후) 7회 × 32건

| 회차 | 정밀도 | 재현율 | F1 | TP | FP | FN | 시나리오 평균 지연(ms) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0.963 | 1.000 | 0.981 | 26 | 1 | 0 | 0.036 |
| 2 | 0.963 | 1.000 | 0.981 | 26 | 1 | 0 | 0.039 |
| 3 | 0.963 | 1.000 | 0.981 | 26 | 1 | 0 | 0.041 |
| 4 | 0.963 | 1.000 | 0.981 | 26 | 1 | 0 | 0.033 |
| 5 | 0.963 | 1.000 | 0.981 | 26 | 1 | 0 | 0.038 |
| 6 | 0.963 | 1.000 | 0.981 | 26 | 1 | 0 | 0.033 |
| 7 | 0.963 | 1.000 | 0.981 | 26 | 1 | 0 | 0.036 |

- 판단은 결정적이라 정밀도·재현율·F1 은 7회 모두 같다. 지연만 달라진다: 학습 후 평균 0.036ms ± 0.023ms, 최소 0.02 · 최대 0.25 · 중앙 0.03 · p95 0.04.
- 에이전트 기본 규칙: 지연 평균 0.041ms ± 0.026ms, 최소 0.02 · 최대 0.27 · 중앙 0.04 · p95 0.06. Baseline: 평균 0.002ms ± 0.015ms, 최소 0.00 · 최대 0.17 · 중앙 0.00 · p95 0.01.

## 6. 코퍼스 구성

- 분류: 시그니처 변경 3 · 반환 타입·응답 구조 3 · 예외 타입·이름 3 · 삭제·이름 변경 API 4 · import 경로 3 · 기본값·동작 변경 4 · 복합 3 · 조용히 통과할 업그레이드 5 · 판단 갈림 4
- 정답 깨짐 26건 = signature 3 · return_type 5 · exception 3 · removed 8 · import_path 3 · behavior 4
- 호출부 128건의 문맥: 런타임 90 · 주석 24 · 테스트 픽스처 8 · 호환 래퍼 4 · 동적 호출 2
- 조용히 통과 97건(이미 새 API 23 · 주석·문서 속 이름만 24 · 영향 없는 호환 사용 19 · 테스트 픽스처·더미 8 · 변경 대상 아닌 API 11 · 호환 래퍼가 처리 4 · 내부 구현만 바뀐 마이너·패치 8) · 판단 갈림 5건(동적 호출 2 · 동작 변경 영향 불확실 2 · deprecated 경고 전용 1)

### 업그레이드별 오탐/미탐 (Baseline → 에이전트 기본 → 에이전트 학습 후, `FP/FN`)

| ID | 업그레이드 | Baseline | 에이전트 기본 | 에이전트 학습 후 |
| --- | --- | ---: | ---: | ---: |
| U01 | FastAPI Query(regex=) → pattern= | 3/0 | 0/0 | 0/0 |
| U02 | httpx Client(proxies=) → proxy= | 3/0 | 0/0 | 0/0 |
| U03 | PyJWT jwt.decode algorithms 필수 | 3/0 | 0/0 | 0/0 |
| U04 | Next.js cookies() 비동기화 | 3/0 | 0/0 | 0/0 |
| U05 | zod ZodError.errors → issues | 0/1 | 0/0 | 0/0 |
| U06 | TanStack Query useMutation().isLoading 제거 | 3/0 | 0/0 | 0/0 |
| U07 | openai RateLimitError 이동 | 0/1 | 0/0 | 0/0 |
| U08 | openai InvalidRequestError → BadRequestError | 0/1 | 0/0 | 0/0 |
| U09 | pydantic ValidationError import 경로 이동 | 0/1 | 0/0 | 0/0 |
| U10 | SQLAlchemy Engine.execute 제거 | 3/0 | 0/0 | 0/0 |
| U11 | pandas DataFrame.append 제거 | 3/0 | 0/0 | 0/0 |
| U12 | NumPy np.float_ 제거 | 2/0 | 0/0 | 0/0 |
| U13 | React ReactDOM.render 제거 | 3/0 | 0/0 | 0/0 |
| U14 | pydantic BaseSettings 분리 | 3/0 | 0/0 | 0/0 |
| U15 | SQLAlchemy declarative_base import 경로 이동 | 3/0 | 0/0 | 0/0 |
| U16 | langchain ChatOpenAI 분리 | 3/0 | 0/0 | 0/0 |
| U17 | pydantic str 필드 자동 형변환 제거 | 0/1 | 0/0 | 0/0 |
| U18 | NumPy copy=False 예외 | 0/1 | 0/0 | 0/0 |
| U19 | Tailwind border 기본 색 변경 | 0/1 | 0/0 | 0/0 |
| U20 | Next.js fetch 기본 캐시 제거 | 0/1 | 0/0 | 0/0 |
| U21 | pydantic .dict()·@validator 제거 + parse_raw deprecated | 2/0 | 1/0 | 1/0 |
| U22 | openai ChatCompletion.create·api_key 제거 | 2/0 | 0/0 | 0/0 |
| U23 | Next.js params·headers() 비동기화 | 2/0 | 0/0 | 0/0 |
| U24 | FastAPI 0.115.1 → 0.115.6 내부 수정 패치 | 0/0 | 0/0 | 0/0 |
| U25 | requests 2.31 → 2.32 내부 수정 | 0/0 | 0/0 | 0/0 |
| U26 | pydantic parse_obj 변경 (호출부 없음) | 1/0 | 0/0 | 0/0 |
| U27 | Starlette TemplateResponse 이미 새 순서 | 4/0 | 0/0 | 0/0 |
| U28 | pydantic Field(regex=) 변경, regex 미사용 | 4/0 | 0/0 | 0/0 |
| U29 | pydantic validator 를 getattr 로 찾음 | 4/0 | 1/0 | 0/0 |
| U30 | SQLAlchemy declarative_base importlib 동적 조회 | 2/0 | 1/0 | 0/0 |
| U31 | pandas Copy-on-Write 연결 할당 | 4/0 | 1/0 | 0/0 |
| U32 | ESLint 9 .eslintrc 자동 인식 중단 | 4/0 | 1/0 | 0/0 |

## 7. 게이트 (`--gate`) — 6/6 PASS

| 검사 | 기준 | 실측 |
| --- | --- | --- |
| agentLearned recall == 1 | 미탐 0 | 1.000 |
| agentLearned precision >= 0.95 | 오탐 거의 없음 | 0.963 |
| agentLearned F1 > baseline F1 + 0.25 | Baseline 대비 뚜렷한 우위 | 0.981 vs 0.333 |
| agentLearned F1 > agentBase F1 | 학습 규칙 효과 | 0.981 vs 0.912 |
| baseline has misses | Baseline 이 놓치는 정답 존재 | FN 8 |
| learning: 2 accepted, 1 blocked | 거절→규칙→회귀시험 루프 | 2 / 1 |

## 8. 실행 · 검증 명령

```bash
npm test                                        # 단위 시험 64개 (node:test)
node scripts/benchmark.mjs --gate --no-write    # 벤치마크 게이트 (보고서는 쓰지 않음)
node scripts/benchmark.mjs                      # 7회 반복 → reports/benchmark.json · .js
python3 scripts/verify_doc_sync.py --gate       # 문서 수치 ↔ 실측 대조
python3 tests/e2e_ui.py --base http://127.0.0.1:8787 --shots docs/screenshots   # 화면 E2E 37검사
```
