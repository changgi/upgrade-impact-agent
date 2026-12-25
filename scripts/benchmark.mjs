#!/usr/bin/env node
// 벤치마크 — 단순 문자열 매칭 Baseline vs 에이전트(기본 규칙) vs 에이전트(학습 규칙 후)
// 32개 "업그레이드 영향 분석" 시나리오 × REPEAT회 반복 실행으로 정밀도·재현율·F1·오알람률·지연 통계를 낸다.

import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENARIOS, LEARNING_EPISODES } from '../data/scenarios.js';
import { analyzeUpgrade } from '../engine/triage.js';
import { baselineAnalyze } from '../engine/baseline.js';
import { evaluate, predictionsFromResult, predictionsFromBaseline, round3 } from '../engine/evaluate.js';
import { learnFromEpisodes } from '../engine/policy.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
export const REPEAT = 7;

function stats(values) {
  const xs = values.slice().sort((a, b) => a - b);
  const n = xs.length;
  const sum = xs.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, n - 1));
  const p = (q) => xs[Math.min(n - 1, Math.max(0, Math.ceil(q * n) - 1))];
  return { n, mean: round3(mean), sd: round3(sd), min: round3(xs[0]), median: round3(p(0.5)), p95: round3(p(0.95)), max: round3(xs[n - 1]) };
}

/** 한 시스템(함수)을 코퍼스 전체에 repeat 회 돌려 집계 */
export function runSystem(name, analyzeFn, scenarios = SCENARIOS, repeat = REPEAT) {
  const perRun = [];
  let lastPerScenario = null;
  for (let r = 0; r < repeat; r++) {
    let tp = 0, fp = 0, fn = 0;
    const lat = [];
    const details = [];
    for (const sc of scenarios) {
      const out = analyzeFn(sc);
      const preds = out.preds;
      const ev = evaluate(preds, sc.mustFlag);
      tp += ev.tp; fp += ev.fp; fn += ev.fn;
      lat.push(out.latencyMs);
      details.push({
        id: sc.id, title: sc.title, category: sc.category,
        tp: ev.tp, fp: ev.fp, fn: ev.fn,
        falsePositives: ev.falsePositives.map((p) => ({ type: p.type, grayClass: p.grayClass || null, callId: p.callId, text: (p.text || '').slice(0, 120) })),
        misses: ev.misses.map((m) => ({ call: m.call, type: m.type, note: m.note || '' })),
        latencyMs: out.latencyMs,
      });
    }
    const precision = tp + fp ? tp / (tp + fp) : (tp === 0 ? 1 : 0);
    const recall = tp + fn ? tp / (tp + fn) : 1;
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
    perRun.push({ tp, fp, fn, precision, recall, f1, latencyMs: lat });
    lastPerScenario = details;
  }
  const avg = (k) => perRun.reduce((a, x) => a + x[k], 0) / perRun.length;
  const allLat = perRun.flatMap((r) => r.latencyMs);
  const scenariosWithFalseAlarm = lastPerScenario.filter((d) => d.fp > 0).length;
  return {
    name,
    runs: repeat,
    scenarios: scenarios.length,
    mustFlag: scenarios.reduce((a, s) => a + s.mustFlag.length, 0),
    tp: Math.round(avg('tp') * 100) / 100, fp: Math.round(avg('fp') * 100) / 100, fn: Math.round(avg('fn') * 100) / 100,
    precision: round3(avg('precision')), recall: round3(avg('recall')), f1: round3(avg('f1')),
    falseAlarmRate: round3(1 - avg('precision')),
    falseAlarmPerScenario: round3(avg('fp') / scenarios.length),
    scenariosWithFalseAlarm,
    latencyMs: stats(allLat),
    precisionRange: [round3(Math.min(...perRun.map((r) => r.precision))), round3(Math.max(...perRun.map((r) => r.precision)))],
    recallRange: [round3(Math.min(...perRun.map((r) => r.recall))), round3(Math.max(...perRun.map((r) => r.recall)))],
    f1Range: [round3(Math.min(...perRun.map((r) => r.f1))), round3(Math.max(...perRun.map((r) => r.f1)))],
    perRun: perRun.map((r) => ({ tp: r.tp, fp: r.fp, fn: r.fn, precision: round3(r.precision), recall: round3(r.recall), f1: round3(r.f1), meanLatencyMs: round3(r.latencyMs.reduce((a, b) => a + b, 0) / r.latencyMs.length) })),
    perScenario: lastPerScenario,
  };
}

