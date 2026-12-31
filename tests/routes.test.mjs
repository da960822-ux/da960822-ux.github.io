import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inGroup, links, selections, hasLegacyWorkshopChoice, workshopAnchorModule } from '../src/routes.mjs'
import { readFileSync, readdirSync } from 'node:fs'
const data = JSON.parse(readFileSync('src/data/portfolio.json', 'utf8'))
const lab = JSON.parse(readFileSync('src/data/workshop.json', 'utf8'))
const home = { page: 'home' }
const detail = (id) => ({ page: 'project', project: data.projects.find((p) => p.id === id) })

const reviewRoute = detail('review')

test('The project page opens with local screens or a fictional demo, and only real films use a player', () => {
  const screens = JSON.parse(readFileSync('src/data/screens.json', 'utf8'))
  const films = JSON.parse(readFileSync('src/data/films.json', 'utf8'))
  const examples = {
    review: { tables: 2, ko: ['제출 결과 확인 중', '응답 대기'], en: ['Verification pending', 'Awaiting response'] },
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
      assert(html.includes(path + 'scene.webp') && html.includes(path + 'demo.mp4#t=' + films[id].focusAt))
      assert(readFileSync('dist/' + path + 'scene.webp').length > 100)
      assert.equal(selections(detail(id), { from: 'featured' }).from, 'featured')
      if (id === 'batmeori') {
        assert.equal((html.match(/id="farm-history"/g) || []).length, 1)
        assert(html.includes('<mark>10</mark>'))
        assert(html.includes(lang === 'ko' ? '농장주 게시 완료 · 근로자 재확인 필요' : 'Published by the farmer · Worker must confirm again'))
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
  assert.deepEqual(selections(reviewRoute, { ...r, from: r.via }), {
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
      assert(html.includes('class="deep-evidence"'), p.id)
      assert(html.includes('lang="' + lang + '"'))
    }
    const review = page('projects/review/')
    const legacy = page('workshop/')
    assert(legacy.includes("location.replace('../projects/review/'"))
    assert(legacy.includes('location.search + location.hash'))
    assert(legacy.includes('../projects/review/index.html'))
    assert(!legacy.includes('id="site"'))
    assert(!legacy.includes('class="ws-reference"'))
    assert.equal((review.match(/<h1\b/g) || []).length, 1)
    assert.equal((review.match(/id="system-atlas"/g) || []).length, 1)
    assert.equal((review.match(/class="review-chapter"/g) || []).length, 5)
    const examples = review.slice(review.indexOf('class="ws-reference"'), review.indexOf('id="parallel-run"'))
    assert.equal((examples.match(/<td>/g) || []).length, 18)
  }
  for (const group in data.groups) assert.equal(data.projects.filter((p) => p.group === group).length, 4)
})

test('Workshop cases survive a return through the monitoring section', () => {
  const expected = {
    retry: ['batch-block', 'fast', 'accepted', 'recheck', 'stop'],
    structure: ['unreadable', 'normal', 'changed', 'current-only', 'collection-error'],
    telegram: ['pending', 'partial-run', 'sent', 'already-sent', 'unknown-delivery'],
    skills: ['approval', 'replay', 'live-eval'],
  }
  assert.equal(lab.defaultModule, 'retry')
  assert.deepEqual(lab.modules.map(mod => mod.id), Object.keys(expected))
  for (const mod of lab.modules) {
    const skills = mod.id === 'skills'
    const choices = skills ? lab.skills : mod.choices
    assert.deepEqual(choices.map(choice => choice.id), expected[mod.id])
    for (const choice of choices) {
      assert.match(choice.wave, /^W[0-4]$/)
      assert.equal(choice.wave === 'W4', choice.id === 'sent')
      assert(choice.crt.length >= 2 && choice.crt.length <= 4)
      const q = { module: mod.id, [skills ? 'skill' : 'scenario']: choice.id }
      const retained = selections(detail('review'), { from: 'workshop', origin: 'monitoring', ...q })
      assert(!('origin' in retained))
      assert.deepEqual(selections(reviewRoute, { ...retained, from: retained.via }), q)
    }
  }
})

test('Invalid selections cannot leak across routes or redirect to another site', () => {
  assert.deepEqual(selections(reviewRoute, { module: 'skills', scenario: 'stop', skill: 'replay' }), {
    module: 'skills',
    skill: 'replay',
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

test('Review links from engineering to the citation, write lab and back to its own home anchor', () => {
  const context = detail('review')
  for (const lang of ['ko', 'en']) {
    const query = selections(context, { from: 'engineering', engine: 'review', labCase: 'not-sent' })
    assert.deepEqual(query, { from: 'engineering', labCase: 'not-sent' })
    assert.deepEqual(selections(home, { engine: 'review' }), {})
    const homeHtml = readFileSync(`dist/${lang}/index.html`, 'utf8')
    assert(homeHtml.includes(`href="../${lang}/projects/review/index.html?from=engineering#lab"`))
    assert(homeHtml.includes(`id="engine-review" href="../${lang}/projects/review/index.html?from=engineering#trial-review"`))
    const back = links({ root: '../../../', lang, page: 'project' })(
      '', selections(home, { engine: context.project.id }), 'engine-review',
    )
    assert.equal(back, `../../../${lang}/index.html#engine-review`)
    assert(homeHtml.includes('from=showcase#review-demo'))
    assert(homeHtml.includes('from=questions&amp;module=retry&amp;scenario=recheck'))
  }
})

test('Workshop legacy choices resolve to canonical scenarios and are distinguishable from new links', () => {
  const groups = {
    retry: { pass: 'recheck', blocked: 'batch-block', stop: 'stop' },
    structure: { unreadable: 'unreadable', changed: 'changed' },
    telegram: Object.fromEntries(['alert', 'incomplete', 'resolved', 'partial', 'same'].map(id => [id, 'pending'])),
    skills: Object.fromEntries(['writing', 'development', 'report'].map(id => [id, 'approval'])),
  }
  for (const [module, aliases] of Object.entries(groups)) {
    for (const [old, next] of Object.entries(aliases)) {
      const key = module === 'skills' ? 'skill' : 'scenario'
      const raw = { module, [key]: old }
      const current = selections(reviewRoute, raw)
      assert.deepEqual(current, { module, [key]: next })
      assert.equal(hasLegacyWorkshopChoice(raw, current), old !== next)
      assert.deepEqual(selections(reviewRoute, current), current)
    }
    assert.equal(workshopAnchorModule('work-' + module), module)
    for (const invalid of ['toString', 'constructor', '__proto__']) {
      assert.deepEqual(selections(reviewRoute, { module, scenario: invalid, skill: invalid }), { module })
    }
  }
  assert.equal(workshopAnchorModule('work-review'), undefined)
})

test('Review accepts only the five named Lab cases and maps every old bit combination', () => {
  const page = detail('review')
  const bits = ['000', '001', '010', '011', '100', '101', '110', '111']
  const expected = ['hold', 'hold', 'hold', 'hold', 'verify', 'confirmed', 'conflict', 'conflict']
  for (const [i, lab] of bits.entries()) assert.deepEqual(selections(page, { lab }), { labCase: expected[i] })
  for (const labCase of ['verify', 'confirmed', 'hold', 'conflict', 'not-sent']) {
    assert.deepEqual(selections(page, { labCase, lab: '100' }), { labCase })
    assert.deepEqual(selections(detail('recommendations'), { labCase, lab: '10000' }), { lab: '10000' })
  }
  assert.deepEqual(selections(page, { labCase: '__proto__', lab: '101' }), { labCase: 'confirmed' })
  assert.deepEqual(selections(page, { labCase: 'other', lab: 'invalid' }), {})
})

test('Homepage proof links return to their trigger and preserve review stage on language change', () => {
  for (const lang of ['ko', 'en']) {
    const home = readFileSync('dist/' + lang + '/index.html', 'utf8')
    assert(home.includes('id="intro-workshop" href="../' + lang + '/projects/review/index.html?from=intro"'))
    assert.equal((home.match(/class="ar-promise"/g) || []).length, 4)
    assert.equal((home.match(/class="ar-story"/g) || []).length, 4)
    assert(home.includes('data-story="workshop" data-active="true"'))
    const intro = home.slice(home.indexOf('id="archive"'), home.indexOf('id="career"'))
    assert.doesNotMatch(intro.replace(/<[^>]*>/g, ''), /77%|3배|3×/)
    assert(home.includes('projects/review/index.html?from=intro#trial-review'))
    for (const id of ['batmeori', 'airnote', 'facefit']) {
      assert(home.includes('id="featured-' + id + '" class="film-poster"'))
    }
    assert(!home.includes('/workshop/index.html'))
    assert(home.includes('/projects/review/index.html?from=archive'))
    assert.equal(selections(reviewRoute, { from: 'intro' }).from, 'intro')
    assert(home.includes('id="career-recommendations"'))
    assert(home.includes('projects/recommendations/index.html?from=career'))
    assert.equal(selections(detail('recommendations'), { from: 'intro' }).from, 'intro')
  }
  for (const stage of ['batch', 'parallel', 'check', 'write']) {
    assert.deepEqual(selections(detail('review'), { stage }), { stage })
    assert.deepEqual(selections(detail('facefit'), { stage }), {})
  }
  assert.deepEqual(selections(detail('review'), { stage: 'invalid' }), {})
})

test('Workshop stations link to real sections and scenarios and survive the return route', async () => {
  const { stations } = await import('../src/data/atlas.mjs')
  const review = readFileSync('dist/ko/projects/review/index.html', 'utf8')
  assert.equal(new Set(stations.map(([id]) => id)).size, 12)
  assert.equal((review.match(/class="run-lane"/g) || []).length, 5)
  assert.deepEqual(selections(reviewRoute, { station: 'invalid' }), {})
  for (const [station, , , , , , anchor, sample] of stations) {
    assert(review.includes('id="' + anchor + '"'), anchor)
    assert(review.includes('value="' + station + '"'), station)
    const query = { station }
    if (sample) {
      query.module = sample[0]
      query[sample[0] === 'skills' ? 'skill' : 'scenario'] = sample[1]
    }
    const via = selections(detail('review'), { ...query, from: 'workshop', origin: 'atlas' })
    assert(!('origin' in via))
    assert.deepEqual(selections(reviewRoute, { ...via, from: via.via }), query)
  }
})

test('Home highlights the four selected projects and keeps older work reachable', () => {
  assert.deepEqual(data.projects.slice(0, 4).map(p => p.id), ['review', 'batmeori', 'airnote', 'facefit'])
  assert.deepEqual(data.projects.filter(p => inGroup(p, 'highlights')).map(p => p.id), ['review', 'batmeori', 'airnote', 'facefit'])
  assert.equal(data.projects.filter(p => inGroup(p, 'core')).length, 8)
  for (const id of ['review', 'batmeori', 'airnote', 'facefit'])
    assert.equal(selections(detail(id), { from: 'projects', group: 'highlights' }).group, 'highlights')
  assert.equal(selections(detail('goat'), { from: 'projects', group: 'highlights' }).group, undefined)
  assert(data.projects.every(p => inGroup(p, 'all')))
  assert.deepEqual(selections(home, { group: 'all' }), { group: 'all' })
  assert.deepEqual(selections(detail('facefit'), { from: 'archive' }), { from: 'archive' })
  assert.deepEqual(selections(detail('goat'), { from: 'archive' }), {})
  for (const lang of ['ko', 'en']) {
    const html = readFileSync('dist/' + lang + '/index.html', 'utf8')
    assert(html.includes('projects/facefit/index.html?from=archive'))
    assert(!html.includes('id="cover-goat"'))
    assert(html.includes('id="career-goat"'))
    assert(html.includes(data.projects[0].status[lang]))
    for (const id of ['career', 'awards']) {
      assert(html.indexOf('id="' + id + '"') < html.indexOf('id="featured"'))
    }
  }
})

test('The unified review page accepts each demo choice without losing its home origin', () => {
  for (const from of ['archive', 'questions', 'intro', 'projects']) {
    for (const group of lab.modules) {
      const key = group.id === 'skills' ? 'skill' : 'scenario'
      for (const item of group.id === 'skills' ? lab.skills : group.choices) {
        const q = { from, module: group.id, [key]: item.id, station: 'handoff' }
        assert.deepEqual(selections(detail('review'), q), q)
      }
    }
  }
})

test('The four featured engineering cases open a matching detail and preserve their return target', () => {
  const cases = { review: 'trial-review', batmeori: 'task-video', airnote: 'airnote-gesture', facefit: 'answer-review' }
  for (const lang of ['ko', 'en']) {
    const html = readFileSync('dist/' + lang + '/index.html', 'utf8')
    assert.deepEqual(Array.from(html.matchAll(/id="engine-panel-([a-z]+)"/g), m => m[1]), Object.keys(cases))
    for (const [id, anchor] of Object.entries(cases)) {
      const context = detail(id)
      assert.deepEqual(selections(context, { from: 'engineering' }), { from: 'engineering' })
      assert.deepEqual(selections(home, { engine: id }), id === 'review' ? {} : { engine: id })
      const path = lang + '/projects/' + id + '/index.html'
      assert(html.includes('id="engine-' + id + '" href="../' + path + '?from=engineering#' + anchor + '"'))
      assert.equal(readFileSync('dist/' + path, 'utf8').split('id="' + anchor + '"').length - 1, 1)
    }
    assert.equal(html.split('class="career-role"').length - 1, 2)
    assert.equal(html.split('class="impact-flow"').length - 1, 1)
  }
})

test('Featured shortcuts land on their own interactive component and preserve the project filter', () => {
  const targets = { review: 'trial-review', batmeori: 'task-video', airnote: 'airnote-gesture-demo', facefit: 'answer-review' }
  for (const lang of ['ko', 'en']) {
    const homeHtml = readFileSync('dist/' + lang + '/index.html', 'utf8')
    assert(homeHtml.indexOf('id="projects"') < homeHtml.indexOf('id="featured"'))
    for (const [id, target] of Object.entries(targets)) {
      const project = detail(id)
      const query = { from: 'projects', group: 'highlights', via: 'trial' }
      assert.deepEqual(selections(project, query), query)
      const shortcut = homeHtml.split('id="try-' + id + '"')[1]?.split('>')[0]
      assert(shortcut?.includes('#' + target + '"'), id)
      if (id !== 'review') assert(homeHtml.includes('from=featured#' + target + '"'), id)
      const html = readFileSync('dist/' + lang + '/projects/' + id + '/index.html', 'utf8')
      assert.equal(html.split('id="' + target + '"').length - 1, 1)
      assert(html.includes('href="#' + target + '"'))
      if (id !== 'review') {
        const preview = { ...query, via: 'preview' }
        assert.deepEqual(selections(project, preview), preview)
        assert(homeHtml.includes('id="preview-' + id + '"'))
      }
      if (id === 'batmeori') assert(readFileSync('dist/art/media/batmeori/instruction.m4a').length > 1000)
      if (id === 'facefit') {
        for (let n = 0; n < 30; n++)
          assert(readFileSync('dist/art/media/facefit/locked-' + String(n).padStart(2, '0') + '.webp').length > 100)
        assert(html.indexOf('id="answer-review"') < html.indexOf('id="trial-facefit"'))
        assert(!project.project.headline[lang].includes(project.project.teaser[lang]))
      }
    }
    assert.equal(selections(detail('goat'), { from: 'projects', via: 'trial' }).via, undefined)
  }
})
