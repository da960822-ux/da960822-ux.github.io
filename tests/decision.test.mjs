import test from 'node:test'
import assert from 'node:assert/strict'
import { replayReview, reviewStep } from '../src/rules/review.mjs'
import { reviewCases, reviewInitial } from '../src/data/review-lab.mjs'
import { compareAnswers } from '../src/rules/recommend.mjs'
import { feedbackCounts } from '../src/rules/feedback.mjs'
import { selections } from '../src/routes.mjs'

test('all five fictional review cases preserve their state, value and write counts', () => {
  const judged = ['PENDING', 'FETCHED', 'JUDGED']
  const expected = {
    verify: [[...judged, 'WRITING', 'WRITING', 'VERIFY_PENDING', 'VERIFY_PENDING'], 0, 1, 1, 1],
    confirmed: [[...judged, 'WRITING', 'WRITING', 'WRITTEN'], 0, 1, 1, 1],
    hold: [['PENDING', 'HOLD'], null, 0, 0, 0],
    conflict: [[...judged, 'HOLD'], 8, 0, 0, 0],
    'not-sent': [['PENDING', 'FAST_RESOLVED', 'WRITING', 'FAST_RESOLVED'], null, 1, 0, 0],
  }
  assert.deepEqual(Object.keys(reviewCases), Object.keys(expected))
  for (const [id, { events }] of Object.entries(reviewCases)) {
    const trace = replayReview(reviewInitial, events)
    const { current, requests, writes, reads } = trace.at(-1)
    assert.deepEqual([trace.map(item => item.state), current, requests.length, writes, reads], expected[id], id)
  }
})

test('verification requires both the correct value and this request’s change record', () => {
  const { events, followUp: [readBack] } = reviewCases.verify
  const pending = replayReview(reviewInitial, events).at(-1)
  const other = { ...readBack, receipt: { id: 'H1', requestId: 'R2' } }
  for (const event of [other, { ...readBack, current: 8 }, { ...readBack, receipt: { requestId: 'R1' } }]) {
    const checked = reviewStep(pending, event)
    assert.equal(checked.state, 'VERIFY_PENDING')
    assert.equal(checked.writes, 1)
    assert.equal(checked.reads, 2)
  }
  assert.equal(reviewStep(pending, { ...readBack, requestId: 'R2' }), pending)
  assert.equal(reviewStep(pending, { type: 'NO_SEND_PROVED', requestId: 'R1' }), pending)
  assert.equal(reviewStep(pending, { type: 'SUBMIT', current: null, requestId: 'R2' }), pending)

  const finished = reviewStep(pending, readBack)
  assert.equal(finished.state, 'WRITTEN')
  assert.deepEqual(finished.receipt, { id: 'H1', requestId: 'R1' })
  assert.deepEqual([finished.requests.length, finished.writes, finished.reads], [1, 1, 2])
  assert.equal(reviewStep(finished, readBack), finished)
})

test('proved non-transmission returns to the original verdict for a fresh submission check', () => {
  const { events, followUp } = reviewCases['not-sent']
  const trace = replayReview(reviewInitial, events)
  const restored = trace.at(-1)
  assert.equal(restored.requestId, null)
  assert.equal(reviewStep(restored, events[1]), restored)
  assert.equal(reviewStep(restored, { ...followUp[0], current: 8 }).state, 'HOLD')
  const finished = replayReview(restored, [...followUp, ...followUp]).at(-1)
  assert.deepEqual([finished.state, finished.writes, finished.reads], ['WRITTEN', 1, 1])
  assert.deepEqual(finished.requests, ['R1', 'R2'])
  assert.equal(finished.receipt.requestId, 'R2')

  const judgedWriting = replayReview(reviewInitial, reviewCases.confirmed.events.slice(0, 3)).at(-1)
  assert.equal(reviewStep(judgedWriting, events.at(-1)).state, 'JUDGED')
  assert.equal(reviewStep(judgedWriting, { type: 'EXPLICIT_REJECTION', requestId: 'R1' }).state, 'HOLD')
})

test('mentions, comparable first choices and missing answers have different denominators', () => {
  const rows = [
    { mentions: ['M1', 'M1'], first: 'M1', matched: true },
    { mentions: ['M1', 'M2'], first: 'M2', matched: true },
    { mentions: ['M1'], first: 'M1', matched: false },
    { mentions: ['M1'], first: null, matched: false },
    { mentions: null },
  ]
  assert.deepEqual(compareAnswers(rows, 'M1'), {
    mentions: 4, answered: 4, wins: 1, valid: 2, excluded: 3, share: 0.5,
  })
  assert.equal(compareAnswers([{ mentions: [] }], 'M1').answered, 1)
  assert.equal(compareAnswers(rows.slice(2), 'M1').share, null)
  assert.equal(compareAnswers(rows, 'M3').share, 0)
})

test('mixed comments count independently for each subject', () => {
  const rows = [{ product: '+', tutorial: '-' }, { product: null, tutorial: '+' }, {}]
  assert.deepEqual(feedbackCounts(rows, 'product'), { positive: 1, denominator: 1, unclassified: 2 })
  assert.deepEqual(feedbackCounts(rows, 'tutorial'), { positive: 1, denominator: 2, unclassified: 1 })
  assert.equal(feedbackCounts([], 'tutorial').denominator, 0)
})

test('only the active project can restore valid inputs or return to its code example', () => {
  const read = (id, lab) => selections({ page: 'project', project: { id, group: 'automation' } }, { lab, from: 'engineering' })
  assert.deepEqual(read('review', '010'), { from: 'engineering', labCase: 'hold' })
  for (const id of ['recommendations', 'creator-insights']) {
    assert.deepEqual(read(id, '00000'), { lab: '00000' })
    assert.deepEqual(read(id, '001'), {})
  }
  for (const bits of ['1', '1111', '01x', '111\n', null, 111]) assert.deepEqual(read('review', bits), { from: 'engineering' })
  assert.deepEqual(read('facefit', '001'), { from: 'engineering' })
  assert.deepEqual(selections({page:'home'}, {engine:'airnote'}), {engine:'airnote'})
  assert.deepEqual(selections({page:'home'}, {engine:'goat'}), {})
})
