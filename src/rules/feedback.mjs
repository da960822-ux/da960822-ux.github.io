// A single comment may address both subjects. Each has its own base.
export function feedbackCounts(comments, subject) {
  const voices = comments.filter(row => row[subject] === '+' || row[subject] === '-')
  const positive = voices.filter(row => row[subject] === '+').length
  return {
    positive,
    unclassified: comments.length - voices.length,
    denominator: voices.length,
  }
}
