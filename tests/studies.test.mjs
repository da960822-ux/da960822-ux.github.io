import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { selections } from '../src/routes.mjs'

const read = (file) => readFileSync(file, 'utf8')
const data = JSON.parse(read('src/data/portfolio.json'))
const images = JSON.parse(read('src/data/screens.json'))
const films = JSON.parse(read('src/data/films.json'))
const studies = Object.keys(images).filter((id) => !(id in films))

test('Both languages include ten project studies, the three worked examples and one revision history', () => {
  assert.equal(studies.length, 10)
  for (const lang of ['ko', 'en']) {
    const home = read('dist/' + lang + '/index.html')
    for (const key of ['review', 'recommendations', 'batmeori']) {
      assert(home.includes('id="showcase-' + key + '"'))
    }
    for (const p of data.projects) {
      const html = read('dist/' + lang + '/projects/' + p.id + '/index.html')
      assert.equal((html.match(/id="study-title"/g) || []).length, Number(studies.includes(p.id)), p.id)
      assert.equal((html.match(/id="farm-history"/g) || []).length, Number(p.id === 'batmeori'))
      if (p.id === 'electricity') for (const score of ['5.3089', '12.2516']) assert(html.includes(score))
      if (p.id === 'souldog') for (const score of ['0.0919', '0.0489']) assert(html.includes(score))
      if (p.id === 'goat' || p.id === 'ai-office') assert(html.includes('type="checkbox"'))
    }
  }
})

test('Every career, prize and skill reference has a unique project within its section', () => {
  const background = JSON.parse(read('src/data/background.json'))
  const ids = new Set(data.projects.map((p) => p.id))
  for (const group of [data.career.flatMap((item) => item.projectIds), data.awards.map((item) => item.projectId)]) {
    assert.equal(new Set(group).size, group.length)
    for (const id of group) assert(ids.has(id), id)
  }
  for (const skill of background.skills) assert(ids.has(skill.projectId), skill.ko)
  assert.equal(background.skills.filter(({ projectId }) => projectId === 'review').length, 1)
  for (const lang of ['ko', 'en']) {
    const home = read('dist/' + lang + '/index.html')
    for (const project of new Set(background.skills.map(({ projectId }) => projectId))) {
      assert.equal(home.split('id="skills-' + project + '"').length - 1, 1)
    }
    assert(home.includes('from=skills#execution-scope'))
  }
  for (const [from, present] of [
    ['career', data.career.flatMap((item) => item.projectIds)],
    ['awards', data.awards.map((item) => item.projectId)],
    ['skills', background.skills.map((item) => item.projectId)],
  ]) {
    for (const project of data.projects) {
      const query = selections({ page: 'project', project }, { from })
      assert.equal(query.from, present.includes(project.id) ? from : undefined)
    }
  }
})

test('Both languages surface LangGraph approval and retain the scope tables and Lab fallback', () => {
  const source = read('src/rules/review.mjs')
  const review = data.projects.find(({ id }) => id === 'review')
  const workshop = JSON.parse(read('src/data/workshop.json'))
  const skills = workshop.modules.find(({ id }) => id === 'skills')
  const approval = workshop.skills.find(({ id }) => id === 'approval')
  assert.deepEqual(review.executionScope.map(({ rows }) => rows.length), [5, 5])
  for (const lang of ['ko', 'en']) {
    const html = read(`dist/${lang}/projects/review/index.html`)
    const home = read(`dist/${lang}/index.html`)
    assert(html.includes('id="execution-scope"'))
    const repair = html.slice(html.indexOf('id="selector-repair"'), html.indexOf('id="review-records"'))
    assert.equal((repair.match(/<li\b/g) || []).length, 5)
    const flow = lang === 'ko' ? ['사례 선정', '수정안 생성', '전후 비교', '담당자 승인', '수정안 전달']
      : ['Select cases', 'Propose change', 'Compare results', 'Approval', 'Export proposal']
    for (const term of ['LangGraph', ...flow]) assert(repair.includes(term), term)
    assert(!/emit_patch|verify_ab|SQLite|\.patch/.test(repair))
    assert(repair.includes('data-boundary="approval"'))
    assert(repair.includes(lang === 'ko' ? '승인하면 수정안을 전달' : 'approves the proposal before handoff'))
    assert(html.includes(lang === 'ko' ? '신규 프로그램 수는 최대 3배' : 'up to three times as many new programs'))
    assert(html.includes(review.teaser[lang]))
    assert(repair.includes('module=skills&amp;skill=approval#work-skills'))
    for (const [index, anchor, end] of [[0, 'review-records', 'execution-scope'], [1, 'execution-scope', 'project-nav']]) {
      const section = html.slice(html.indexOf(`id="${anchor}"`), html.indexOf(end, html.indexOf(`id="${anchor}"`) + anchor.length))
      for (const row of review.executionScope[index].rows) assert(section.includes(row.title[lang]))
      assert(!section.includes('<details><summary>' + review.executionScope[index].title[lang]))
    }
    assert(home.includes(review.method[lang]))
    assert(home.includes(data.career.find(({ projectIds }) => projectIds.includes('review')).copy[lang]))
    for (const copy of [skills.title, skills.question, approval.title, approval.source]) {
      assert(html.includes(copy[lang]), copy[lang])
    }
    assert(html.includes('class="lab-scenario-table"'))
    assert(html.includes('<code>VERIFY_PENDING</code>'))
    const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;').replaceAll("'", '&#x27;')
    assert(html.includes('<pre><code>' + escape(source.trim()) + '</code></pre>'))
  }
})

