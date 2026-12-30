export const stations = [
  ['schedule', 92, 185, ['예약 기동', 'Scheduled start'], ['예약 실행기', 'Scheduler'], [
    '예약 시각에 Python 실행기가 검수를 시작합니다. 같은 회차가 이미 실행 중이면 중복 실행을 막습니다.',
    'The scheduled Python runner checks for an active run before starting a new one.',
  ], 'execution-scope'],
  ['discover', 265, 166, ['후보 탐색', 'Find candidates'], ['후보 선별기', 'Candidate filter'], [
    '누락되거나 앞뒤가 맞지 않는 값을 찾습니다. 여러 상품에서 같은 정보가 빠졌다면 개별 정정을 멈추고 공통 원인부터 확인합니다.',
    'Identify gaps and contradictions. Check shared causes before correcting many items with the same missing fields.',
  ], 'review-quality', ['retry', 'batch-block']],
  ['observe', 439, 147, ['원문 동시 조회', 'Parallel lookups'], ['상품별 근거 확인', 'Product evidence'], [
    '여러 상품의 근거를 동시에 비교합니다. 같은 상품의 옵션이 맞는지 확인합니다.',
    'Compare evidence for several products in parallel, checking the variant for each.',
  ], 'review-quality'],
  ['verify', 613, 128, ['판정과 검증', 'Decide and verify'], ['규칙 · 판정 모델 · 검증 코드', 'Rules · model · evidence checks'], [
    '‘후기 0건’은 규칙으로 처리합니다. 문맥이 모호할 때 AI가 제시한 숫자와 인용문은 같은 상품과 옵션의 원문에 대조합니다.',
    'Explicit counts follow rules. For ambiguous wording, check AI suggestions and quotes against the same product and variant.',
  ], 'review-quality', ['retry', 'accepted']],
  ['save', 787, 109, ['한 건씩 저장', 'Write one at a time'], ['정정 결과 확인', 'Change verification'], [
    '검증된 판정만 순서대로 씁니다. 응답이 끊기면 값과 해당 요청의 변경 기록을 확인한 뒤 재시도를 결정합니다.',
    'One writer applies verified decisions in order. A lost response triggers a check of the value and the request’s change record before any retry.',
  ], 'review-write'],
  ['monitor', 439, 289, ['구조 변경 감지', 'Detect changes'], ['검수 담당자', 'Reviewer'], [
    '여러 상품에서 같은 위치의 정보가 사라지면, 값이 없어진 것인지 표시 위치가 달라진 것인지 이전 기록과 비교합니다.',
    'Compare current and earlier evidence. Did the values disappear across items, or did the field move?',
  ], 'selector-repair', ['structure', 'changed']],
  ['handoff', 613, 289, ['담당자 인계', 'Human handoff'], ['운영 담당자', 'Human reviewer'], [
    '검수 대상은 옵션 A인데 AI가 옵션 B의 후기를 인용했습니다. 원래 값과 보류 사유를 남겨 담당자가 옵션 A의 근거부터 확인할 수 있게 합니다.',
    'The AI cited B while reviewing A. Keep the original, explain the mismatch and ask the reviewer to check A.',
  ], 'review-records', ['retry', 'stop']],
  ['recover', 787, 289, ['자동 개선', 'Improve rules'], ['LangGraph · 담당자 승인', 'LangGraph and reviewer'], [
    '반복되는 보류에서 개선할 기준을 찾고 수정안을 만듭니다. 같은 사례를 다시 검증해 담당자가 승인한 수정안만 전달합니다. 실제 반영은 별도입니다.',
    'Propose a fix for a recurring hold and retest the same cases. Only approved proposals are exported. Application is separate.',
  ], 'selector-repair', ['skills', 'approval']],
  ['backup', 92, 403, ['독립 백업', 'Independent backup'], ['별도 백업 작업', 'Independent backup job'], [
    '검수 전에 원본을 별도로 백업합니다. 저장 직전에는 백업 기록이 이번 수집분과 일치하는지 확인합니다.',
    'A separate job backs up the original data. The writer checks that the backup receipt matches this batch before saving.',
  ], 'review-write'],
  ['evidence', 265, 403, ['근거 보관', 'Retain evidence'], ['검수 기록', 'Review history'], [
    '관측 근거와 판정·저장 결과를 회차와 작업 단위로 남깁니다.',
    'Observation evidence, verdicts and write outcomes are retained by run and work item.',
  ], 'review-records'],
  ['report', 439, 403, ['보고 · 기록 보존', 'Report & retain'], ['마감 보고 작업', 'Closeout reporting'], [
    '완료 기록을 집계해 보고하고, 보존 주기에 맞춰 확인된 중복과 완료 로그를 정리합니다.',
    'The closeout job reports recorded outcomes and applies the retention policy to confirmed duplicates and completed logs.',
  ], 'execution-scope', ['telegram', 'sent']],
  ['replay', 787, 403, ['과거 사례 검증', 'Retest cases'], ['별도 진단 · 격리 실행', 'Independent diagnosis · isolated replay'], [
    '실행 기록으로 개선 후보를 찾습니다. 승인된 사례는 격리 환경에서 다시 실행해 같은 조건을 확인합니다.',
    'Run records identify improvement opportunities. Approved cases are replayed in isolation to verify the same conditions.',
  ], 'selector-repair', ['skills', 'replay']],
]
