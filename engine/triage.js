// 업그레이드 지킴이 — 의존성·API 업그레이드 영향 분석 에이전트 핵심 (브라우저·Node 공용, 의존성 0)
// 업그레이드 1건(패키지 버전 변경 + 체인지로그)과 코드베이스 호출부 4건을 받아
// ① 실제로 깨지는 호출부(시그니처·반환 타입·예외·삭제·import 경로·기본값 동작 충돌)
// ② 조용히 통과시킬 호출부(내부 구현만 바뀐 마이너·패치 · 변경 대상 아닌 API · 주석 속 이름만 · 이미 새 API · 영향 없는 호환 사용 · 테스트 픽스처 · 호환 래퍼)
// ③ 판단이 갈리는 호출부(동적 호출 · 동작 변경의 영향 불확실 · deprecated 경고 전용)
// 를 가르고, 상태 머신 파이프라인의 판단 과정을 trace 로 남긴다.
// 알림에는 최소 안전 패치(전/후)와 검증 테스트를 붙이지만, 적용은 사람 승인(HITL) 뒤에만 한다.

import { nfc, squeeze, symbolEq, loc, clip } from './text.js';
import {
  REASON_LABELS, QUIET_LABELS, GRAY_LABELS, GRAY_REASONS, QUIET_REASONS,
} from './lexicon.js';

export const VERSION = '1.0.0';

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const round = (x) => Math.round(x * 100) / 100;

// ───────────────────────────── 상태 머신 ─────────────────────────────
// 호출부 하나가 거치는 상태 전이. 파이프라인은 이 표에 있는 전이만 허용한다.

export const STATE_MACHINE = {
  initial: 'ingested',
  states: ['ingested', 'normalized', 'parsed', 'matched', 'signalized', 'scored', 'triaged', 'policy_checked', 'alert_pending', 'closed', 'approved', 'rejected'],
  transitions: {
    ingested: ['normalized'],
    normalized: ['parsed'],
    parsed: ['matched'],
    matched: ['signalized'],
    signalized: ['scored'],
    scored: ['triaged'],
    triaged: ['policy_checked'],
    policy_checked: ['alert_pending', 'closed'],
    alert_pending: ['approved', 'rejected'],
    closed: [],
    approved: [],
    rejected: [],
  },
};

function walkStates(steps) {
  let cur = STATE_MACHINE.initial;
  const path = [cur];
  for (const next of steps) {
    const allowed = STATE_MACHINE.transitions[cur] || [];
    if (!allowed.includes(next)) throw new Error(`invalid state transition ${cur} → ${next}`);
    cur = next;
    path.push(cur);
  }
  return path;
}

// ───────────────────────────── 런북 규칙표 ─────────────────────────────

export const RUNBOOK = [
  { id: 'Q1', kind: 'quiet', quietClass: 'minor_no_break', name: '내부 구현만 바뀐 마이너·패치', when: '체인지로그에 브레이킹 체인지가 없고 내부 구현·수정만 있음' },
  { id: 'Q2', kind: 'quiet', quietClass: 'unused_api', name: '변경 대상 아닌 API', when: '브레이킹 체인지는 있지만 이 호출부가 쓰는 심볼은 변경 대상이 아님' },
  { id: 'Q3', kind: 'quiet', quietClass: 'comment_only', name: '주석·문서 속 이름만', when: '실행 코드가 아니라 주석·docstring 에만 이름이 등장' },
  { id: 'Q4', kind: 'quiet', quietClass: 'already_new', name: '이미 새 API 사용', when: '코드가 이미 새 API·새 시그니처로 쓰여 있음' },
  { id: 'Q5', kind: 'quiet', quietClass: 'compatible_usage', name: '영향 없는 호환 사용', when: '바뀐 인자·필드를 쓰지 않는 호환 사용이라 시그니처·반환과 충돌하지 않음' },
  { id: 'Q6', kind: 'quiet', quietClass: 'test_fixture', name: '테스트 픽스처·더미', when: '테스트 픽스처·더미에서만 부르는 호출' },
  { id: 'Q7', kind: 'quiet', quietClass: 'wrapper_handled', name: '호환 래퍼가 처리', when: '호환 래퍼가 두 버전을 모두 처리하는 안쪽 호출' },
  { id: 'W1', kind: 'alert', reasonType: 'signature', name: '시그니처 변경', when: '바뀐 인자·새 필수 인자와 호출부 인자가 충돌' },
  { id: 'W2', kind: 'alert', reasonType: 'return_type', name: '반환 타입·응답 구조 변경', when: '반환값이 Promise·다른 필드로 바뀌어 호출부가 읽는 필드·동기 접근이 깨짐' },
  { id: 'W3', kind: 'alert', reasonType: 'exception', name: '예외 타입·이름 변경', when: '잡거나 던지는 예외 이름이 옮겨지거나 사라져 except 가 못 잡음' },
  { id: 'W4', kind: 'alert', reasonType: 'removed', name: '삭제·이름 변경된 API', when: '제거·이름 변경된 API 를 호출' },
  { id: 'W5', kind: 'alert', reasonType: 'import_path', name: 'import 경로·이름 변경', when: 'import 경로가 바뀐 API 를 예전 경로에서 가져옴' },
  { id: 'W6', kind: 'alert', reasonType: 'behavior', name: '기본값·동작 변경', when: '바뀐 기본값·동작에 호출부가 기대고 있음' },
  { id: 'G1', kind: 'gray', reasonType: 'gray', name: '판단 갈림', when: '동적 호출·동작 변경 영향 불확실·deprecated 경고 전용 — 사람이 정함' },
];

