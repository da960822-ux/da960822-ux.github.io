// Public simulation. No storage or network access.
export function reviewStep({ evidence, current, history }) {
  if (evidence !== 0) return 'hold'
  if (current === null) return 'write'
  if (current !== evidence) return 'conflict'
  return history ? 'keep' : 'inspect'
}

export function replayReview({ evidence, current, logAvailable }) {
  const first = reviewStep({ evidence, current, history: false })
  const written = first === 'write'
  const saved = written ? evidence : current
  const history = written && logAvailable
  const replay = reviewStep({ evidence, current: saved, history })
  return { first, saved, history, replay, writes: Number(written) + Number(replay === 'write') }
}
