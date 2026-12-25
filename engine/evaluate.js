// 채점 — 예측(알림)과 정답(mustFlag)을 맞춰 정밀도·재현율·오탐을 센다.
// 오알람률(불필요한 알림률) = 오탐 / 전체 알림.

export function findingText(f) {
  return [f.title, f.symbol, f.detail].filter(Boolean).join(' ');
}

export function predictionsFromResult(result) {
  return (result.alerts || []).map((f) => ({
    id: f.id, callId: f.callId, type: f.reasonType, grayClass: f.grayClass || null,
    text: findingText(f),
  }));
}

export function predictionsFromBaseline(base) {
  return (base.flags || []).map((w, i) => ({
    id: 'B' + (i + 1), callId: w.callId, type: 'any', text: w.text || '',
  }));
}

function matches(pred, mc) {
  if (pred.callId !== mc.call) return false;
  if (pred.type === 'any') return true;
  return pred.type === mc.type;
}

/** @returns {{tp:number, fp:number, fn:number, precision:number, recall:number, f1:number, falseAlarmRate:number, matches:Array, falsePositives:Array, misses:Array}} */
export function evaluate(predictions, truth) {
  const mustFlag = truth || [];
  const usedPred = new Set();
  const matched = [];
  for (const mc of mustFlag) {
    const idx = predictions.findIndex((p, i) => !usedPred.has(i) && matches(p, mc));
    if (idx >= 0) { usedPred.add(idx); matched.push({ mc, pred: predictions[idx] }); }
  }
  const tp = matched.length;
  const fn = mustFlag.length - tp;
  const fp = predictions.length - tp;
  const misses = mustFlag.filter((mc) => !matched.some((m) => m.mc === mc));
  const falsePositives = predictions.filter((_, i) => !usedPred.has(i));
  const precision = predictions.length ? tp / predictions.length : (tp === 0 ? 1 : 0);
  const recall = mustFlag.length ? tp / mustFlag.length : 1;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  const falseAlarmRate = predictions.length ? fp / predictions.length : 0; // 오탐 / 전체 알림 = 불필요한 알림률
  return { tp, fp, fn, precision, recall, f1, falseAlarmRate, matches: matched, falsePositives, misses };
}

export function round3(x) { return Math.round(x * 1000) / 1000; }
