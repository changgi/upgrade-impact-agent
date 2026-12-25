# 업그레이드 지킴이 — Upgrade Impact Agent

**깨지는 호출부만 짚어 최소 패치로 알립니다.**

의존성·API 버전 업그레이드의 체인지로그(브레이킹 체인지)와 내 코드베이스의 호출부를 받아 ① **실제로 깨지는 호출부**(시그니처 변경 · 반환 타입·응답 구조 변경 · 예외 타입·이름 변경 · 삭제·이름 변경된 API · import 경로 변경 · 기본값·동작 변경)만 근거와 **최소 안전 패치(전/후) · 검증 테스트**와 함께 알림으로 올리고 ② 내부 구현만 바뀐 마이너·패치 · 변경 대상 아닌 API · 주석·문서 속 이름만 · 이미 새 API · 영향 없는 호환 사용 · 테스트 픽스처·더미 · 호환 래퍼가 처리하는 호출부는 이유와 함께 **조용히 통과**시키며 ③ 런북 밖의 **판단 갈림**(동적 호출 · 영향이 불확실한 동작 변경 · deprecated 경고 전용 · 전이 타입)은 지우지 않고 사람에게 묻습니다.

- 라이브 데모: **https://changgi.github.io/upgrade-impact-agent/** (GitHub Pages, 브라우저 안에서 결정적으로 실행 — 서버 없음)
- 벤치마크 전문: [BENCHMARK_REPORT.md](BENCHMARK_REPORT.md)
- 증빙: [EVIDENCE.md](EVIDENCE.md)

> 2026 LangChain Personal Agent Hackathon 심사 총평(타산지석)의 5대 필승 구조를 그대로 구현한 10대 프로젝트 중 **5호**. 모티브는 “업그레이드 지킴이” — 의존성을 올렸을 때 내 코드가 실제로 어디서 깨지는지만 찾아 최소 패치로 알린다.

---

## 30초 데모 (화면에 그대로 있는 순서)

1. **영향 분석** 탭 — 업그레이드 32개(시그니처 변경 3 · 반환 타입·응답 구조 3 · 예외 타입·이름 3 · 삭제·이름 변경 API 4 · import 경로 3 · 기본값·동작 변경 4 · 복합 3 · 조용히 통과할 업그레이드 5 · 판단 갈림 4). 기본 U21(pydantic 1.10 → 2.8 — `.dict()`·`@validator` 제거 + `parse_raw` deprecated)을 열면 체인지로그와 호출부 4건이 나란히 있고, **삭제된 API 2건**만 높은 확신 알림으로, **`parse_raw` deprecated 경고 1건**은 판단 갈림으로 올라오며 주석 속 이름 1건은 이유와 함께 조용히 통과합니다.
2. **HITL 승인/거절** — 알림 카드마다 `최소 안전 패치` 전/후(빨간 삭제 줄 · 초록 추가 줄)와 `검증 테스트` 명령이 붙어 있고, `타당 · 패치 승인` 또는 `거절…` → 사유 선택(동적 호출은 알리지 않음 / 동작 변경은 알리지 않음 / Deprecated 경고 전용은 알리지 않음 / 이 유형의 판단 갈림은 알리지 않음 / 이 호출부만 넘어감) → `거절하고 회귀시험 돌리기`.
   - U21의 `parse_raw` deprecated 경고(판단 갈림)를 “Deprecated 경고 전용은 알리지 않음”으로 거절 → 과거 32개 업그레이드 회귀시험 **오탐 1 → 0 · 미탐 0** 통과 → 규칙 `R-4` 활성화, 판단 갈림 0건.
   - U13(React 18 → 19)의 `ReactDOM.render` 제거 알림을 거절 → 회귀시험에서 **미탐 1건**(진짜 깨짐을 놓침) → 규칙 **차단**.
3. **재생** 탭 — 업그레이드 정규화부터 HITL 패치 승인 요청까지 9단계 도구 호출(`normalize_upgrade` → `parse_changelog` → `match_calls` → `extract_signals` → `assess_impact` → `match_runbook` → `classify_impact` → `apply_policy` → `escalate_hitl`)과 각 단계의 데이터를 타임라인으로 재생합니다.
4. **규칙** 탭 — 활성 규칙, 차단된 후보(놓치게 되는 정답 깨짐 목록), 스크립트 학습 기록 3건, 내가 내린 결정 기록.
5. **벤치마크** 탭 — Baseline · 에이전트 기본 · 에이전트 학습 후 비교표, 7회 반복 분산, 업그레이드별 FP/FN.