const ALERT_RUNBOOK = {
  signature: 'W1', return_type: 'W2', exception: 'W3', removed: 'W4', import_path: 'W5', behavior: 'W6',
};

const ALERT_HIGH = new Set(['signature', 'return_type', 'exception', 'removed', 'import_path']);

// ───────────────────────────── 정규화 ─────────────────────────────

export function normalizeCall(cl, i) {
  return {
    id: cl.id || `C${i + 1}`,
    file: nfc(cl.file || ''),
    line: cl.line == null ? null : Number(cl.line),
    symbol: nfc(cl.symbol || ''),
    kind: cl.kind || 'runtime',
    snippet: nfc(cl.snippet || ''),
    fixed: nfc(cl.fixed || ''),
    note: nfc(cl.note || ''),
    args: Array.isArray(cl.args) ? cl.args.map((a) => nfc(a)) : [],
    accesses: Array.isArray(cl.accesses) ? cl.accesses.map((a) => nfc(a)) : [],
    catches: nfc(cl.catches || ''),
    awaited: cl.awaited === true,
    alreadyNew: cl.alreadyNew === true,
    dependsOnDefault: typeof cl.dependsOnDefault === 'boolean' ? cl.dependsOnDefault : undefined,
  };
}

export function normalizeChange(ch, i) {
  return {
    id: ch.id || `CH-${i + 1}`,
    type: ch.type || 'removed',
    symbol: nfc(ch.symbol || ''),
    old: nfc(ch.old || ''),
    new: nfc(ch.new || ''),
    detail: nfc(ch.detail || ''),
    fix: nfc(ch.fix || ''),
    verifyTest: nfc(ch.verifyTest || ''),
    severity: ch.severity === 'warning' ? 'warning' : 'breaking',
    requiredArgs: Array.isArray(ch.requiredArgs) ? ch.requiredArgs.map((a) => nfc(a)) : [],
    removedArgs: Array.isArray(ch.removedArgs) ? ch.removedArgs.map((a) => nfc(a)) : [],
    renamedArgs: Array.isArray(ch.renamedArgs) ? ch.renamedArgs.map((r) => ({ from: nfc(r.from || ''), to: nfc(r.to || '') })) : [],
    removedFields: Array.isArray(ch.removedFields) ? ch.removedFields.map((a) => nfc(a)) : [],
    keptFields: Array.isArray(ch.keptFields) ? ch.keptFields.map((a) => nfc(a)) : [],
    oldName: nfc(ch.oldName || ''),
    newName: nfc(ch.newName || ''),
    asyncNow: ch.asyncNow === true,
    defaultChanged: ch.defaultChanged === true,
    aliases: Array.isArray(ch.aliases) ? ch.aliases.map((a) => nfc(a)) : [],
  };
}

// ───────────────────────────── 신호 추출 ─────────────────────────────
// 업그레이드의 브레이킹 체인지와 호출부를 심볼로 맞대고, 인자·필드·예외 이름을 구조로 비교한다.

