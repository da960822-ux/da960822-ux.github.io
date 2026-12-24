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
