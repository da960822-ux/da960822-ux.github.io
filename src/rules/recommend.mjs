// Count each answer once. Only the first explicit choice is eligible.
export function compareAnswers(rows, model) {
  const answers = rows.filter(row => Array.isArray(row.mentions))
  const mentions = answers.filter(row => row.mentions.includes(model))
  const valid = answers.filter(row => row.first && row.matched)
  const wins = valid.filter(row => row.first === model)
  return {
    mentions: mentions.length, answered: answers.length,
    wins: wins.length, valid: valid.length,
    excluded: rows.length - valid.length,
    share: valid.length ? wins.length / valid.length : null,
  }
}
