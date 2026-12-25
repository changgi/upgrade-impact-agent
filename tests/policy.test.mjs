import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRuleCandidate, validateCandidate, learnFromEpisodes, nextRuleId } from '../engine/policy.js';
import { analyzeUpgrade, ruleMatches } from '../engine/triage.js';
import { SCENARIOS, LEARNING_EPISODES } from '../data/scenarios.js';
import { evaluate, predictionsFromResult } from '../engine/evaluate.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);
const fpOf = (rules) => SCENARIOS.reduce((a, s) => a + evaluate(predictionsFromResult(analyzeUpgrade(s, { rules })), s.mustFlag).fp, 0);
const fnOf = (rules) => SCENARIOS.reduce((a, s) => a + evaluate(predictionsFromResult(analyzeUpgrade(s, { rules })), s.mustFlag).fn, 0);

test('nextRuleId — 기존 번호 다음으로', () => {
  assert.equal(nextRuleId([]), 'R-1');
  assert.equal(nextRuleId([{ id: 'R-1' }, { id: 'R-3' }]), 'R-4');
});

test('buildRuleCandidate — dynamic_ok 는 "동적 호출" 분류 전체 규칙으로', () => {
  const res = analyzeUpgrade(sc('U29'), { rules: [] });
  const f = res.alerts.find((x) => x.callId === 'C1');
  const rule = buildRuleCandidate(f, 'dynamic_ok', '동적 호출은 알리지 않음', 'U29', []);
  assert.equal(rule.scope.reasonType, 'gray');
  assert.equal(rule.scope.grayClass, 'dynamic_call');
  assert.equal(rule.scope.exact, undefined);
  assert.equal(rule.effect, 'quiet');
  assert.equal(rule.status, 'pending');
});

test('buildRuleCandidate — behavior_ok 는 "동작 변경 — 영향 불확실" 분류 규칙으로', () => {
  const res = analyzeUpgrade(sc('U31'), { rules: [] });
  const f = res.alerts.find((x) => x.callId === 'C1');
  const rule = buildRuleCandidate(f, 'behavior_ok', '', 'U31', []);
  assert.equal(rule.scope.grayClass, 'optional_behavior');
});

test('buildRuleCandidate — deprecation_ok 는 deprecated 경고 전용 분류 규칙으로', () => {
  const res = analyzeUpgrade(sc('U21'), { rules: [] });
  const f = res.alerts.find((x) => x.callId === 'C3');
  const rule = buildRuleCandidate(f, 'deprecation_ok', '', 'U21', []);
  assert.equal(rule.scope.reasonType, 'gray');
  assert.equal(rule.scope.grayClass, 'deprecation_warning');
});

test('buildRuleCandidate — this_only 는 그 업그레이드·그 호출부 한 건에만 (quoteSq 포함)', () => {
  const res = analyzeUpgrade(sc('U21'), { rules: [] });
  const c1 = res.alerts.find((x) => x.callId === 'C1');
  const c2 = res.alerts.find((x) => x.callId === 'C2');
  const rule = buildRuleCandidate(c1, 'this_only', '', 'U21', []);
  assert.equal(rule.scope.exact, true);
  assert.equal(rule.scope.scenarioId, 'U21');
  assert.equal(rule.scope.callId, 'C1');
  assert.ok(rule.scope.quoteSq.length > 0);
  assert.equal(ruleMatches(rule, c1, 'U21'), true);
  assert.equal(ruleMatches(rule, c2, 'U21'), false);
  assert.equal(ruleMatches(rule, { ...c1, callId: 'C1' }, 'U22'), false);
});

test('validateCandidate — dynamic_ok: 오탐 2건 감소(U29·U30), 미탐 0건 → 통과', () => {
  const res = analyzeUpgrade(sc('U29'), { rules: [] });
  const f = res.alerts.find((x) => x.callId === 'C1');
  const rule = buildRuleCandidate(f, 'dynamic_ok', '', 'U29', []);
  const before = fpOf([]);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, true);
  assert.equal(v.fpBefore, before);
  assert.equal(v.fpAfter, before - 2);
  assert.equal(v.misses, 0);
  assert.equal(v.cases, 32);
  assert.equal(v.fpFixed.length, 2);
});