export function deriveSignals(sc, call, index) {
  const up = (sc && sc.upgrade) || {};
  const changes = Array.isArray(up.changes) ? up.changes : [];
  const breaking = changes.filter((ch) => ch.severity !== 'warning');
  const matchedChange = changes.find((ch) => symbolEq(ch.symbol, call.symbol)
    || (ch.aliases || []).some((a) => symbolEq(a, call.symbol))) || null;
  const deprecation = !!(matchedChange && matchedChange.severity === 'warning');
  const breakingMatch = !!(matchedChange && matchedChange.severity !== 'warning');

  let conflict = false;
  let compatible = false;
  let conflictReason = '';
  let compatReason = '';
  let missingRequired = [];
  let hitRemovedArgs = [];
  let hitRemovedFields = [];
  let hitRenamed = null;

  if (breakingMatch) {
    const ch = matchedChange;
    if (ch.type === 'signature') {
      const args = call.args || [];
      hitRenamed = (ch.renamedArgs || []).find((r) => args.includes(r.from)) || null;
      hitRemovedArgs = (ch.removedArgs || []).filter((a) => args.includes(a));
      missingRequired = (ch.requiredArgs || []).filter((a) => !args.includes(a));
      if (hitRenamed) {
        conflict = true;
        conflictReason = `바뀐 인자 ${hitRenamed.from} → ${hitRenamed.to} 를 예전 이름으로 넘깁니다`;
      } else if (hitRemovedArgs.length) {
        conflict = true;
        conflictReason = `삭제된 인자 ${hitRemovedArgs.join(', ')} 를 넘깁니다`;
      } else if (missingRequired.length) {
        conflict = true;
        conflictReason = `새 필수 인자 ${missingRequired.join(', ')} 가 빠졌습니다`;
      } else if (args.length || (ch.requiredArgs || []).length === 0) {
        compatible = true;
        compatReason = args.length ? `넘기는 인자(${args.join(', ')})는 바뀐 인자와 겹치지 않습니다` : '바뀐 인자를 쓰지 않는 호출입니다';
      }
    } else if (ch.type === 'return_type') {
      if (ch.asyncNow) {
        conflict = call.awaited !== true;
        if (conflict) conflictReason = 'await 없이 동기 값처럼 사용합니다 — 이제 Promise 를 반환합니다';
        else { compatible = true; compatReason = '이미 await 로 Promise 를 받고 있습니다'; }
      } else {
        const acc = call.accesses || [];
        hitRemovedFields = (ch.removedFields || []).filter((f) => acc.includes(f));
        if (hitRemovedFields.length) {
          conflict = true;
          conflictReason = `삭제된 필드 ${hitRemovedFields.join(', ')} 를 읽습니다`;
        } else if (acc.length) {
          compatible = true;
          compatReason = `읽는 필드(${acc.join(', ')})는 바뀐 필드가 아니라 그대로 남아 있습니다`;
        } else {
          compatible = true;
          compatReason = '반환값의 바뀐 부분을 쓰지 않습니다';
        }
      }
    } else if (ch.type === 'exception') {
      const oldName = ch.oldName || ch.symbol;
      const caught = squeeze(call.catches || '');
      if (caught && (caught === squeeze(oldName) || caught === squeeze(ch.symbol))) {
        conflict = true;
        conflictReason = `예전 예외 이름 ${call.catches} 를 잡습니다 — ${ch.newName || ch.new || '새 이름'} 로 옮겨져 못 잡습니다`;
      } else if (caught) {
        compatible = true;
        compatReason = `잡는 예외(${call.catches})가 바뀐 예외의 상위·새 예외라 계속 잡습니다`;
      } else {
        conflict = true;
        conflictReason = '예외 처리가 없어 바뀐 예외 타입을 잡지 못합니다';
      }
    } else if (ch.type === 'removed' || ch.type === 'import_path') {
      conflict = true;
      conflictReason = ch.type === 'removed'
        ? '제거·이름 변경된 API 를 그대로 호출합니다'
        : 'import 경로가 바뀐 API 를 예전 경로에서 가져옵니다';
    } else if (ch.type === 'behavior') {
      if (call.dependsOnDefault === true) {
        conflict = true;
        conflictReason = '바뀐 기본값·동작에 호출부가 기대고 있습니다';
      } else if (call.dependsOnDefault === false) {
        compatible = true;
        compatReason = '바뀐 기본값에 기대지 않고 명시적으로 지정했습니다';
      }
    }
  }

  return {
    matchedChange, breakingMatch, deprecation, breaking,
    hasBreaking: breaking.length > 0,
    hasAnyChange: changes.length > 0,
    conflict, compatible, conflictReason, compatReason,
    missingRequired, hitRemovedArgs, hitRemovedFields, hitRenamed,
  };
}

// ───────────────────────────── 호출부 분류 ─────────────────────────────

/**
 * 호출부 하나를 런북(Q1..Q7 → W1..W6 → G1)에 태워 disposition·분류·설명을 정한다.
 * @returns {{disposition:'quiet'|'alert', reasonType:string|null, quietClass:string|null, grayClass:string|null, runbookId:string, confidence:string|null, detail:string, title:string}}
 */
