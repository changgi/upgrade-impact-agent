import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeUpgrade, deriveSignals, classifyCall, normalizeCall, normalizeChange,
  STATE_MACHINE, RUNBOOK, ruleMatches, VERSION,
} from '../engine/triage.js';
import { SCENARIOS } from '../data/scenarios.js';
import { evaluate, predictionsFromResult } from '../engine/evaluate.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);
const find = (r, callId) => r.findings.find((f) => f.callId === callId);

test('VERSION 은 1.0.0', () => {
  assert.equal(VERSION, '1.0.0');
});

test('상태 머신 — 9단계 파이프라인 + 승인/거절 종료 상태', () => {
  assert.equal(STATE_MACHINE.initial, 'ingested');
  assert.deepEqual(STATE_MACHINE.transitions.ingested, ['normalized']);
  assert.deepEqual(STATE_MACHINE.transitions.policy_checked, ['alert_pending', 'closed']);
  assert.deepEqual(STATE_MACHINE.transitions.alert_pending, ['approved', 'rejected']);
  assert.equal(STATE_MACHINE.states.length, 12);
});

test('런북 — 조용히 통과 Q1–Q7 · 알림 W1–W6 · 판단 갈림 G1', () => {
  assert.equal(RUNBOOK.filter((r) => r.kind === 'quiet').length, 7);
  assert.equal(RUNBOOK.filter((r) => r.kind === 'alert').length, 6);
  assert.equal(RUNBOOK.filter((r) => r.kind === 'gray').length, 1);
  assert.equal(RUNBOOK.length, 14);
});

test('정규화 — 호출부 kind 기본값은 runtime, dependsOnDefault 는 미지정(null 아님)', () => {
  const c1 = normalizeCall({ id: 'C1', file: 'a.py', line: 3, symbol: 'x.y', snippet: 'x.y()' }, 0);
  assert.equal(c1.kind, 'runtime');
  assert.equal(c1.dependsOnDefault, undefined);
  const c2 = normalizeCall({ id: 'C2', symbol: 'x.y', dependsOnDefault: false }, 1);
  assert.equal(c2.dependsOnDefault, false);
  const ch = normalizeChange({ type: 'signature', symbol: 'x.y' }, 0);
  assert.equal(ch.severity, 'breaking');
});

test('U01 FastAPI Query(regex=) — C1 만 시그니처 알림, 나머지는 조용히', () => {
  const r = analyzeUpgrade(sc('U01'), { rules: [] });
  assert.equal(r.alerts.length, 1);
  const f = find(r, 'C1');
  assert.equal(f.disposition, 'alert');
  assert.equal(f.reasonType, 'signature');
  assert.equal(f.runbookId, 'W1');
  assert.equal(find(r, 'C2').quietClass, 'already_new');
  assert.equal(find(r, 'C3').quietClass, 'comment_only');
  assert.equal(find(r, 'C4').quietClass, 'compatible_usage');
});

test('U02 httpx proxies→proxy — renamedArgs 충돌을 잡는다', () => {
  const sig = deriveSignals(sc('U02'), normalizeCall(sc('U02').calls[0], 0), 0);
  assert.equal(sig.conflict, true);
  assert.equal(sig.hitRenamed.from, 'proxies');
  const r = analyzeUpgrade(sc('U02'), { rules: [] });
  assert.equal(find(r, 'C1').reasonType, 'signature');
  assert.equal(find(r, 'C3').quietClass, 'test_fixture');
  assert.equal(find(r, 'C4').quietClass, 'compatible_usage');
});

test('U03 PyJWT — algorithms 필수 인자 누락을 시그니처 충돌로 본다', () => {
  const r = analyzeUpgrade(sc('U03'), { rules: [] });
  const f = find(r, 'C1');
  assert.equal(f.reasonType, 'signature');
  assert.deepEqual(f.evidence.signals.missingRequired, ['algorithms']);
  assert.equal(find(r, 'C2').quietClass, 'already_new');
  assert.equal(find(r, 'C3').quietClass, 'unused_api');
});

test('U04 Next cookies() 비동기 — await 여부로 반환 타입 충돌을 가른다', () => {
  const r = analyzeUpgrade(sc('U04'), { rules: [] });
  assert.equal(find(r, 'C1').reasonType, 'return_type');
  assert.equal(find(r, 'C1').runbookId, 'W2');
  assert.equal(find(r, 'C2').quietClass, 'already_new');
  assert.equal(find(r, 'C4').quietClass, 'compatible_usage');
});

test('U05 zod ZodError.errors 제거 — 읽는 필드가 삭제됐으면 충돌, issues 만 읽으면 호환', () => {
  const r = analyzeUpgrade(sc('U05'), { rules: [] });
  assert.equal(find(r, 'C1').reasonType, 'return_type');
  assert.deepEqual(find(r, 'C1').evidence.signals.hitRemovedFields, ['errors']);
  assert.equal(find(r, 'C2').quietClass, 'already_new');
  assert.equal(find(r, 'C4').quietClass, 'compatible_usage');
});

