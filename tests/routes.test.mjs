import { test } from 'node:test'
import assert from 'node:assert/strict'
import { links, selections } from '../src/routes.mjs'
import { readFileSync, readdirSync } from 'node:fs'
const data = JSON.parse(readFileSync('src/data/portfolio.json', 'utf8'))
const lab = JSON.parse(readFileSync('src/data/workshop.json', 'utf8'))
const workshop = { page: 'workshop' }
const home = { page: 'home' }
const detail = (id) => ({ page: 'project', project: data.projects.find((p) => p.id === id) })

test('The project page opens with local screens or a fictional demo, and only real films use a player', () => {
  const screens = JSON.parse(readFileSync('src/data/screens.json', 'utf8'))
  const films = JSON.parse(readFileSync('src/data/films.json', 'utf8'))
  const examples = {
    review: { tables: 2, ko: ['정정 · 확인 필요', '응답 대기'], en: ['Corrected · needs verification', 'Awaiting response'] },
    recommendations: { tables: 1, ko: ['4/4', '1/4', '1/1'], en: ['4/4', '1/4', '1/1'] },
    'creator-insights': { tables: 1, ko: ['제품에 대한 반응', '협업할 크리에이터'], en: ['Product feedback', 'Creator fit'] },
  }
  assert.deepEqual(Object.keys(films).sort(), ['airnote', 'batmeori', 'facefit'])
  assert.equal(Object.keys(screens).length, 13)
  assert.equal(Object.values(screens).flat().length, 33)
  assert.deepEqual(Object.keys(films).sort(), [...data.featured].sort())
  for (const { id, evidenceLinks } of data.projects) {
    for (const lang of ['ko', 'en']) {
      const html = readFileSync('dist/' + lang + '/projects/' + id + '/index.html', 'utf8')
      if (examples[id]) {
        assert.deepEqual(evidenceLinks, [])
        assert(!html.includes('/art/media/'))
        assert(!html.includes('class="case-choices"'))
        assert.equal((html.match(/<table class="case-table">/g) || []).length, examples[id].tables)
        for (const result of examples[id][lang]) assert(html.includes(result))
        continue
      }
      const path = 'art/media/' + id + '/'
      for (const shot of screens[id]) {
        assert(shot[lang] && shot.title[lang] && shot.width > 0 && shot.height > 0)
        assert(html.includes(path + shot.file))
        assert.match(shot.file, /^[a-z0-9-]+\.webp$/)
        assert(readFileSync('dist/' + path + shot.file).length > 100)
      }
      assert.equal(html.includes('<video'), !!films[id])
      if (!films[id]) continue
      assert.equal((html.match(/<track /g) || []).length, 2)
      assert(html.includes(path + 'poster.webp') && html.includes(path + 'demo.mp4'))
      assert.equal(selections(detail(id), { from: 'featured' }).from, 'featured')
      if (id === 'batmeori') {
        assert.equal((html.match(/id="farm-history"/g) || []).length, 1)
        assert(html.includes('<mark>10</mark>'))
        assert(html.includes(lang === 'ko' ? '양파 15망' : '15 sacks of onions'))
        assert(html.includes(lang === 'ko' ? '양파 20망' : '20 sacks of onions'))
      }
      for (const scene of films[id].chapters) {
        assert(scene.at < films[id].duration && scene.at >= 0 && scene[lang])
        assert(html.includes(path + 'demo.mp4#t=' + scene.at))
      }
    }
  }
})

test('Workshop origin survives a round trip, and case parameters stay in their own section', () => {
  const r = selections(detail('review'), {
    from: 'workshop',
    via: 'questions',
    origin: 'monitoring',
    module: 'retry',
    scenario: 'stop',
  })
  assert.equal(r.via, 'questions')
  assert.deepEqual(selections(workshop, { ...r, from: r.via }), {
    from: 'questions',
    module: 'retry',
    scenario: 'stop',
  })
  assert.deepEqual(selections(detail('creator-insights'), { topic: 'creator', unit: 'brand' }), {
    topic: 'creator',
  })
  assert.deepEqual(selections(detail('airnote'), { topic: 'product', via: 'questions' }), {})
})

test('All 16 projects and every case study are present in both static locales', () => {
  const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'))
  assert.equal(pages.length, 38)
  for (const lang of ['ko', 'en']) {
    const page = (path) => readFileSync('dist/' + lang + '/' + path + 'index.html', 'utf8')
    const index = page('')
    for (const p of data.projects) {
      assert(index.includes('id="work-' + p.id + '"'))
      const html = page('projects/' + p.id + '/')
      assert(html.includes(p.title[lang]))
      assert(html.includes(p.limit[lang]))
      assert(html.includes('lang="' + lang + '"'))
    }
    assert.equal((page('workshop/').match(/<td>/g) || []).length, 13)
  }
  for (const group in data.groups) assert.equal(data.projects.filter((p) => p.group === group).length, 4)
})

test('Workshop cases survive a return through the monitoring section', () => {
  let count = 0
  for (const mod of lab.modules) {
    const skills = mod.id === 'skills'
    for (const choice of skills ? lab.skills : mod.choices) {
      count++
      const q = { module: mod.id, [skills ? 'skill' : 'scenario']: choice.id }
      const retained = selections(detail('review'), { from: 'workshop', origin: 'monitoring', ...q })
      assert.equal(retained.origin, 'monitoring')
      assert.deepEqual(selections(workshop, retained), q)
    }
  }
  assert.equal(count, 13)
})

test('Invalid selections cannot leak across routes or redirect to another site', () => {
  assert.deepEqual(selections(workshop, { module: 'skills', scenario: 'stop', skill: 'development' }), {
    module: 'skills',
    skill: 'development',
  })
  assert.deepEqual(selections(home, { group: 'constructor', from: 'https://invalid.example' }), {})
  assert.deepEqual(
    selections(detail('airnote'), { group: 'data', module: 'retry', condition: 'unknown' }),
    {},
  )
  assert.deepEqual(
    selections(detail('review'), { condition: 'unconfirmed', panel: 'recovered', unit: 'brand' }),
    { condition: 'unconfirmed', panel: 'recovered' },
  )
  assert.deepEqual(
    selections(detail('recommendations'), {
      rounds: 'first',
      unit: 'model',
      from: 'https://invalid.example',
    }),
    { rounds: 'first', unit: 'model' },
  )
})

test('Featured case links keep their return destination and the empty fixture stays local', () => {
  for (const id of ['review', 'recommendations', 'batmeori']) {
    const input = { from: 'showcase', sample: 'empty' }
    assert.deepEqual(selections(detail(id), input),
      id === 'recommendations' ? input : { from: 'showcase' })
  }
  assert.deepEqual(selections(detail('airnote'), { from: 'showcase' }), {})
})

test('Static links work offline and hosted links remain relative to the package', () => {
  const page = { root: '../../../', lang: 'ko', page: 'project' }
  assert.equal(
    links(page)('', { group: 'product' }, 'work-airnote', 'en'),
    '../../../en/index.html?group=product#work-airnote',
  )
  assert.equal(
    links(page, true)('projects/review/', { condition: 'unconfirmed' }, 'monitoring', 'en'),
    '../../../en/projects/review/?condition=unconfirmed#monitoring',
  )
})
