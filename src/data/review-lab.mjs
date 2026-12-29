export const reviewInitial = {
  state: 'PENDING', previous: null, expected: 0, current: null,
  requestId: null, receipt: null, requests: [], reads: 0, writes: 0,
}
const judged = [{ type: 'FETCH' }, { type: 'VALIDATE' }]
const submit = { type: 'SUBMIT', current: null, requestId: 'R1' }
const write = { type: 'MOCK_WRITE', requestId: 'R1' }
const readBack = {
  type: 'READ_BACK', requestId: 'R1', current: 0,
  receipt: { id: 'H1', requestId: 'R1' },
}

export const reviewCases = {
  verify: {
    label: ['응답 유실', 'Response lost'],
    evidence: ['상품 A의 원문에 후기 0건이 명시돼 있습니다. 요청 R1의 응답이 끊겼습니다.', 'Product A’s source explicitly lists zero reviews. The response to request R1 was lost.'],
    summary: ['0을 읽었지만 이력은 미확인입니다. R1의 변경 기록 H1을 찾으면 확인을 마칩니다.', 'The value is zero. Verification ends when history H1 is found for request R1.'],
    events: [...judged, submit, write, { type: 'ACK_LOST', requestId: 'R1' }, { ...readBack, receipt: null }],
    followUp: [readBack],
    action: ['변경 이력 다시 확인', 'Check change history again'],
  },
  confirmed: {
    label: ['바로 확인', 'Confirmed on readback'],
    evidence: ['상품 A의 원문에 후기 0건이 명시돼 있고 재조회에서 요청과 이력이 일치합니다.', 'Product A’s source lists zero reviews. Readback matches the request and its history.'],
    summary: ['값 0과 요청 R1의 변경 기록 H1을 확인합니다.', 'Verify the value zero and change record H1 for request R1.'],
    events: [...judged, submit, write, readBack],
  },
  hold: {
    label: ['원문 미확인', 'Source unavailable'],
    evidence: ['상품 A의 원문에서 후기 수를 읽지 못했습니다.', 'The source review count for product A is unavailable.'],
    summary: ['기존 빈칸을 보존합니다.', 'Preserve the blank field.'],
    events: [{ type: 'NO_EVIDENCE' }],
  },
  conflict: {
    label: ['저장 직전 값 변경', 'Value changed before write'],
    evidence: ['원문에 0건이 적혀 있지만 제출 전에 다른 작업이 값을 8건으로 바꿨습니다.', 'The source lists zero reviews. Another action changed the current value to eight before submission.'],
    summary: ['제출 전 값 변경을 감지해 8건을 보존합니다.', 'Detect the change before submission and preserve eight.'],
    events: [...judged, { ...submit, current: 8 }],
  },
  'not-sent': {
    label: ['미전송 확인', 'Verified not sent'],
    evidence: ['확정 이력으로 판정했고, 첫 요청이 전송 전에 멈췄다는 기록을 받았습니다.', 'Verified history supports the rule decision. A record shows the first request stopped before transmission.'],
    summary: ['규칙 판정으로 복귀합니다. 제출 전 검사를 통과한 새 요청을 한 번 반영하고 재조회합니다.', 'Return to the rule decision. Recheck before submitting, apply the new request once and verify it by reading back.'],
    events: [{ type: 'RULE_MATCH' }, submit, { type: 'NO_SEND_PROVED', requestId: 'R1' }],
    followUp: [
      { ...submit, requestId: 'R2' },
      { ...write, requestId: 'R2' },
      { ...readBack, requestId: 'R2', receipt: { id: 'H1', requestId: 'R2' } },
    ],
    action: ['제출 전 검사 다시 보기', 'Repeat the pre-submit check'],
  },
}
