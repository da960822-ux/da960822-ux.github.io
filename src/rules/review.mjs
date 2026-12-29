// Public simulation. Events represent fictional evidence and readbacks.
export function reviewStep(item, event) {
  const { state } = item
  if (state === 'PENDING') {
    if (event.type === 'FETCH') return { ...item, state: 'FETCHED' }
    if (event.type === 'RULE_MATCH') return { ...item, state: 'FAST_RESOLVED' }
    if (event.type === 'NO_EVIDENCE') return { ...item, state: 'HOLD' }
  }
  if (state === 'FETCHED' && event.type === 'VALIDATE') return { ...item, state: 'JUDGED' }

  if (event.type === 'SUBMIT' && ['JUDGED', 'FAST_RESOLVED'].includes(state)) {
    if (event.current !== item.previous)
      return { ...item, state: 'HOLD', current: event.current }
    if (!event.requestId || item.requests.includes(event.requestId)) return item
    return {
      ...item, state: 'WRITING', origin: state, requestId: event.requestId,
      requests: [...item.requests, event.requestId],
    }
  }

  if (!['WRITING', 'VERIFY_PENDING'].includes(state)) return item
  if (!item.requestId || item.requestId !== event.requestId) return item

  switch (event.type) {
    case 'EXPLICIT_REJECTION':
      return state === 'WRITING' && !item.writes ? { ...item, state: 'HOLD' } : item
    case 'NO_SEND_PROVED':
      return state === 'WRITING' && !item.writes
        ? { ...item, state: item.origin, requestId: null }
        : item
    case 'MOCK_WRITE':
      return state === 'WRITING' && !item.writes
        ? { ...item, writes: 1 }
        : item
    case 'ACK_LOST':
      return { ...item, state: 'VERIFY_PENDING' }
    case 'READ_BACK': {
      const { current, receipt } = event
      const matches = current === item.expected && receipt?.id && receipt.requestId === item.requestId
      return {
        ...item, state: matches ? 'WRITTEN' : 'VERIFY_PENDING',
        current, receipt: receipt ?? null, reads: item.reads + 1,
      }
    }
    default:
      return item
  }
}

export function replayReview(initial, events) {
  const trace = [initial]
  for (const event of events) trace.push(reviewStep(trace.at(-1), event))
  return trace
}