test('Deep studies use five bilingual sections and preserve their demonstrations', () => {
  const deep = JSON.parse(read('src/data/deep-studies.json'))
  assert.deepEqual(Object.keys(deep).sort(), data.projects.map(p => p.id).sort())
  assert.equal(data.projects.filter(p => p.tier === 'core').length, 8)
  const links = {
    review: ['review-demo', 'monitoring', 'lab', 'review-quality', 'review-write', 'selector-repair', 'review-records', 'execution-scope'],
    recommendations: ['recommendation-demo', 'lab'], 'creator-insights': ['partnership-demo', 'lab'],
    facefit: ['replay', 'proof', 'scene-heading'], airnote: ['replay', 'proof', 'scene-heading'],
    batmeori: ['farm-history', 'proof', 'scene-heading'], goat: ['study-title', 'proof'],
    'ai-office': ['study-title', 'proof'], dto: ['study-title', 'dto-flow'],
  }
  for (const lang of ['ko', 'en']) for (const [id, sections] of Object.entries(deep)) {
    assert.equal(sections.length, 5)
    assert(sections.at(-1).evidence[lang], id)
    const steps = sections[0].diagram[lang]
    assert(steps.length >= 3 && steps.length <= 4 && steps.every(([label, action]) => label && action), id)
    assert(sections.some(s => s.table?.rows.length), id)
    const html = read(`dist/${lang}/projects/${id}/index.html`)
    const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;').replaceAll("'", '&#x27;')
    assert(html.indexOf('@view-transition') > 0 && html.indexOf('@view-transition') < html.indexOf('rel="stylesheet"'))
    assert(html.includes('href="#' + sections.at(-1).id + '"'))
    if (id === 'review') {
      assert.equal((html.match(/name="stage"/g) || []).length, 4)
      assert(html.includes('id="map-rule"'))
    } else assert(html.includes('class="deep-diagram"'))
    assert(html.includes('class="deep-table"'))
    for (const section of sections) {
      assert(section.text[lang] && section.title[lang])
      assert(html.includes(escape(section.title[lang])), section.id)
      for (const line of section.text[lang].split('\n')) assert(line && html.includes(escape(line)), section.id)
      assert.equal(html.split(`id="${section.id}"`).length - 1, 1, `${id}/${section.id}`)
    }
    for (const anchor of links[id] ?? ['study-title']) assert.equal(html.split(`id="${anchor}"`).length - 1, 1, `${id}/${anchor}`)
    assert(!html.includes('class="folio-split folio-intro"'))
    if (id === 'dto') for (const term of ['LangGraph', 'trend', 'subtitle', 'analysis', 'recommendations', 'sources']) assert(html.includes(term))
  }
  for (const [id, sections] of Object.entries(deep)) {
    const korean = sections.reduce((count, section) => count + section.text.ko.replaceAll('\n', '').length, 0)
    const english = sections.reduce((count, section) => count + section.text.en.trim().split(/\s+/).length, 0)
    const core = data.projects.find(p => p.id === id).tier === 'core'
    assert(korean >= (core ? 1200 : 700) && korean <= (core ? 2000 : 1100), `${id} Korean: ${korean}`)
    assert(english >= (core ? 250 : 150) && english <= (core ? 420 : 240), `${id} English: ${english}`)
  }
  assert.equal(deep.review[1].table.rows.length, 4)
  assert.equal(deep.review[2].table.rows.length, 5)
  assert.equal(deep.dto[1].table.rows.length, 4)
  for (const lang of ['ko', 'en']) {
    const home = read(`dist/${lang}/index.html`)
    for (const id of ['workshop', 'airnote', 'batmeori', 'facefit']) assert(home.includes(`id="cover-${id}"`), id)
  }
})

