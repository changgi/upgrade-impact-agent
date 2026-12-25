// 업그레이드 지킴이 — 어휘 사전 (알림 유형 · 조용히 통과 사유 · 판단 갈림 분류 · 거절 사유)
// "조용히 통과" 와 "알림" 을 가르는 근거가 되는 이름표.

/** 알림이 필요한 이유(알림 유형) — 브레이킹 체인지 종류 */
export const REASON_LABELS = {
  signature: '시그니처 변경',
  return_type: '반환 타입·응답 구조 변경',
  exception: '예외 타입·이름 변경',
  removed: '삭제·이름 변경된 API',
  import_path: 'import 경로·이름 변경',
  behavior: '기본값·동작 변경',
  gray: '판단 갈림',
};

/** 조용히 통과시키는 이유 */
export const QUIET_LABELS = {
  minor_no_break: '내부 구현만 바뀐 마이너·패치',
  unused_api: '변경 대상 아닌 API',
  comment_only: '주석·문서 속 이름만',
  already_new: '이미 새 API 사용',
  compatible_usage: '영향 없는 호환 사용',
  test_fixture: '테스트 픽스처·더미',
  wrapper_handled: '호환 래퍼가 처리',
};

export const QUIET_REASONS = {
  minor_no_break: '브레이킹 체인지가 없는 내부 구현·수정뿐인 업그레이드입니다',
  unused_api: '브레이킹 체인지는 있지만 이 호출부가 쓰는 API 는 변경 대상이 아닙니다',
  comment_only: '실행 코드가 아니라 주석·문서에만 이름이 등장합니다',
  already_new: '이미 새 API·새 시그니처로 쓰고 있습니다',
  compatible_usage: '바뀐 인자·필드를 쓰지 않는 호환 사용이라 깨지지 않습니다',
  test_fixture: '테스트 픽스처·더미에서만 부르므로 운영 런타임 경로가 아닙니다',
  wrapper_handled: '호환 래퍼가 두 버전을 모두 처리하는 안쪽 호출입니다',
};

/** 판단이 갈리는 알림의 분류 */
export const GRAY_LABELS = {
  dynamic_call: '동적 호출(getattr·eval)',
  optional_behavior: '동작 변경 — 영향 불확실',
  transitive: '전이 타입·타입 힌트만',
  test_context: '테스트 코드에서만 호출',
  wrapper_compat: '호환 래퍼 내부 호출',
  deprecation_warning: 'Deprecated 경고 전용',
  unclassified: '미분류 판단 갈림',
};

export const GRAY_REASONS = {
  dynamic_call: 'getattr·eval 같은 동적 호출로 심볼을 찾습니다 — 정적으로 시그니처를 확정할 수 없어 사람이 정합니다.',
  optional_behavior: '기본값·동작이 바뀌었지만 이 호출부가 그 기본값에 기대는지는 코드만으로 단정하기 어렵습니다 — 사람이 정합니다.',
  transitive: '전이 의존성·타입 힌트 어노테이션에만 등장합니다 — 런타임 호출인지 사람이 확인합니다.',
  test_context: '테스트 코드에서만 호출됩니다 — 운영 호출이 아니라 테스트를 고칠지 사람이 정합니다.',
  wrapper_compat: '호환 래퍼 안쪽 호출로 보입니다 — 래퍼가 두 버전을 처리하는지 사람이 확인합니다.',
  deprecation_warning: '아직 동작하지만 deprecated 경고만 냅니다 — 지금 고칠지 다음에 고칠지 사람이 정합니다.',
  unclassified: '명확한 런북 규칙에 걸리지 않았습니다 — 사람이 확인합니다.',
};

/** 거절 사유 — 사람이 고르는 이유와 그것이 만드는 규칙의 범위 */
export const REJECT_REASONS = [
  {
    code: 'dynamic_ok', label: '동적 호출은 알리지 않음',
    hint: 'getattr·eval 같은 동적 호출에서 찾는 심볼은 앞으로 조용히 통과시킵니다.',
    scope: { reasonType: 'gray', grayClass: 'dynamic_call' },
  },
  {
    code: 'behavior_ok', label: '동작 변경은 알리지 않음',
    hint: '영향이 불확실한 기본값·동작 변경은 앞으로 조용히 통과시킵니다.',
    scope: { reasonType: 'gray', grayClass: 'optional_behavior' },
  },
  {
    code: 'deprecation_ok', label: 'Deprecated 경고 전용은 알리지 않음',
    hint: '아직 동작하는 deprecated 경고는 앞으로 조용히 통과시킵니다.',
    scope: { reasonType: 'gray', grayClass: 'deprecation_warning' },
  },
  {
    code: 'gray_ok', label: '이 유형의 판단 갈림은 알리지 않음',
    hint: '이 분류의 판단 갈림 호출부를 앞으로 조용히 통과시킵니다.',
    dynamicGray: true, scope: { reasonType: 'gray' },
  },
  {
    code: 'this_only', label: '이 호출부만 넘어감',
    hint: '이 업그레이드의 이 호출부 한 건에만 적용합니다.',
    scope: { exact: true },
  },
];