export function runBenchmark({ repeat = REPEAT, verbose = false } = {}) {
  const learning = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  const activeRules = learning.activeRules;

  const baseline = runSystem('baseline', (sc) => {
    const out = baselineAnalyze(sc);
    return { preds: predictionsFromBaseline(out), latencyMs: out.latencyMs };
  }, SCENARIOS, repeat);

  const agentBase = runSystem('agent-base', (sc) => {
    const res = analyzeUpgrade(sc, { rules: [] });
    return { preds: predictionsFromResult(res), latencyMs: res.latencyMs };
  }, SCENARIOS, repeat);

  const agentLearned = runSystem('agent-learned', (sc) => {
    const res = analyzeUpgrade(sc, { rules: activeRules });
    return { preds: predictionsFromResult(res), latencyMs: res.latencyMs };
  }, SCENARIOS, repeat);

  // 코퍼스 구성 — 호출부 유형·조용히 통과·판단 갈림
  const byCallKind = {};
  let callsTotal = 0;
  let quietCalls = 0, grayAlerts = 0;
  for (const sc of SCENARIOS) {
    callsTotal += sc.calls.length;
    for (const l of sc.calls) byCallKind[l.kind || 'runtime'] = (byCallKind[l.kind || 'runtime'] || 0) + 1;
    const res = analyzeUpgrade(sc, { rules: [] });
    quietCalls += res.quies.length;
    grayAlerts += res.alerts.filter((f) => f.reasonType === 'gray').length;
  }
  const mustByType = {};
  for (const sc of SCENARIOS) for (const m of sc.mustFlag) mustByType[m.type] = (mustByType[m.type] || 0) + 1;
  const quietByClass = {};
  for (const sc of SCENARIOS) {
    const res = analyzeUpgrade(sc, { rules: [] });
    for (const f of res.quies) quietByClass[f.quietClass] = (quietByClass[f.quietClass] || 0) + 1;
  }

  const report = {
    generatedAt: new Date().toISOString(),
    corpus: {
      scenarios: SCENARIOS.length,
      mustFlag: SCENARIOS.reduce((a, s) => a + s.mustFlag.length, 0),
      calls: callsTotal,
      quietCalls,
      grayAlerts,
      byCategory: SCENARIOS.reduce((a, s) => { a[s.category] = (a[s.category] || 0) + 1; return a; }, {}),
      byCallKind,
      mustByType,
      quietByClass,
    },
    repeat,
    systems: { baseline, agentBase, agentLearned },
    learning: {
      episodes: LEARNING_EPISODES.map((e, i) => ({
        scenarioId: e.scenarioId, callId: (e.match && e.match.callId) || null, reasonCode: e.reasonCode, why: e.why,
        accepted: learning.log[i] ? learning.log[i].accepted : false,
        message: learning.log[i] ? learning.log[i].message : '',
        ruleId: learning.log[i] && learning.log[i].rule ? learning.log[i].rule.id : null,
        validation: learning.log[i] ? learning.log[i].validation : null,
      })),
      activeRules: activeRules.map((r) => ({ id: r.id, reasonCode: r.reasonCode, reasonText: r.reasonText, scope: r.scope })),
    },
  };

  if (verbose) {
    for (const sys of [baseline, agentBase, agentLearned]) {
      console.log(`\n== ${sys.name}: P ${sys.precision} · R ${sys.recall} · F1 ${sys.f1} · TP ${sys.tp} · FP ${sys.fp} · FN ${sys.fn} · lat median ${sys.latencyMs.median}ms p95 ${sys.latencyMs.p95}ms`);
      for (const d of sys.perScenario) {
        if (d.fp || d.fn) {
          console.log(`  ${d.id} FP${d.fp} FN${d.fn} — ${d.falsePositives.map((p) => `${p.type}/${p.grayClass || '-'}:${p.text.slice(0, 44)}`).join(' | ')} ${d.misses.map((m) => `MISS:${m.call}/${m.type}/${m.note}`).join(' | ')}`);
        }
      }
    }
    console.log('\n== learning');
    for (const l of report.learning.episodes) console.log(` ${l.scenarioId} ${l.reasonCode} accepted=${l.accepted} ${l.message}`);
  }
  return report;
}

if (process.argv[1] && process.argv[1].endsWith('benchmark.mjs')) {
  const verbose = process.argv.includes('--verbose');
  const gate = process.argv.includes('--gate');
  const noWrite = process.argv.includes('--no-write'); // 게이트·CI 는 재고 쓰지 않는다 — 커밋된 reports/ 와 문서 수치를 지킨다
  const report = runBenchmark({ verbose });
  if (!noWrite) {
    mkdirSync(join(ROOT, 'reports'), { recursive: true });
    writeFileSync(join(ROOT, 'reports', 'benchmark.json'), JSON.stringify(report, null, 2) + '\n');
    // 브라우저가 바로 불러올 수 있는 JS 모듈 사본
    writeFileSync(join(ROOT, 'reports', 'benchmark.js'), 'export const BENCHMARK = ' + JSON.stringify(report, null, 2) + ';\n');
  }
  console.log(`\nbenchmark repeat ${REPEAT}${noWrite ? ' (--no-write: reports/ 그대로)' : ' — wrote reports/benchmark.json'}`);

  if (gate) {
    const a = report.systems.agentLearned, b = report.systems.baseline, a0 = report.systems.agentBase;
    const checks = [
      ['agentLearned recall == 1', a.recall === 1],
      ['agentLearned precision >= 0.95', a.precision >= 0.95],
      ['agentLearned F1 > baseline F1 + 0.25', a.f1 > b.f1 + 0.25],
      ['agentLearned F1 > agentBase F1 (학습 효과)', a.f1 > a0.f1],
      ['baseline has misses (baseline < agent)', b.fn > 0],
      ['learning: 2 accepted, 1 blocked', report.learning.episodes.filter((e) => e.accepted).length === 2 && report.learning.episodes.filter((e) => !e.accepted).length === 1],
    ];
    let ok = true;
    for (const [name, pass] of checks) { console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`); if (!pass) ok = false; }
    process.exit(ok ? 0 : 1);
  }
}