test('Review results stay consistent and every workshop choice has its own comparison', () => {
  const review = data.projects.find(p => p.id === 'review')
  const workshop = JSON.parse(read('src/data/workshop.json'))
  assert.equal(review.status.ko, '77% 이상 자동 검수 진행')
  assert.equal(review.development.ko, '같은 기간 팀의 신규 개발 건수 최대 3배')
  assert(review.headline.ko.includes('담당자에게 원문과 이유'))
  const impact = JSON.parse(read('src/data/deep-studies.json')).review.at(-1)
  assert(impact.text.ko.includes('같은 길이의 기간') && impact.text.ko.includes('개발을 마친 신규 프로그램 수'))
  assert(impact.text.en.includes('equal periods'))
  const reviewHtml = read('dist/ko/projects/review/index.html')
  assert.equal(reviewHtml.split(review.headline.ko).length - 1, 1)
  assert(!reviewHtml.includes('class="ws-heading"'))
  assert(!reviewHtml.includes('class="ws-related"'))
  for (const lang of ['ko', 'en']) {
    for (const path of ['', 'projects/review/']) {
      const html = read(`dist/${lang}/${path}index.html`)
      assert(html.includes(review.status[lang]) && html.includes(review.development[lang]))
    }
    const entries = workshop.modules.flatMap(m => m.id === 'skills' ? workshop.skills : m.choices)
    assert.equal(entries.length, 18)
    const comparisons = entries.map(entry => {
      if (entry.id === 'partial-run') {
        assert.equal(entry.saved, 9)
        assert.deepEqual(entry.tasks.map(task => task.state), ['held', 'held', 'error'])
        const html = read(`dist/${lang}/projects/review/index.html`)
        assert(html.includes(lang === 'ko' ? '12건 중 3건 인계' : '3 of 12 items to hand off'))
        for (const task of entry.tasks) {
          assert(html.includes(task.observation[lang]) && html.includes(task.action[lang]))
        }
        return entry.tasks.map(task => task.action[lang]).join('|')
      }
      assert.equal(entry.facts.length, 3)
      assert.notEqual((entry.result ?? entry.sample)[lang], (entry.next ?? entry.source)[lang])
      return entry.facts.map(({ label, value }) => {
        assert(label[lang] && value[lang])
        return value[lang]
      }).join('|')
    })
    assert.equal(new Set(comparisons).size, entries.length)
  }
})

test('Review checks the variant, detects structural changes and preserves the handoff in both locales', () => {
  const { modules } = JSON.parse(read('src/data/workshop.json'))
  const [review, changes] = modules
  const match = review.choices.find(c => c.id === 'accepted')
  const held = review.choices.find(c => c.id === 'stop')
  assert.deepEqual(match.facts.slice(0, 2), held.facts.slice(0, 2))
  assert.notDeepEqual(match.facts[2], held.facts[2])
  for (const lang of ['ko', 'en']) {
    const demo = read(`dist/${lang}/projects/review/index.html`)
    assert(demo.includes(held.next[lang]))
    assert(held.handoff[lang])
    assert(demo.includes(changes.choices.find(c => c.id === 'changed').result[lang]))
    assert(!demo.includes('PRICE CHECK'))
    const retest = JSON.parse(read('src/data/workshop.json')).skills.find(c => c.id === 'replay')
    assert.equal(changes.choices[2].facts[1].value[lang], retest.facts[0].value[lang])
    assert(demo.includes(retest.sample[lang]))
    assert(demo.includes(lang === 'ko' ? '30일간' : 'Over 30 days'))
  }
})
