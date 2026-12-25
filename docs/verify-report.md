# verify 결과 — upgrade-impact-agent (other)

- 판정: **PASS** · 2.07초

## 빌드

| 명령 | 코드 | 초 | 결과 |
|---|---|---|---|
| `node --check engine/triage.js && node --check engine/policy.js && node --check engine/baseline.js && node --check app/app.js && node --check server/server.mjs` | 0 | 0.696 | OK |

## 실행 · 준비

- 명령: `HOST=127.0.0.1 PORT=8787 node server/server.mjs` → http://127.0.0.1:8787/api/health
- 준비됨: True · 준비 시간 256 ms

## 확인

| 이름 | 코드 | 결과 | 근거 |
|---|---|---|---|
| health-ok | 0 | OK | ok |
| index-200 | 0 | OK | ok |
| app-js-200 | 0 | OK | ok |
| scenarios-api | 0 | OK | ok |
| unit-tests | 0 | OK | ok |
| benchmark-gate | 0 | OK | ok |
| doc-sync | 0 | OK | ok |

## 수치 목표(budgets)

| 목표 | 한도 | 잰 값 | 판정 |
|---|---|---|---|
| ready_ms | 1500 | 256 | OK |

못 잰 목표(통과로 세지 않음): ci_p90_minutes