---

## 실측 결과 (단순 Baseline 대비 · 같은 32개 업그레이드 · 7회 반복)

| 시스템 | 정밀도 | 재현율 | F1 | TP | FP | FN | 오알람률 | 지연 중앙(ms) | p95(ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 단순 Baseline (체인지로그 이름 매칭) | 0.220 | 0.692 | 0.333 | 18 | 64 | 8 | 78.0% | 0.00 | 0.01 |
| 에이전트 · 기본 규칙 | 0.839 | 1.000 | 0.912 | 26 | 5 | 0 | 16.1% | 0.04 | 0.06 |
| **에이전트 · 학습 규칙 후** | **0.963** | **1.000** | **0.981** | **26** | **1** | **0** | **3.7%** | **0.03** | **0.04** |

- 코퍼스: **시나리오 32개 · 호출부 128건 · 정답 깨짐 26건** · 7회 반복(시스템마다 224회 실행). 판단은 결정적이라 정밀도·재현율은 회차마다 같고 지연만 달라진다.
- 에이전트는 기본 규칙만으로 정답 깨짐 26건을 모두 잡습니다(미탐 0). 남은 오탐 5건은 모두 **판단 갈림**(동적 호출 2 · 동작 변경 영향 불확실 2 · deprecated 경고 전용 1)이고, 사람의 거절 2건이 규칙이 되어 4건이 내려가 **1건**이 남습니다.
- 사람이 거절한 3번째 사유(ReactDOM.render 제거를 넘기려는 시도)는 회귀시험에서 미탐 1건이 생겨 **차단**되었습니다 — “미탐 0건 + 오탐 감소”를 모두 만족해야만 규칙이 활성화됩니다.
- Baseline은 체인지로그 브레이킹 줄에 심볼 이름이 보이면 문맥을 가리지 않고 호출부를 의심으로 올립니다. 그래서 응답 모양·예외 이동·동작 변경처럼 이름 없이 설명된 브레이킹 8건을 놓치고(미탐 8), 주석·테스트·래퍼·이미 새 API·호환 사용 호출부까지 오탐 64건으로 냅니다. 자세한 정의·산식·업그레이드별 표는 [BENCHMARK_REPORT.md](BENCHMARK_REPORT.md).

---

## 5대 필승 구조 ↔ 이 저장소

| # | 원칙 | 구현 |
| --- | --- | --- |
| 1 | **초선명 고통 1점** | “의존성 업그레이드에서 실제로 깨지는 호출부만 알림” 하나만. 자동 수정·자동 커밋·자동 배포·패키지 자동 업그레이드는 하지 않는다 |
| 2 | **Quiet vs Alert + HITL** | `engine/triage.js` 의 9단계 상태 머신 파이프라인(런북 Q1–Q7 조용히 · W1–W6 알림 · G1 판단 갈림) + 카드별 승인/거절 UI·API(`POST /api/decide`) + 최소 안전 패치 전/후·검증 테스트 |
| 3 | **거절 이유 → 규칙화 → 과거 회귀시험** | `engine/policy.js` — `buildRuleCandidate` → `validateCandidate`(32개 업그레이드 전체에 적용해 전/후 비교) → 미탐 0 & 오탐 감소일 때만 `active`, 아니면 `blocked` + 차단 사유 |
| 4 | **Baseline 대비 실측 + 다회 반복** | `engine/baseline.js`(체인지로그 이름 매칭) vs 에이전트. `scripts/benchmark.mjs` 7회 반복 → `reports/benchmark.json` → [BENCHMARK_REPORT.md](BENCHMARK_REPORT.md) |
| 5 | **Trace + Replay 웹 UI + 표준 100점** | 9단계 trace 를 남기고 재생 화면에서 타임라인·스테이지로 재생. `agentic-repo-standard` lint 100.0 · run PASS |

---

## 판단 파이프라인 (9단계 · 상태 머신)

```
한 업그레이드 ─▶ 1 normalize_upgrade  ─ 업그레이드·코드베이스 정규화 · 패키지·버전·호출부·파일       [ingested → normalized]
               ─▶ 2 parse_changelog   ─ 체인지로그 → 체인지 파싱 · 타입별 분류                         [normalized → parsed]
               ─▶ 3 match_calls       ─ 호출부 ↔ 체인지 심볼 매칭(같은 이름)                           [parsed → matched]
               ─▶ 4 extract_signals   ─ 인자·필드·예외 이름·await·기본값 의존 비교 + 문맥 신호          [matched → signalized]
               ─▶ 5 assess_impact     ─ 충돌 호출부의 영향 심각도 평가 (높음·중간·없음)                [signalized → scored]
               ─▶ 6 match_runbook     ─ Q1–Q7(조용히) · W1–W6(알림) · G1(판단 갈림)                   [scored → triaged]
               ─▶ 7 classify_impact   ─ Quiet(조용히 통과) vs Alert(알림) vs 판단 갈림                 [triaged → policy_checked]
               ─▶ 8 apply_policy      ─ 학습 규칙으로 알림을 조용히 통과로                               [policy_checked → closed]
               ─▶ 9 escalate_hitl     ─ 남은 알림을 최소 안전 패치·검증 테스트와 함께 사람 승인 요청     [policy_checked → alert_pending]
```

- **상태 머신**: 호출부 하나가 `ingested → normalized → parsed → matched → signalized → scored → triaged → policy_checked → alert_pending | closed` 로만 전이합니다. 표에 없는 전이는 `walkStates` 가 거부합니다. HITL 승인·거절 뒤에는 `alert_pending → approved | rejected`.
- **런북**: 조용히 통과 — Q1 내부 구현만 바뀐 마이너·패치 · Q2 변경 대상 아닌 API · Q3 주석·문서 속 이름만 · Q4 이미 새 API · Q5 영향 없는 호환 사용 · Q6 테스트 픽스처·더미 · Q7 호환 래퍼가 처리. 알림 — W1 시그니처 변경 · W2 반환 타입·응답 구조 변경 · W3 예외 타입·이름 변경 · W4 삭제·이름 변경된 API · W5 import 경로·이름 변경 · W6 기본값·동작 변경. 판단 갈림 — G1(동적 호출 · 동작 변경 영향 불확실 · 전이 타입 · deprecated 경고 전용).
- **채점**: 예측은 `alerts[]`(알림 후보 + 판단 갈림), 정답은 `mustFlag`. 호출부와 알림 유형이 모두 같아야 TP.

---

## 실행·검증

```bash
npm test                                           # 단위 시험 64개 (node:test)
node scripts/benchmark.mjs --gate --no-write       # 벤치마크 게이트 6/6
node scripts/benchmark.mjs                         # 7회 반복 → reports/benchmark.json · .js
python3 scripts/verify_doc_sync.py --gate          # 문서 수치 ↔ 실측 대조
HOST=127.0.0.1 PORT=8787 node server/server.mjs    # 로컬 서버 + 정적 화면
python3 tests/e2e_ui.py --base http://127.0.0.1:8787 --shots docs/screenshots   # 화면 E2E 37검사
python3 <ai-dev-toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py lint --project .
python3 <ai-dev-toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py run --project . --out .verify
```

- 브라우저 화면은 GitHub Pages 정적 호스팅에서 서버 없이 돌아갑니다(외부 요청 0, iPhone Safari 호환, 판단·학습 기록은 `localStorage` 키 `upgrade-impact-agent-state-v1`).
- 의존성 0 — Node 20+ 표준 라이브러리와 브라우저 표준 API 만 씁니다. 외부 LLM·네트워크 호출이 없습니다.
- 구조: `engine/{triage,policy,evaluate,baseline,text,lexicon}.js` · `data/scenarios.js` · `app/{app.js,styles.css}` · `index.html` · `server/server.mjs` · `tests/` · `scripts/` · `docs/`.
- 화면 파일: `index.html`, `app/app.js`, `app/styles.css`, `reports/benchmark.js`, `data/scenarios.js`, `engine/*.js` — 모두 상대 경로 ES 모듈.

## 라이선스

MIT — [LICENSE](LICENSE)