test('validateCandidate — behavior_ok 는 오탐을 3→1 로 더 줄인다 (U31·U32)', () => {
  const f1 = analyzeUpgrade(sc('U29'), { rules: [] }).alerts.find((x) => x.callId === 'C1');
  const r1 = buildRuleCandidate(f1, 'dynamic_ok', '', 'U29', []);
  assert.equal(validateCandidate(r1, SCENARIOS, []).passed, true);
  r1.status = 'active';
  const f2 = analyzeUpgrade(sc('U31'), { rules: [r1] }).alerts.find((x) => x.callId === 'C1');
  const r2 = buildRuleCandidate(f2, 'behavior_ok', '', '31', [r1]);
  const v2 = validateCandidate(r2, SCENARIOS, [r1]);
  assert.equal(v2.passed, true);
  assert.equal(v2.fpBefore, 3);
  assert.equal(v2.fpAfter, 1);
  assert.equal(v2.misses, 0);
});

test('validateCandidate — 진짜 깨짐 알림을 이 한 건만 넘기려는 거절은 미탐 1건으로 차단', () => {
  const res = analyzeUpgrade(sc('U13'), { rules: [] });
  const f = res.alerts.find((x) => x.callId === 'C1');
  const rule = buildRuleCandidate(f, 'this_only', '', 'U13', []);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, false);
  assert.equal(v.misses, 1);
  assert.equal(v.missList.length, 1);
  assert.equal(v.missList[0].scenarioId, 'U13');
  assert.equal(v.missList[0].call, 'C1');
  assert.ok(v.reason.includes('미탐 1건'));
});

test('validateCandidate — 고른 알림이 이미 다른 규칙에 덮여 조용해졌으면 통과 판정이 아니다', () => {
  const f1 = analyzeUpgrade(sc('U29'), { rules: [] }).alerts.find((x) => x.callId === 'C1');
  const r1 = buildRuleCandidate(f1, 'dynamic_ok', '', 'U29', []);
  r1.status = 'active';
  // 다르게 생긴 중복 규칙을 강제로 넣으면 오탐 감소가 없다
  const dup = { ...r1, id: 'R-2', scope: { reasonType: 'gray', grayClass: 'dynamic_call' } };
  const v = validateCandidate(dup, SCENARIOS, [r1]);
  assert.equal(v.passed, false);
  assert.equal(v.fpReduced, 0);
  assert.ok(v.reason.includes('오탐 감소 없음'));
});

test('learnFromEpisodes — 스크립트 에피소드 3건: 2건 활성(R-1·R-2), 1건 차단(R-3)', () => {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  assert.equal(learned.activeRules.length, 2);
  assert.deepEqual(learned.activeRules.map((r) => r.id), ['R-1', 'R-2']);
  assert.equal(learned.log.length, 3);
  assert.deepEqual(learned.log.map((l) => l.accepted), [true, true, false]);
  assert.equal(learned.log[2].rule.id, 'R-3');
  assert.equal(learned.log[2].rule.status, 'blocked');
  assert.equal(learned.log[2].validation.misses, 1);
  assert.equal(learned.log[0].rule.scope.grayClass, 'dynamic_call');
  assert.equal(learned.log[1].rule.scope.grayClass, 'optional_behavior');
});

test('학습 후 — 오탐 5→1, 미탐 0 유지 (FP 1, FN 0)', () => {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  assert.equal(fpOf([]), 5);
  assert.equal(fpOf(learned.activeRules), 1);
  assert.equal(fnOf(learned.activeRules), 0);
});

test('학습 후 남은 오탐 1건은 U21 의 deprecated 경고 — 다른 판단 갈림은 규칙이 닿지 않는다', () => {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  const left = [];
  for (const s of SCENARIOS) {
    const res = analyzeUpgrade(s, { rules: learned.activeRules });
    for (const f of res.alerts) if (f.reasonType === 'gray') left.push(`${s.id}:${f.callId}:${f.grayClass || f.reasonType}`);
  }
  assert.deepEqual(left, ['U21:C3:deprecation_warning']);
});