test('U09 pydantic ValidationError — 예전 이름을 잡으면 예외 알림, 상위 Exception 이면 조용히', () => {
  const r = analyzeUpgrade(sc('U09'), { rules: [] });
  assert.equal(find(r, 'C1').reasonType, 'exception');
  assert.equal(find(r, 'C1').runbookId, 'W3');
  assert.equal(find(r, 'C2').quietClass, 'already_new');
  assert.equal(find(r, 'C3').quietClass, 'compatible_usage');
});

test('U10 SQLAlchemy Engine.execute 제거 — 삭제 API 알림 + 래퍼/주석은 조용히', () => {
  const r = analyzeUpgrade(sc('U10'), { rules: [] });
  assert.equal(find(r, 'C1').reasonType, 'removed');
  assert.equal(find(r, 'C1').runbookId, 'W4');
  assert.equal(find(r, 'C4').quietClass, 'wrapper_handled');
  assert.equal(find(r, 'C3').quietClass, 'comment_only');
});

test('U14 BaseSettings 분리 — import 경로 변경 알림 W5', () => {
  const r = analyzeUpgrade(sc('U14'), { rules: [] });
  assert.equal(find(r, 'C1').reasonType, 'import_path');
  assert.equal(find(r, 'C1').runbookId, 'W5');
  assert.equal(find(r, 'C2').quietClass, 'already_new');
});

test('U17 동작 변경 — 기본값에 기대면 알림, 명시적으로 처리했으면 호환 사용', () => {
  const r = analyzeUpgrade(sc('U17'), { rules: [] });
  assert.equal(find(r, 'C1').reasonType, 'behavior');
  assert.equal(find(r, 'C1').runbookId, 'W6');
  assert.equal(find(r, 'C2').quietClass, 'compatible_usage');
  assert.equal(find(r, 'C4').quietClass, 'test_fixture');
});

test('U21 pydantic 복합 — 깨짐 2건 + deprecated 경고는 판단 갈림, 주석은 조용히', () => {
  const r = analyzeUpgrade(sc('U21'), { rules: [] });
  assert.equal(r.alerts.length, 3);
  assert.equal(find(r, 'C1').reasonType, 'removed');
  assert.equal(find(r, 'C2').reasonType, 'removed');
  assert.equal(find(r, 'C3').reasonType, 'gray');
  assert.equal(find(r, 'C3').grayClass, 'deprecation_warning');
  assert.equal(find(r, 'C4').quietClass, 'comment_only');
});

test('U22 openai 1.x 복합 — 삭제 API 2건, 래퍼·테스트 픽스처는 조용히', () => {
  const r = analyzeUpgrade(sc('U22'), { rules: [] });
  assert.equal(r.alerts.length, 2);
  assert.equal(find(r, 'C1').reasonType, 'removed');
  assert.equal(find(r, 'C2').reasonType, 'removed');
  assert.equal(find(r, 'C3').quietClass, 'wrapper_handled');
  assert.equal(find(r, 'C4').quietClass, 'test_fixture');
});

test('U24 패치 업그레이드 — 브레이킹 체인지가 없으면 4건 모두 minor_no_break', () => {
  const r = analyzeUpgrade(sc('U24'), { rules: [] });
  assert.equal(r.alerts.length, 0);
  assert.ok(r.findings.every((f) => f.disposition === 'quiet' && f.quietClass === 'minor_no_break'));
});

test('U26 변경 대상 아닌 API — 브레이킹 체인지는 있지만 이 호출부는 영향 없음', () => {
  const r = analyzeUpgrade(sc('U26'), { rules: [] });
  assert.equal(r.alerts.length, 0);
  assert.ok(r.findings.every((f) => f.quietClass === 'unused_api'));
});

test('U27 이미 새 시그니처 — 4건 모두 already_new', () => {
  const r = analyzeUpgrade(sc('U27'), { rules: [] });
  assert.equal(r.alerts.length, 0);
  assert.ok(r.findings.every((f) => f.quietClass === 'already_new'));
});

test('U29 동적 호출 — getattr 는 판단 갈림(dynamic_call)', () => {
  const r = analyzeUpgrade(sc('U29'), { rules: [] });
  assert.equal(r.alerts.length, 1);
  assert.equal(find(r, 'C1').grayClass, 'dynamic_call');
  assert.equal(find(r, 'C3').quietClass, 'comment_only');
});

test('U31 연결 할당 — dependsOnDefault 미지정이면 판단 갈림(optional_behavior), false 면 호환 사용', () => {
  const r = analyzeUpgrade(sc('U31'), { rules: [] });
  assert.equal(find(r, 'C1').grayClass, 'optional_behavior');
  assert.equal(find(r, 'C2').quietClass, 'compatible_usage');
  assert.equal(find(r, 'C4').quietClass, 'compatible_usage');
});

