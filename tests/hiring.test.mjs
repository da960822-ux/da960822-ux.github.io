import test from 'node:test'
import { initialGesture, gestureReducer } from '../src/gesture.mjs'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const json = (name) => JSON.parse(readFileSync('src/data/' + name + '.json', 'utf8'))
const { projects } = json('portfolio')
const { trace, edges, polling } = json('replays')
const films = json('films')

test('FaceFit keeps the paused posture report clear of the next English subtitle', () => {
  const html = readFileSync('dist/en/projects/facefit/index.html', 'utf8')
  const track = html.match(/<track [^>]*srcLang="en"[^>]*src="data:text\/vtt;charset=utf-8,([^"]+)"/i)
  assert(track)
  const vtt = decodeURIComponent(track[1])
  const seconds = time => time.split(':').reduce((sum, value) => sum * 60 + Number(value), 0)
  const intervals = [...vtt.matchAll(/([\d:.]+) --> ([\d:.]+)/g)]
    .map(([, start, end]) => [seconds(start), seconds(end)])
  const { holdAt, reportEnd } = films.facefit
  assert(intervals.some(([, end]) => end <= holdAt))
  assert(intervals.every(([start, end]) => end <= holdAt || start >= reportEnd))
  assert(intervals.some(([start, end]) => start === reportEnd && end > start))
})

test('English readers can identify the missing verb before comparing or restoring the transcript', () => {
  const page = readFileSync('dist/en/projects/batmeori/index.html', 'utf8')
  const initial = page.split('id="trial-batmeori"')[1].split('class="trial-controls"')[0]
  const text = initial.replace(/<[^>]*>/g, '')
  assert(text.includes('캐서 (“dig up”)') && text.includes('해서 (“do”)'))
  assert.match(text, /harvest step/)
  assert.match(page, /12 of 14 synthetic speech tests passed/)
})