export function classifyCall(sc, call, index, sig) {
  const s = sig || deriveSignals(sc, call, index);
  const ch = s.matchedChange;
  const up = sc.upgrade || {};

  const A = (reasonType, runbookId, detail, title) => ({
    disposition: 'alert', reasonType, quietClass: null, grayClass: null, runbookId, confidence: 'high', detail, title: title || call.symbol,
  });
  const G = (grayClass, detail) => ({
    disposition: 'alert', reasonType: 'gray', quietClass: null, grayClass, runbookId: 'G1', confidence: 'low', detail,
    title: `${call.symbol} — ${GRAY_LABELS[grayClass] || grayClass}`,
  });
  const Q = (quietClass, runbookId, detail) => ({
    disposition: 'quiet', reasonType: null, quietClass, grayClass: null, runbookId, confidence: null, detail, title: call.symbol,
  });

  // 1) 주석·문서 속 이름만
  if (call.kind === 'comment') {
    return Q('comment_only', 'Q3', `주석·문서에만 "${call.symbol}" 이름이 등장합니다 — 실행 코드가 아닙니다`);
  }

  // 2) 이 호출부가 쓰는 심볼에 대한 체인지가 없음
  if (!ch) {
    if (!s.hasBreaking) {
      return Q('minor_no_break', 'Q1', `${up.package || '패키지'} ${up.from || ''} → ${up.to || ''} 는 브레이킹 체인지가 없는 내부 구현·수정뿐입니다`);
    }
    return Q('unused_api', 'Q2', `브레이킹 체인지는 있지만 이 호출부가 쓰는 "${call.symbol}" API 는 변경 대상이 아닙니다`);
  }

  // 3) deprecated 경고 전용 — 아직 동작하지만 경고만 냄
  if (s.deprecation) {
    return G('deprecation_warning', `"${call.symbol}" 은 아직 동작하지만 deprecated 경고만 냅니다 — ${ch.detail}`);
  }

  // 4) 이미 새 API·새 시그니처
  if (call.alreadyNew) {
    return Q('already_new', 'Q4', `이미 새 API·새 시그니처로 쓰고 있습니다 (${clip(ch.new, 80)})`);
  }

  // 5) 실행 문맥 — 동적 호출 / 테스트 픽스처 / 호환 래퍼
  if (call.kind === 'dynamic') {
    return G('dynamic_call', `getattr·eval 같은 동적 호출로 "${call.symbol}" 을 찾습니다 — 정적으로 시그니처를 확정할 수 없어 사람이 확인합니다`);
  }
  if (call.kind === 'test') {
    return Q('test_fixture', 'Q6', `테스트 픽스처·더미에서만 부르는 "${call.symbol}" 입니다 — 운영 런타임 경로가 아닙니다`);
  }
  if (call.kind === 'wrapper') {
    return Q('wrapper_handled', 'Q7', `호환 래퍼가 두 버전을 모두 처리하는 안쪽 호출입니다${call.note ? ` — ${call.note}` : ''}`);
  }
  if (call.kind === 'typing') {
    return G('transitive', `타입 힌트·전이 타입에만 등장하는 "${call.symbol}" 입니다 — 런타임 호출인지 사람이 확인합니다`);
  }

  // 6) 동작 변경인데 이 호출부가 기본값에 기대는지 코드만으로 단정할 수 없음
  if (ch.type === 'behavior' && call.dependsOnDefault === undefined) {
    return G('optional_behavior', `"${call.symbol}" 의 기본값·동작이 바뀌었지만 이 호출부가 그 기본값에 기대는지는 코드만으로 단정하기 어렵습니다 — 사람이 확인합니다`);
  }

  // 7) 영향 없는 호환 사용
  if (s.compatible) {
    return Q('compatible_usage', 'Q5', `${s.compatReason}`);
  }

  // 8) 실제 충돌 — 알림
  const reasonType = ch.type;
  const runbookId = ALERT_RUNBOOK[reasonType] || 'W4';
  const where = loc(call.file, call.line);
  return A(reasonType, runbookId,
    `${where} 호출부가 ${up.package || '패키지'} ${up.to || ''} 의 "${ch.symbol}" 변경과 충돌합니다 — ${s.conflictReason || ch.detail}`,
    `${call.symbol} — ${REASON_LABELS[reasonType] || reasonType} (${call.file}:${call.line})`);
}

