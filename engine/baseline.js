// 단순 문자열 매칭 Baseline — "체인지로그의 BREAKING 줄에 내 코드가 쓰는 심볼 이름이 보이면 그 호출부를 의심으로 올린다"
// 흔한 첫 업그레이드 점검 봇이다. 문맥(주석·테스트·호환 래퍼·이미 새 API)을 가리지 못하고
// "이미 새 시그니처로 바꿔 쓴 호출"·"바뀐 부분을 쓰지 않는 호환 사용"도 의심으로 올리며(오탐),
// 체인지로그가 심볼 이름 대신 응답 모양·동작으로만 설명한 브레이킹은 놓친다(미탐).

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

const BREAK_LINE = /^\s*(BREAKING|REMOVED|DEPRECATED)\b/i;

/** 체인지로그에서 브레이킹· deprecated 만 적은 줄 */
export function baselineBreakingLines(upgrade) {
  const lines = upgrade && Array.isArray(upgrade.changelog) ? upgrade.changelog : [];
  return lines.map((l) => String(l).trim()).filter((l) => BREAK_LINE.test(l)).map((l) => l.toLowerCase());
}

export function baselineAnalyze(sc) {
  const t0 = now();
  const up = (sc && sc.upgrade) || {};
  const lines = baselineBreakingLines(up);
  const flags = [];
  for (const call of (sc && sc.calls) || []) {
    const sym = String(call.symbol || '').toLowerCase();
    const base = sym.split('.').pop();
    if (!base) continue;
    const hit = lines.find((l) => l.includes(sym) || l.includes(base));
    if (hit) {
      flags.push({
        callId: call.id,
        reason: 'symbol_named_in_changelog',
        text: `${call.symbol} — 체인지로그 줄에 이름이 보임 "${hit.slice(0, 64)}" (${call.file}:${call.line})`,
      });
    }
  }
  const t1 = now();
  return { flags, breakingLines: lines.length, latencyMs: Math.round((t1 - t0) * 100) / 100 };
}
