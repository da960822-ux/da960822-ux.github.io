export const stations = [
  ['schedule', 92, 185, ['예약 기동', 'Scheduled start'], ['예약 실행기', 'Scheduler'], [
    '예약 시각에 Python 실행기가 검수를 시작합니다. 같은 회차가 이미 실행 중이면 중복 실행을 막습니다.',
    'The scheduled Python runner checks for an active run before starting a new one.',
  ], 'execution-scope'],
  ['discover', 265, 166, ['후보 탐색', 'Find candidates'], ['후보 선별기', 'Candidate filter'], [
    '누락되거나 서로 맞지 않는 값에서 후보를 찾습니다. 수집 실패가 몰린 배치는 먼저 격리합니다.',
    'The filter finds missing or inconsistent fields and sets aside batches with concentrated collection failures.',
  ], 'review-quality', ['retry', 'batch-block']],
  ['observe', 439, 147, ['원문 동시 조회', 'Parallel lookups'], ['독립 작업공간 · 최대 5개', 'Observation workers · up to 5'], [
    '서로 다른 상품의 판매처 원문을 동시에 확인합니다. 작업을 나눠 같은 상품을 중복해서 확인하지 않습니다.',
    'Up to five workers inspect retailer pages in parallel, with one owner for each product lookup.',
  ], 'review-quality'],
  ['verify', 613, 128, ['판정과 검증', 'Decide and verify'], ['규칙 · 판정 모델 · 검증 코드', 'Rules · model · evidence checks'], [
    '규칙으로 처리하기 어려운 건은 모델에 판정안을 요청합니다. 모델 호출은 동시에 최대 5개입니다. 코드는 인용과 값을 같은 상품·옵션의 원문에 대조합니다.',
    'When rules are insufficient, the system requests a verdict with up to five concurrent model calls. Code checks each quote and value against the source for the same product and variant.',
  ], 'review-quality', ['retry', 'accepted']],
  ['save', 787, 109, ['한 건씩 저장', 'Write one at a time'], ['단일 저장 작업자', 'Single writer'], [
    '검증된 판정만 순서대로 씁니다. 응답이 끊기면 값과 해당 요청의 변경 기록을 확인한 뒤 재시도를 결정합니다.',
    'One writer applies verified decisions in order. A lost response triggers a check of the value and the request’s change record before any retry.',
  ], 'review-write'],
  ['monitor', 439, 289, ['구조 감시', 'Structure watch'], ['독립 감시 작업', 'Independent monitor'], [
    '판매처 페이지 구조가 달라졌는지 비교합니다. 근거가 확인되면 담당자에게 인계합니다.',
    'An independent job compares retailer page structures and hands confirmed evidence to a person.',
  ], 'selector-repair', ['structure', 'changed']],
  ['handoff', 613, 289, ['담당자 인계', 'Human handoff'], ['운영 담당자', 'Human reviewer'], [
    '담당자가 관측 근거를 확인하고 복구 여부를 결정합니다. 수정 후보를 검증한 뒤 패치 파일에 대한 승인을 받습니다.',
    'A person reviews the evidence and decides whether to start recovery. The repair candidate is verified before a patch is approved.',
  ], 'selector-repair', ['skills', 'approval']],
  ['recover', 787, 289, ['LangGraph 복구', 'LangGraph recovery'], ['별도 복구 워크플로', 'Separate recovery workflow'], [
    '저장한 원문에서 기존 코드와 수정안의 결과를 비교합니다. 사람이 승인해야 패치 파일을 만들고, 운영 코드에는 자동으로 적용하지 않습니다.',
    'The workflow compares a repair candidate against saved source pages and produces a separate patch file after human approval.',
  ], 'selector-repair', ['skills', 'approval']],
  ['backup', 92, 403, ['독립 백업', 'Independent backup'], ['별도 백업 작업', 'Independent backup job'], [
    '검수 전에 원본을 별도로 백업합니다. 저장 직전에는 백업 기록이 이번 수집분과 일치하는지 확인합니다.',
    'A separate job backs up the original data. The writer checks that the backup receipt matches this batch before saving.',
  ], 'review-write'],
  ['evidence', 265, 403, ['근거 보관', 'Retain evidence'], ['실행 기록 저장소', 'Run evidence store'], [
    '관측 근거와 판정·저장 결과를 회차와 작업 단위로 남깁니다.',
    'Observation evidence, verdicts and write outcomes are retained by run and work item.',
  ], 'review-records'],
  ['report', 439, 403, ['보고 · 기록 보존', 'Report & retain'], ['마감 보고 작업', 'Closeout reporting'], [
    '완료 기록을 집계해 보고하고, 보존 주기에 맞춰 확인된 중복과 완료 로그를 정리합니다.',
    'The closeout job reports recorded outcomes and applies the retention policy to confirmed duplicates and completed logs.',
  ], 'review-records', ['telegram', 'sent']],
  ['replay', 787, 403, ['진단 · Replay', 'Diagnose & replay'], ['별도 진단 · 격리 실행', 'Independent diagnosis · isolated replay'], [
    '실행 기록으로 개선 후보를 찾습니다. 승인된 사례는 격리 환경에서 다시 실행해 같은 조건을 확인합니다.',
    'Run records identify improvement opportunities. Approved cases are replayed in isolation to verify the same conditions.',
  ], 'review-records', ['skills', 'replay']],
]
