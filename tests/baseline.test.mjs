import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baselineAnalyze, baselineBreakingLines } from '../engine/baseline.js';
import { evaluate, predictionsFromResult, predictionsFromBaseline, round3 } from '../engine/evaluate.js';
import { analyzeUpgrade } from '../engine/triage.js';
import { SCENARIOS } from '../data/scenarios.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);

test('baselineBreakingLines — BREAKING/REMOVED/DEPRECATED 줄만 고른다', () => {
  const lines = baselineBreakingLines(sc('U01').upgrade);
  assert.equal(lines.length, 2);
  assert.ok(lines.every((l) => l.startsWith('breaking')));
  assert.equal(baselineBreakingLines(sc('U24').upgrade).length, 0);
});

test('Baseline — 체인지로그 브레이킹 줄에 심볼 이름이 보이면 문맥을 가리지 않고 호출부 4건을 의심으로 올린다 (U01)', () => {
  const out = baselineAnalyze(sc('U01'));
  assert.equal(out.flags.length, 4);
  assert.ok(out.flags.every((f) => f.reason === 'symbol_named_in_changelog'));
  assert.deepEqual(out.flags.map((f) => f.callId), ['C1', 'C2', 'C3', 'C4']);
});

test('Baseline — 이미 새 API(C2)·주석(C3)·호환 사용(C4)도 오탐으로 올린다', () => {
  const out = baselineAnalyze(sc('U01'));
  const ids = out.flags.map((f) => f.callId);
  assert.ok(ids.includes('C2'));
  assert.ok(ids.includes('C3'));
  assert.ok(ids.includes('C4'));
});

test('Baseline — 내부 수정만 있는 패치 업그레이드(U24)는 아무것도 올리지 않는다', () => {
  assert.equal(baselineAnalyze(sc('U24')).flags.length, 0);
  assert.equal(baselineAnalyze(sc('U25')).flags.length, 0);
});

test('Baseline — 이름 없이 설명된 브레이킹(예외 이동 U07·동작 변경 U17)은 놓친다', () => {
  for (const id of ['U07', 'U08', 'U09', 'U17', 'U18', 'U19', 'U20', 'U05']) {
    const ev = evaluate(predictionsFromBaseline(baselineAnalyze(sc(id))), sc(id).mustFlag);
    assert.equal(ev.tp, 0, id);
    assert.equal(ev.fn, 1, id);
  }
});

test('Baseline — 채점하면 미탐 8건을 놓치고 오탐이 64건이다', () => {
  let tp = 0, fp = 0, fn = 0;
  for (const s of SCENARIOS) {
    const ev = evaluate(predictionsFromBaseline(baselineAnalyze(s)), s.mustFlag);
    tp += ev.tp; fp += ev.fp; fn += ev.fn;
  }
  assert.equal(tp, 18);
  assert.equal(fp, 64);
  assert.equal(fn, 8);
});

test('evaluate — 정밀도·재현율·F1·오알람률 산식', () => {
  const r = evaluate([{ callId: 'C1', type: 'signature' }, { callId: 'C2', type: 'gray' }], [{ call: 'C1', type: 'signature' }]);
  assert.equal(r.tp, 1);
  assert.equal(r.fp, 1);
  assert.equal(r.fn, 0);
  assert.equal(round3(r.precision), 0.5);
  assert.equal(r.recall, 1);
  assert.equal(round3(r.f1), 0.667);
  assert.equal(r.falseAlarmRate, 0.5);
});

test('evaluate — 같은 호출부라도 알림 유형이 다르면 맞춘 것으로 세지 않는다', () => {
  const r = evaluate([{ callId: 'C1', type: 'signature' }], [{ call: 'C1', type: 'return_type' }]);
  assert.equal(r.tp, 0);
  assert.equal(r.fn, 1);
});

test('evaluate — baseline 의 any 유형은 호출부만 같으면 맞춘다', () => {
  const r = evaluate([{ callId: 'C3', type: 'any' }], [{ call: 'C3', type: 'removed' }]);
  assert.equal(r.tp, 1);
});

test('evaluate — 정답이 없고 알림도 없으면 만점(정밀도 1·재현율 1)', () => {
  const r = evaluate([], []);
  assert.equal(r.tp, 0); assert.equal(r.fp, 0); assert.equal(r.fn, 0);
  assert.equal(r.precision, 1); assert.equal(r.recall, 1); assert.equal(r.f1, 1);
});

test('predictions — 에이전트 예측은 호출부·알림 유형을 싣고, Baseline 예측은 any 유형', () => {
  const res = analyzeUpgrade(sc('U21'), { rules: [] });
  const preds = predictionsFromResult(res);
  assert.equal(preds.length, 3);
  assert.equal(preds[0].callId, 'C1');
  assert.equal(preds[0].type, 'removed');
  assert.equal(preds[2].type, 'gray');
  const bp = predictionsFromBaseline(baselineAnalyze(sc('U21')));
  assert.equal(bp.length, 4);
  assert.ok(bp.every((p) => p.type === 'any'));
});

test('U21 — 에이전트가 Baseline 을 이긴다', () => {
  const s = sc('U21');
  const a = evaluate(predictionsFromResult(analyzeUpgrade(s, { rules: [] })), s.mustFlag);
  const b = evaluate(predictionsFromBaseline(baselineAnalyze(s)), s.mustFlag);
  assert.equal(a.tp, 2); assert.equal(a.fp, 1); assert.equal(a.fn, 0);
  assert.equal(b.tp, 2); assert.equal(b.fp, 2); assert.equal(b.fn, 0);
  assert.ok(a.f1 > b.f1);
});

test('U13 — ReactDOM.render 진짜 깨짐은 Baseline 도 잡는다', () => {
  const s = sc('U13');
  const a = evaluate(predictionsFromResult(analyzeUpgrade(s, { rules: [] })), s.mustFlag);
  const b = evaluate(predictionsFromBaseline(baselineAnalyze(s)), s.mustFlag);
  assert.equal(a.tp, 1);
  assert.equal(b.tp, 1);
  assert.equal(b.fp, 3);
});

test('U04 — Baseline 은 4건을 올려 오탐 3, 에이전트는 1건만 올려 오탐 0', () => {
  const s = sc('U04');
  const a = evaluate(predictionsFromResult(analyzeUpgrade(s, { rules: [] })), s.mustFlag);
  const b = evaluate(predictionsFromBaseline(baselineAnalyze(s)), s.mustFlag);
  assert.equal(a.tp, 1); assert.equal(a.fp, 0); assert.equal(a.fn, 0);
  assert.equal(b.tp, 1); assert.equal(b.fp, 3); assert.equal(b.fn, 0);
});