export function priorityOf(sc, call, sig, cls) {
  const reasons = [];
  let level = 'low';
  if (cls.disposition === 'alert' && cls.reasonType !== 'gray') {
    level = ALERT_HIGH.has(cls.reasonType) ? 'high' : 'medium';
    reasons.push(`${REASON_LABELS[cls.reasonType] || cls.reasonType} — ${cls.confidence === 'high' ? '런타임 충돌' : '확인 필요'}`);
  } else if (cls.reasonType === 'gray') {
    reasons.push(GRAY_LABELS[cls.grayClass] || cls.grayClass);
  } else {
    reasons.push(QUIET_LABELS[cls.quietClass] || cls.quietClass);
  }
  return { level, reasons };
}

// ───────────────────────────── 최소 안전 패치 제안 ─────────────────────────────

/** 승인하면 손으로 적용할 최소 패치(전/후)와 검증 테스트를 만든다 — 자동 수정은 하지 않는다 */
export function buildPatch(f, sc) {
  const ch = f.evidence.change;
  const call = f.evidence.call;
  if (!ch) return null;
  const after = call.fixed || ch.new || call.snippet;
  const changed = after !== call.snippet;
  return {
    file: call.file,
    line: call.line,
    before: call.snippet,
    after,
    changed,
    note: ch.fix || ch.detail,
    verify: ch.verifyTest || '관련 단위 시험 재실행',
    tentative: f.reasonType === 'gray',
  };
}

// ───────────────────────────── 규칙 매칭 ─────────────────────────────

export function ruleMatches(rule, finding, scenarioId) {
  const s = rule.scope || {};
  if (s.scenarioId && s.scenarioId !== scenarioId) return false;
  if (s.reasonType && s.reasonType !== finding.reasonType) return false;
  if (s.grayClass && s.grayClass !== (finding.grayClass || null)) return false;
  if (s.callId && s.callId !== finding.callId) return false;
  if (s.quoteSq && squeeze(finding.quote || '') !== s.quoteSq) return false;
  return true;
}

// ───────────────────────────── 메인 ─────────────────────────────

