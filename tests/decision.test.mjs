import test from 'node:test'
import assert from 'node:assert/strict'
import { replayReview, reviewStep } from '../src/rules/review.mjs'
import { compareAnswers } from '../src/rules/recommend.mjs'
import { feedbackCounts } from '../src/rules/feedback.mjs'
import { selections } from '../src/routes.mjs'

test('a retry cannot overwrite a competing value or repair missing history', () => {
  for (const evidence of [null, 0]) {
    for (const current of [null, 8]) {
      for (const logAvailable of [false, true]) {
        const r = replayReview({ evidence, current, logAvailable })
        const allowed = evidence === 0 && current === null
        assert.equal(r.writes, Number(allowed))
        assert.equal(r.saved, allowed ? 0 : current)
        assert.equal(r.history, allowed && logAvailable)
        assert.equal(r.replay, evidence === null ? 'hold' : current === 8 ? 'conflict' :
          logAvailable ? 'keep' : 'inspect')
      }
    }
  }
  assert.equal(reviewStep({ evidence: 0, current: 0, history: true }), 'keep')
  assert.equal(reviewStep({ evidence: '0', current: null }), 'hold')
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
  assert.deepEqual(read('review', '010'), { lab: '010' })
  for (const id of ['recommendations', 'creator-insights']) {
    assert.deepEqual(read(id, '00000'), { lab: '00000' })
    assert.deepEqual(read(id, '001'), {})
  }
  for (const bits of ['1', '1111', '01x', '111\n', null, 111]) assert.deepEqual(read('review', bits), {})
  assert.deepEqual(read('facefit', '001'), { from: 'engineering' })
  assert.deepEqual(selections({page:'home'}, {engine:'airnote'}), {engine:'airnote'})
  assert.deepEqual(selections({page:'home'}, {engine:'goat'}), {})
})
