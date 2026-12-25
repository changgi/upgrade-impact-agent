// 업그레이드 지킴이 — 텍스트 도구 (브라우저·Node 공용, 의존성 0)
// 정규화 · 비교용 형태 · 잘라내기 · HTML 이스케이프 · 위치 표기

export function nfc(s) {
  return (s == null ? '' : String(s)).normalize('NFC');
}

const PUNCT_SQUEEZE = /[\s\u00a0\u3000]+|[「」『』"'“”‘’()\[\]{}<>《》〈〉·•,，、;；:：.!?。！？…~\-–—_/\\|@]/g;

/** 공백·문장부호를 걷어낸 비교용 형태 */
export function squeeze(s) {
  return nfc(s).toLowerCase().replace(PUNCT_SQUEEZE, '');
}

/** 심볼 비교 — 대소문자·따옴표·호출 괄호를 무시하고 같은 API 를 가리키는지 */
export function symbolEq(a, b) {
  return squeeze(a) === squeeze(b);
}

export function clip(s, n = 100) {
  const t = nfc(s).replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
}

export function tokenize(s) {
  return nfc(s).toLowerCase().match(/[가-힣a-z0-9_./@-]+/g) || [];
}

/** 호출부 위치 — "app/config.py:12" */
export function loc(file, line) {
  return `${file || ''}${line != null ? `:${line}` : ''}`;
}

export function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
