# 주간 유지보수 (WEEKLY_MAINTENANCE.md)

> 매주 한 번, 사람이 아니라 **에이전트가 돌려도 되는** 점검 목록. 결과는 숫자로 적는다(예: "95 → 88 KB").
> 규칙: 읽고 재는 것만 자동으로 한다. **커밋 · 푸시 · 배포 · 삭제는 사람의 승인 뒤에** 한다.
> 최종 갱신: 2026-12-25

## 체크리스트

- [ ] **죽은 코드(dead code)** — 아무도 부르지 않는 함수 · 파일 · 내보내기 목록과 줄 수 (`engine/`·`app/`·`server/` 밖에서 쓰이지 않는 export 확인)
- [ ] **안 쓰는 의존성** — `package.json` 의 dependencies(현재 0)와 실제 import 0건인 패키지
- [ ] **불안정 테스트(flaky)** — `npm test` 와 `python3 tests/e2e_ui.py` 를 3번 돌려 결과가 바뀌는 검사 표시와 원인 한 줄
- [ ] **CI 시간** — `.github/workflows/ci.yml` 의 최근 3회 실행 시간과 지난주 대비 증감 (분)
- [ ] **번들 · 저장소 용량** — `git ls-files` 기준 저장소 크기, 가장 큰 파일 TOP 5 (KB), `docs/screenshots` 합계
- [ ] **문서 최신화** — `python3 scripts/verify_doc_sync.py --gate` 통과 여부(README · PRODUCT · BENCHMARK_REPORT 의 수치가 `reports/benchmark.json` 과 같은가), 명령이 실제 스크립트와 같은가
- [ ] **의존성 · 보안** — 의존성 취약점(`npm audit` — 의존성 0 이면 해당 없음), 비밀 키·전화번호·개인정보 섞임, 외부 요청 0 유지 확인
- [ ] **남겨 둔 표시** — 코드의 TODO · FIXME · 임시 주석 개수와 늘어난 것
- [ ] **크래시 · 오류 로그** — 지난주 브라우저 콘솔 오류(E2E 가 모은 `console_errors`)와 서버 500 응답 건수
- [ ] **벤치마크 회귀** — `node scripts/benchmark.mjs --gate` 통과 여부와 F1·정밀도·재현율이 지난주와 같은가

## 보고 형식

| 항목 | 지난주 | 이번 주 | 조치(했나 / 사람이 정할 것) |
|---|---|---|---|
| 예: 에이전트 F1 | 0.981 | 0.981 | 변화 없음 |
| 예: 단위 시험 | 64/64 | 64/64 | 통과 |
| 예: 저장소 KB | — | 4,900 | 기록 시작 |