export function analyzeUpgrade(input, opts = {}) {
  const started = now();
  const src = input || {};
  const id = src.id || 'adhoc';
  const title = src.title || '';
  const repo = nfc(src.repo || '');
  const upgradeRaw = src.upgrade || {};
  const rules = (opts.rules || []).filter((r) => r && r.status !== 'blocked');
  const trace = [];
  let seq = 0;
  const step = (tool, label, detail, data, ms) => {
    trace.push({ seq: ++seq, tool, label, detail, data, ms: round(ms || 0) });
  };

  // 1) 업그레이드·코드베이스 정규화
  const t = now();
  const upgrade = {
    package: nfc(upgradeRaw.package || ''),
    from: nfc(upgradeRaw.from || ''),
    to: nfc(upgradeRaw.to || ''),
    bump: upgradeRaw.bump || 'minor',
    summary: nfc(upgradeRaw.summary || ''),
    changelog: (Array.isArray(upgradeRaw.changelog) ? upgradeRaw.changelog : []).map(nfc),
    changes: (Array.isArray(upgradeRaw.changes) ? upgradeRaw.changes : []).map(normalizeChange),
  };
  const calls = (Array.isArray(src.calls) ? src.calls : []).map(normalizeCall);
  const sc = { id, title, repo, upgrade, calls, mustFlag: src.mustFlag || [] };
  const fileCount = new Set(calls.map((c) => c.file)).size;
  {
    const byKind = {};
    calls.forEach((c) => { byKind[c.kind] = (byKind[c.kind] || 0) + 1; });
    step('normalize_upgrade', '업그레이드·코드베이스 정규화',
      `${upgrade.package} ${upgrade.from} → ${upgrade.to} (${upgrade.bump}) · ${repo || '코드베이스'} · 호출부 ${calls.length}건 / 파일 ${fileCount}개${upgrade.summary ? ` — ${upgrade.summary}` : ''}`,
      {
        package: upgrade.package, from: upgrade.from, to: upgrade.to, bump: upgrade.bump, repo, summary: upgrade.summary,
        changelogLines: upgrade.changelog.length, files: fileCount, byKind,
        calls: calls.map((c) => ({ id: c.id, file: c.file, line: c.line, symbol: c.symbol, kind: c.kind })),
      }, now() - t);
  }

  // 2) 체인지로그 → 브레이킹 체인지 파싱
  {
    const t2 = now();
    const byType = {};
    upgrade.changes.forEach((ch) => { byType[ch.type] = (byType[ch.type] || 0) + 1; });
    const warning = upgrade.changes.filter((ch) => ch.severity === 'warning').length;
    step('parse_changelog', '체인지로그 → 체인지 파싱',
      `체인지로그 ${upgrade.changelog.length}줄 → 체인지 ${upgrade.changes.length}건 (브레이킹 ${upgrade.changes.length - warning} · deprecated 경고 ${warning}) — ${Object.entries(byType).map(([k, v]) => `${REASON_LABELS[k] || k} ${v}`).join(' · ') || '브레이킹 없음'}`,
      {
        summary: upgrade.summary, changelog: upgrade.changelog,
        changes: upgrade.changes.map((ch) => ({
          id: ch.id, type: ch.type, symbol: ch.symbol, severity: ch.severity, old: ch.old, new: ch.new,
          detail: ch.detail, requiredArgs: ch.requiredArgs, removedArgs: ch.removedArgs, removedFields: ch.removedFields,
          asyncNow: ch.asyncNow, defaultChanged: ch.defaultChanged,
        })),
        byType, breaking: upgrade.changes.length - warning, warning,
      }, now() - t2);
  }

  // 3) 호출부 ↔ 체인지 심볼 매칭
  const signals = calls.map((call, i) => deriveSignals(sc, call, i));
  {
    const t3 = now();
    const rows = calls.map((call, i) => {
      const s = signals[i];
      const ch = s.matchedChange;
      return {
        callId: call.id, symbol: call.symbol, kind: call.kind, where: loc(call.file, call.line),
        how: ch ? (s.deprecation ? 'deprecation' : 'breaking') : 'none',
        changeId: ch ? ch.id : null, type: ch ? ch.type : null,
      };
    });
    const c = { breaking: 0, deprecation: 0, none: 0 };
    rows.forEach((r) => { c[r.how] = (c[r.how] || 0) + 1; });
    step('match_calls', '호출부 ↔ 체인지 심볼 매칭',
      `호출부 ${calls.length}건 중 브레이킹 체인지와 심볼 일치 ${c.breaking} · deprecated 경고 일치 ${c.deprecation} · 변경 대상 아님 ${c.none}`,
      { matches: rows }, now() - t3);
  }

  // 4) 호출부별 시그니처·반환·예외·문맥 신호 추출
  {
    const t4 = now();
    const count = (k) => signals.filter((s) => s[k]).length;
    const rows = calls.map((call, i) => {
      const s = signals[i];
      return {
        callId: call.id, symbol: call.symbol, kind: call.kind,
        matchedChange: s.matchedChange ? s.matchedChange.id : null,
        conflict: s.conflict, compatible: s.compatible,
        missingRequired: s.missingRequired, hitRemovedArgs: s.hitRemovedArgs, hitRemovedFields: s.hitRemovedFields,
        hitRenamed: s.hitRenamed ? `${s.hitRenamed.from} → ${s.hitRenamed.to}` : null,
        alreadyNew: call.alreadyNew, awaited: call.awaited,
        dependsOnDefault: call.dependsOnDefault === undefined ? 'unknown' : call.dependsOnDefault,
        dynamic: call.kind === 'dynamic', test: call.kind === 'test', wrapper: call.kind === 'wrapper', comment: call.kind === 'comment',
        deprecation: s.deprecation, conflictReason: s.conflictReason || null, compatReason: s.compatReason || null,
      };
    });
    step('extract_signals', '호출부 신호 추출',
      `충돌 ${count('conflict')} · 호환 사용 ${count('compatible')} · 이미 새 API ${calls.filter((x) => x.alreadyNew).length} · 주석 ${calls.filter((x) => x.kind === 'comment').length} · 동적 ${calls.filter((x) => x.kind === 'dynamic').length} · 테스트 ${calls.filter((x) => x.kind === 'test').length} · 래퍼 ${calls.filter((x) => x.kind === 'wrapper').length} · deprecated 경고 ${count('deprecation')}`,
      { signals: rows }, now() - t4);
  }

  // 5) 영향 심각도 평가
  {
    const t5 = now();
    const rows = calls.map((call, i) => {
      const s = signals[i];
      const level = !s.matchedChange ? 'none' : s.conflict ? (ALERT_HIGH.has(s.matchedChange.type) ? 'high' : 'medium') : 'none';
      return {
        callId: call.id, symbol: call.symbol, level,
        conflict: s.conflict, changed: s.matchedChange ? s.matchedChange.type : null,
        reason: s.conflict ? s.conflictReason : (s.compatible ? s.compatReason : null),
      };
    });
    const c = { high: 0, medium: 0, none: 0 };
    rows.forEach((r) => { c[r.level] = (c[r.level] || 0) + 1; });
    step('assess_impact', '영향 심각도 평가',
      `런타임 충돌 ${c.high + c.medium}건 (높음 ${c.high} · 중간 ${c.medium}) · 충돌 없음 ${c.none}건 — "${upgrade.package}" ${upgrade.from} → ${upgrade.to} 영향 범위 평가`,
      { levels: c, calls: rows }, now() - t5);
  }

  // 6) 런북 매칭 → 7) Quiet vs Alert 분류
  const clsByCall = calls.map((call, i) => classifyCall(sc, call, i, signals[i]));
  const findings = [];
  let findingSeq = 0;
  {
    const t6 = now();
    const hits = [];
    calls.forEach((call, i) => {
      const cls = clsByCall[i];
      const s = signals[i];
      const isAlert = cls.disposition === 'alert';
      const path = walkStates(['normalized', 'parsed', 'matched', 'signalized', 'scored', 'triaged', 'policy_checked', isAlert ? 'alert_pending' : 'closed']);
      const pri = priorityOf(sc, call, s, cls);
      const ch = s.matchedChange;
      const f = {
        id: `F-${String(++findingSeq).padStart(2, '0')}`,
        callId: call.id,
        file: call.file,
        line: call.line,
        symbol: call.symbol,
        kind: call.kind,
        reasonType: isAlert ? cls.reasonType : null,
        grayClass: isAlert && cls.reasonType === 'gray' ? cls.grayClass : null,
        quietClass: isAlert ? null : cls.quietClass,
        runbookId: cls.runbookId,
        disposition: cls.disposition,
        confidence: cls.confidence,
        hitl: isAlert,
        decision: isAlert ? 'pending' : null,
        ruleId: null,
        quietReason: isAlert ? null : (QUIET_REASONS[cls.quietClass] || cls.quietClass),
        title: cls.title,
        detail: cls.detail,
        quote: `${call.symbol} @ ${call.file}:${call.line}`,
        patch: null,
        priority: pri,
        evidence: {
          upgrade: { package: upgrade.package, from: upgrade.from, to: upgrade.to, bump: upgrade.bump, summary: upgrade.summary },
          change: ch ? {
            id: ch.id, type: ch.type, severity: ch.severity, symbol: ch.symbol, old: ch.old, new: ch.new,
            detail: ch.detail, fix: ch.fix, verifyTest: ch.verifyTest,
            requiredArgs: ch.requiredArgs, removedArgs: ch.removedArgs, removedFields: ch.removedFields,
            oldName: ch.oldName, newName: ch.newName, asyncNow: ch.asyncNow, defaultChanged: ch.defaultChanged,
          } : null,
          call: {
            id: call.id, file: call.file, line: call.line, symbol: call.symbol, kind: call.kind,
            snippet: call.snippet, fixed: call.fixed, note: call.note, args: call.args, accesses: call.accesses,
            catches: call.catches, awaited: call.awaited, alreadyNew: call.alreadyNew,
            dependsOnDefault: call.dependsOnDefault === undefined ? null : call.dependsOnDefault,
          },
          signals: {
            conflict: s.conflict, compatible: s.compatible,
            missingRequired: s.missingRequired, hitRemovedArgs: s.hitRemovedArgs, hitRemovedFields: s.hitRemovedFields,
            hitRenamed: s.hitRenamed, deprecation: s.deprecation,
            conflictReason: s.conflictReason || null, compatReason: s.compatReason || null,
            hasBreaking: s.hasBreaking,
          },
        },
        states: path,
        state: path[path.length - 1],
      };
      if (isAlert && ch) f.patch = buildPatch(f, sc);
      findings.push(f);
      hits.push({ callId: call.id, ruleId: cls.runbookId, disposition: cls.disposition, reasonType: f.reasonType, quietClass: f.quietClass, grayClass: f.grayClass });
    });
    const rc = {};
    hits.forEach((h) => { rc[h.ruleId] = (rc[h.ruleId] || 0) + 1; });
    step('match_runbook', '런북 규칙 매칭',
      `런북 ${RUNBOOK.length}종 중 ${Object.keys(rc).length}종 적중 — ${Object.entries(rc).map(([k, v]) => `${k} ${v}`).join(' · ') || '없음'}`,
      { hits, runbook: RUNBOOK.map((r) => ({ id: r.id, name: r.name, kind: r.kind })) }, now() - t6);
  }
  {
    const t7 = now();
    const alerts = findings.filter((f) => f.disposition === 'alert');
    const quies = findings.filter((f) => f.disposition === 'quiet');
    const byReason = {};
    alerts.forEach((f) => { byReason[f.reasonType] = (byReason[f.reasonType] || 0) + 1; });
    const byQuiet = {};
    quies.forEach((f) => { byQuiet[f.quietClass] = (byQuiet[f.quietClass] || 0) + 1; });
    step('classify_impact', 'Quiet vs Alert 분류',
      `알림 후보 ${alerts.length}건(높은 확신 ${alerts.filter((f) => f.confidence === 'high').length} · 판단 갈림 ${alerts.filter((f) => f.reasonType === 'gray').length}) · 조용히 통과 ${quies.length}건(${Object.entries(byQuiet).map(([k, v]) => `${QUIET_LABELS[k] || k} ${v}`).join(' · ') || '없음'})`,
      {
        alerts: alerts.map((f) => ({ id: f.id, callId: f.callId, symbol: f.symbol, reasonType: f.reasonType, grayClass: f.grayClass, runbookId: f.runbookId, where: loc(f.file, f.line) })),
        quiet: quies.map((f) => ({ id: f.id, callId: f.callId, symbol: f.symbol, quietClass: f.quietClass, runbookId: f.runbookId })),
        byReason, byQuiet,
      }, now() - t7);
  }

  // 8) 학습 규칙 적용
  {
    const t8 = now();
    const hits = [];
    for (const f of findings) {
      if (f.disposition !== 'alert') continue;
      for (const rule of rules) {
        if (!ruleMatches(rule, f, id)) continue;
        f.disposition = 'quiet';
        f.ruleId = rule.id;
        f.hitl = false;
        f.decision = null;
        f.confidence = null;
        f.quietReason = `학습 규칙 ${rule.id} — ${rule.reasonText}`;
        f.state = 'closed';
        f.states = walkStates(['normalized', 'parsed', 'matched', 'signalized', 'scored', 'triaged', 'policy_checked', 'closed']);
        hits.push({ findingId: f.id, callId: f.callId, ruleId: rule.id, reason: rule.reasonText, symbol: f.symbol });
        break;
      }
    }
    const quietN = findings.filter((f) => f.disposition === 'quiet').length;
    step('apply_policy', '학습 규칙 적용',
      `활성 규칙 ${rules.length}건 중 적용 ${hits.length}건 — 조용히 ${quietN} · 남은 알림 ${findings.length - quietN}`,
      { activeRules: rules.map((r) => ({ id: r.id, reason: r.reasonText, scope: r.scope })), hits }, now() - t8);
  }

  // 9) HITL 승인 요청 — 패치 제안과 검증 테스트를 붙여 사람에게
  const alerts = findings.filter((f) => f.disposition === 'alert');
  const quies = findings.filter((f) => f.disposition === 'quiet');
  {
    const t9 = now();
    const gray = alerts.filter((f) => f.reasonType === 'gray').length;
    const patchable = alerts.filter((f) => f.patch && f.patch.changed).length;
    step('escalate_hitl', '사람 승인 요청(HITL)',
      alerts.length
        ? `최소 안전 패치 승인 요청 ${alerts.length}건 (높은 확신 ${alerts.length - gray} · 판단 갈림 ${gray} · 전/후 패치 제시 ${patchable})`
        : '알림 없음 — 안전한 업그레이드',
      {
        pending: alerts.map((f) => ({
          id: f.id, callId: f.callId, symbol: f.symbol, title: f.title, reasonType: f.reasonType,
          confidence: f.confidence, where: loc(f.file, f.line), patch: f.patch,
        })),
        closed: quies.map((f) => ({ id: f.id, callId: f.callId, quietClass: f.quietClass })),
        patchesApply: '자동 수정 없음 — 사람이 "패치 승인"을 누른 호출부만 적용 목록에 담긴다',
      }, now() - t9);
  }

  const totalMs = now() - started;
  return {
    version: VERSION,
    scenarioId: id,
    title,
    repo,
    package: upgrade.package,
    from: upgrade.from,
    to: upgrade.to,
    bump: upgrade.bump,
    findings,
    alerts,
    quies,
    summary: {
      calls: calls.length,
      alerts: alerts.length,
      urgent: alerts.filter((f) => f.reasonType !== 'gray').length,
      gray: alerts.filter((f) => f.reasonType === 'gray').length,
      closed: quies.length,
      rulesApplied: findings.filter((f) => f.ruleId).length,
      patchable: alerts.filter((f) => f.patch && f.patch.changed).length,
    },
    trace,
    latencyMs: round(totalMs),
  };
}

export { REASON_LABELS, QUIET_LABELS, GRAY_LABELS, GRAY_REASONS };
