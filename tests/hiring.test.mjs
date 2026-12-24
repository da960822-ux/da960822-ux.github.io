import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const json = (name) => JSON.parse(readFileSync('src/data/' + name + '.json', 'utf8'))
const { projects } = json('portfolio')
const { trace, edges, polling } = json('replays')
const films = json('films')

test('Every case opens with its own decision and points to the matching revision of public evidence', () => {
  for (const lang of ['ko', 'en']) {
    assert.equal(new Set(projects.map((p) => p.headline[lang])).size, 16)
    for (const project of projects) {
      const html = readFileSync('dist/' + lang + '/projects/' + project.id + '/index.html', 'utf8')
      assert(html.includes('class="folio-question">' + project.headline[lang].replaceAll('&', '&amp;')), project.id)
      for (const url of project.evidenceLinks) {
        assert(html.includes('href="' + url + '"'), url)
        if (url.startsWith('https://github.com/')) assert.match(url, /\/blob\/[0-9a-f]{40}\//)
      }
      assert.equal(html.includes('id="replay"'), ['airnote', 'facefit'].includes(project.id))
    }
  }
})

test('The default scene and the annotated video moments are reachable', () => {
  for (const film of Object.values(films)) {
    assert.equal(film.chapters.filter(({ at }) => at === film.focusAt).length, 1)
  }
  assert.equal(films.airnote.focusAt, 43)
  assert.equal(films.facefit.chapters.at(-1).at, 75)
})

test('Playback evidence preserves the last observed point, retry reset and explicit delay', () => {
  assert.deepEqual(trace.map(({ at, lastSeenAt }) => at - lastSeenAt), [120, 680])
  assert.deepEqual(trace.map(({ elapsed }) => elapsed), [120, 680])
  assert.deepEqual(edges.map(({ elapsed, distance, phase }) => [elapsed, distance, phase]), [
    [280, 0.13, 'bridge'], [281, 0.13, 'restart'], [280, 0.15, 'restart'], [281, 0.15, 'restart'],
  ])
  assert.deepEqual(polling.map(({ waitLog }) => waitLog), [[1000, 2000, 4000], [1000, 1000, 1000], [], [5000]])
  for (const { actual, events, waitLog } of polling) {
    assert.equal(actual, events.at(-1))
    assert.equal(waitLog.length, events.length - 1)
  }
})