test('알림마다 최소 안전 패치 전/후와 검증 테스트가 붙는다', () => {
  const r = analyzeUpgrade(sc('U01'), { rules: [] });
  const f = find(r, 'C1');
  assert.ok(f.patch);
  assert.equal(f.patch.file, 'app/routers/items.py');
  assert.equal(f.patch.line, 27);
  assert.ok(f.patch.before.includes('regex='));
  assert.ok(f.patch.after.includes('pattern='));
  assert.equal(f.patch.changed, true);
  assert.ok(f.patch.verify.includes('pytest'));
  assert.equal(f.patch.tentative, false);
});

test('판단 갈림 패치는 제안(tentative) 표시를 단다', () => {
  const r = analyzeUpgrade(sc('U21'), { rules: [] });
  assert.equal(find(r, 'C3').patch.tentative, true);
  assert.equal(find(r, 'C1').patch.tentative, false);
});

test('trace — 9단계 도구 호출과 상태 전이 경로가 남는다', () => {
  const r = analyzeUpgrade(sc('U21'), { rules: [] });
  assert.equal(r.trace.length, 9);
  assert.deepEqual(r.trace.map((t) => t.tool), [
    'normalize_upgrade', 'parse_changelog', 'match_calls', 'extract_signals', 'assess_impact',
    'match_runbook', 'classify_impact', 'apply_policy', 'escalate_hitl',
  ]);
  const alertFinding = find(r, 'C1');
  assert.equal(alertFinding.state, 'alert_pending');
  assert.deepEqual(alertFinding.states.slice(-2), ['policy_checked', 'alert_pending']);
  const quietFinding = find(r, 'C4');
  assert.equal(quietFinding.state, 'closed');
});

test('학습 규칙 — grayClass 범위 규칙이 해당 판단 갈림만 조용히 내린다', () => {
  const U29 = analyzeUpgrade(sc('U29'), { rules: [] });
  const f = U29.alerts[0];
  const rule = { id: 'R-1', status: 'active', reasonText: '동적 호출은 알리지 않음', scope: { reasonType: 'gray', grayClass: 'dynamic_call' } };
  assert.equal(ruleMatches(rule, f, 'U29'), true);
  assert.equal(ruleMatches(rule, { ...f, grayClass: 'optional_behavior' }, 'U29'), false);
  const after = analyzeUpgrade(sc('U29'), { rules: [rule] });
  assert.equal(after.alerts.length, 0);
  assert.equal(after.findings.find((x) => x.callId === 'C1').ruleId, 'R-1');
  assert.equal(after.findings.find((x) => x.callId === 'C1').state, 'closed');
  // 규칙이 닿지 않는 다른 업그레이드의 진짜 알림은 그대로다
  const U30 = analyzeUpgrade(sc('U30'), { rules: [rule] });
  assert.equal(U30.alerts.length, 0);
  const U01 = analyzeUpgrade(sc('U01'), { rules: [rule] });
  assert.equal(U01.alerts.length, 1);
});

test('코퍼스 32개 업그레이드 · 호출부 128건 · 정답 깨짐 26건', () => {
  assert.equal(SCENARIOS.length, 32);
  assert.equal(SCENARIOS.reduce((a, s) => a + s.calls.length, 0), 128);
  assert.equal(SCENARIOS.reduce((a, s) => a + s.mustFlag.length, 0), 26);
});

test('기본 규칙 — 정답 깨짐 26건을 모두 잡고(미탐 0) 오탐은 5건(판단 갈림)', () => {
  let tp = 0, fp = 0, fn = 0;
  for (const s of SCENARIOS) {
    const ev = evaluate(predictionsFromResult(analyzeUpgrade(s, { rules: [] })), s.mustFlag);
    tp += ev.tp; fp += ev.fp; fn += ev.fn;
  }
  assert.equal(tp, 26);
  assert.equal(fp, 5);
  assert.equal(fn, 0);
});

test('classifyCall — 같은 호출부도 규칙 목록에 따라 disposition 이 바뀐다', () => {
  const s = sc('U29');
  const res = analyzeUpgrade(s, { rules: [] });
  const f = res.findings.find((x) => x.callId === 'C1');
  assert.equal(f.disposition, 'alert');
  const rule = { id: 'R-9', status: 'active', reasonText: 'x', scope: { reasonType: 'gray', grayClass: 'dynamic_call' } };
  const sig = deriveSignals(s, normalizeCall(s.calls[0], 0), 0);
  assert.equal(classifyCall(s, normalizeCall(s.calls[0], 0), 0, sig).disposition, 'alert');
  assert.ok(ruleMatches(rule, f, s.id));
});