test('Every case opens with its purpose and individual contribution and points to the matching revision of public evidence', () => {
  for (const lang of ['ko', 'en']) {
    assert.equal(new Set(projects.map((p) => p.headline[lang])).size, 16)
    for (const project of projects) {
      const html = readFileSync('dist/' + lang + '/projects/' + project.id + '/index.html', 'utf8')
      const purpose = html.indexOf('class="folio-purpose">' + project.teaser[lang].replaceAll('&', '&amp;'))
      assert(purpose > 0 && purpose < html.indexOf('class="folio-question">'), project.id)
      const body = html.indexOf('class="deep-section')
      const firstProof = {review: 'id="review-map"', recommendations: 'id="recommendation-demo"', 'creator-insights': 'id="partnership-demo"', batmeori: 'id="task-video"'}[project.id] ?? 'class="media-'
      const evidence = html.indexOf(['dto', 'jariso', 'market'].includes(project.id) ? 'id="study-title"' : firstProof, purpose)
      assert(evidence > purpose && evidence < body, project.id)
      if (films[project.id]) {
        assert(html.indexOf('<video') > purpose && html.indexOf('<video') < html.indexOf('class="deep-section'), project.id)
      }
      if (project.id === 'airnote') {
        assert(html.indexOf('id="airnote-gesture"') < html.indexOf('id="replay"'))
        assert(html.indexOf('id="replay"') < html.indexOf('id="airnote-voice"'))
        assert(html.includes('README.md#L381-L389'))
      }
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
  assert.equal(films.airnote.focusAt, 52)
  assert.equal(films.facefit.focusAt, 75)
  assert(films.facefit.holdAt < films.facefit.reportEnd && films.facefit.reportEnd <= 77)
  assert(films.facefit.holdAt > films.facefit.focusAt && films.facefit.holdAt < 78)
  for (const lang of ['ko', 'en']) {
    const air = readFileSync('dist/' + lang + '/projects/airnote/index.html', 'utf8')
    const presenter = air.indexOf('id="airnote-gesture-demo"')
    assert(presenter > air.indexOf('<video') && presenter < air.indexOf('id="scene-heading"'))
    assert.equal(air.lastIndexOf('id="airnote-gesture-demo"'), presenter)
    assert(films.facefit.chapters.at(-1).quote[lang])
  }
  assert.deepEqual(films.facefit.chapters.slice(-3).map(c => c.at), [68, 71, 75])
  assert.match(films.facefit.chapters.at(-2).ko, /결과/)
  assert.match(films.facefit.chapters.at(-1).en, /preview/)
  assert.equal(films.batmeori.focusAt, 24)
  for (const lang of ['ko', 'en']) {
    for (const path of ['', 'projects/batmeori/']) {
      const html = readFileSync('dist/' + lang + '/' + path + 'index.html', 'utf8')
      assert.equal(html.match(/tasks\.mp4#t=[0246]"/g)?.length, 4)
      assert(html.includes('id="task-video"'))
    }
  }
  assert.match(films.batmeori.chapters.find(c => c.at === 16).ko, /정리 중/)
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

test('The public source and both generated bundles contain no restricted identifiers', () => {
  const restricted = [
    ['beau', 'tiq'], ['onren', 'der.com'], ['oil ', 'mist'], ['오일 ', '미스트'],
    ['0.80', '–0.87'], ['0.66', '7 →'], ['stored.status', ': "in_progress"'],
    ['dx', '_v2'], ['dx_', 'repair_graph'], ['DX', 'CHECK'], ['Best', ' Buy'],
    ['Flip', 'kart'], ['Ama', 'zon'], ['12/', '28'], ['fa75', 'd07'],
    ['monitoring_', 'corrections'], ['ai_', 'correction_details'], ['Proton', ' VPN'],
    ['Ego', ' Lite'], ['Ra', 'lph'], ['Selenium', 'Base'], ['11:', '40'],
    ['15:', '30'], ['57', '건'], ['97', '건'], ['형식과 ', '빈칸'],
  ].map(parts => parts.join('').toLowerCase())
  const folders = ['src', 'public', 'tests', 'dist']
  for (const folder of folders) {
    for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue
      const path = entry.parentPath + '/' + entry.name
      const contents = readFileSync(path, 'utf8').toLowerCase()
      assert(!restricted.some(token => contents.includes(token)), path)
      if (/\.(?:html?|css|jsx?|mjs|json|svg|map)$/i.test(entry.name)) {
        assert(!contents.includes(String.fromCodePoint(0xfffd)), path + ' has invalid UTF-8')
      }
    }
  }
})

test('Each featured case links to an example and the scope of its evidence from the opening screen', () => {
  const examples = { review: 'trial-review', batmeori: 'trial-batmeori', airnote: 'airnote-gesture', facefit: 'replay' }
  const studies = json('deep-studies')
  for (const lang of ['ko', 'en']) for (const [id, example] of Object.entries(examples)) {
    const html = readFileSync('dist/' + lang + '/projects/' + id + '/index.html', 'utf8')
    const opening = html.split('class="folio-role"')[1].split('</dl>')[0]
    for (const anchor of [example, studies[id].at(-1).id]) assert(opening.includes('href="#' + anchor + '"'), id)
    if (id === 'airnote') assert(html.split('id="replay"')[0].includes('swipe-gesture.test.js#L4-L129'))
    if (id === 'batmeori') assert(html.indexOf('id="task-video"') < html.indexOf('id="trial-batmeori"'))
  }
})

test('AirNote distinguishes swipe, cancellation, repeat interval and a held thumb', () => {
  let state = initialGesture
  const act = (type, now, attempt = state.attempt) => {
    state = gestureReducer(state, { type, now, attempt })
    return state
  }
  assert.equal(act('hold', 0).phase, 'first')
  assert.equal(act('brief', 100).page, 1)
  act('swipe', 200)
  assert.equal(act('recognize', 960).page, 2)
  assert.equal(act('swipe', 1959).phase, 'blocked')
  assert.equal(act('swipe', 1960).phase, 'recognizing')
  act('lower', 2050)
  act('hold', 2100)
  assert.equal(act('recognize', 2600, 2).phase, 'recognizing')
  assert.equal(act('recognize', 2620).page, 1)
  assert.equal(act('reset', 2700).lastSwipe, undefined)
})

test('Featured projects label public demos and separate engine replays from field results', () => {
  for (const lang of ['ko', 'en']) {
    const read = id => readFileSync('dist/' + lang + '/projects/' + id + '/index.html', 'utf8')
    assert.match(read('facefit'), /실시간 분석은 제공하지 않습니다|No sign-in or live AI analysis/)
    assert.match(read('facefit'), /useAnswerUpload.doubleSubmit.test.tsx/)
    assert.match(read('batmeori'), /출시 기준|release criteria/)
    assert.match(read('batmeori'), /운반 영상이 연결되지|transport video was missing/)
    const air = read('airnote')
    for (const s of ['handPointer.js#L1136-L1201', '520', '181', '999', '1,200']) assert(air.includes(s))
  }
})
