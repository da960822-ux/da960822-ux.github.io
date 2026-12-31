import { stations } from './data/atlas.mjs'
import data from './data/portfolio.json' with { type: 'json' }
import background from './data/background.json' with { type: 'json' }
import workshop from './data/workshop.json' with { type: 'json' }
import { reviewCases } from './data/review-lab.mjs'

const scenarios = Object.fromEntries(workshop.modules.map(({ id, choices }) => [
  id, (id === 'skills' ? workshop.skills : choices).map(choice => choice.id),
]))
const legacyWorkshop = {
  retry: { pass: 'recheck', blocked: 'batch-block' },
  telegram: { alert: 'pending', incomplete: 'pending', resolved: 'pending', partial: 'pending', same: 'pending' },
  skills: { writing: 'approval', development: 'approval', report: 'approval' },
}
const legacyLab = {
  '000': 'hold', '001': 'hold', '010': 'hold', '011': 'hold',
  '100': 'verify', '101': 'confirmed', '110': 'conflict', '111': 'conflict',
}

function isHighlight(project) {
  return project?.id === 'review' || data.featured.includes(project?.id)
}

export function inGroup(project, group) {
  if (group === 'highlights') return isHighlight(project)
  return !group || group === 'all' || (group === 'core' ? project?.tier === 'core' : project?.group === group)
}

export function selections({ page, project }, raw) {
  const out = {}
  const pick = (key, valid) => {
    if (valid.includes(raw[key])) out[key] = raw[key]
  }
  if (page === 'home') {
    pick('group', [...Object.keys(data.groups), 'highlights', 'core', 'all'])
    pick('engine', ['ai-office', 'batmeori', 'airnote', 'facefit'])
  }
  if (page === 'project') {
    pick('from', ['projects'])
    if (data.career.some((entry) => entry.projectIds.includes(project.id))) pick('from', ['career'])
    if (data.awards.some((entry) => entry.projectId === project.id)) pick('from', ['awards'])
    if (background.skills.some((entry) => entry.projectId === project.id)) pick('from', ['skills'])
    if (project.id === 'review' || data.covers.includes(project.id)) pick('from', ['archive'])
    if (['review', 'recommendations'].includes(project.id)) pick('from', ['intro'])
    if (['review', 'airnote'].includes(project.id)) pick('from', ['questions'])
    if (['airnote', 'facefit', 'batmeori'].includes(project.id)) pick('from', ['featured'])
    if (['ai-office', 'batmeori', 'airnote', 'facefit', 'review'].includes(project.id)) pick('from', ['engineering'])
    if (['review', 'recommendations', 'batmeori'].includes(project.id)) pick('from', ['showcase'])
    if (['review', 'recommendations', 'ai-office', 'dto'].includes(project.id)) pick('from', ['workshop'])
    if (out.from === 'projects' && isHighlight(project)) pick('via', data.featured.includes(project.id) ? ['trial', 'preview'] : ['trial'])
    if (!out.from || out.from === 'projects') {
      pick('group', [project.group, 'all', ...(isHighlight(project) ? ['highlights'] : []), ...(project.tier === 'core' ? ['core'] : [])])
    }
    if (project.id === 'review') {
      pick('stage', ['batch', 'parallel', 'check', 'write'])
      pick('condition', ['unknown', 'explicit-zero', 'equal', 'unconfirmed'])
      pick('panel', ['partial', 'recovered'])
      pick('labCase', Object.keys(reviewCases))
      if (!out.labCase && typeof raw.lab === 'string' && Object.hasOwn(legacyLab, raw.lab))
        out.labCase = legacyLab[raw.lab]
    }
    if (project.id === 'recommendations') {
      pick('unit', ['brand', 'model'])
      pick('rounds', ['first', 'all'])
      pick('sample', ['empty'])
    }
    if (project.id === 'creator-insights') pick('topic', ['product', 'creator'])
    const inputCount = {recommendations: 5, 'creator-insights': 5}[project.id]
    if (inputCount && typeof raw.lab === 'string' && raw.lab.length === inputCount && /^[01]+$/.test(raw.lab)) {
      out.lab = raw.lab
    }
  }
  if (project?.id === 'review' || out.from === 'workshop') {
    if (out.from === 'workshop') pick('via', ['archive', 'questions', 'intro'])
    pick('station', stations.map(([id]) => id))
    pick('module', Object.keys(scenarios))
    const mod = out.module || workshop.defaultModule
    const key = mod === 'skills' ? 'skill' : 'scenario'
    const aliases = legacyWorkshop[mod]
    if (aliases && Object.hasOwn(aliases, raw[key])) out[key] = aliases[raw[key]]
    else pick(key, scenarios[mod])
  }
  return out
}

export function workshopAnchorModule(anchor) {
  const module = anchor.startsWith('work-') && anchor.slice(5)
  return Object.hasOwn(scenarios, module) ? module : undefined
}

export function hasLegacyWorkshopChoice(raw, query) {
  return ['scenario', 'skill'].some(key => query[key] && raw[key] !== query[key])
}

export function suffix(query = {}, anchor = '') {
  const search = new URLSearchParams(Object.entries(query).filter(([, v]) => v)).toString()
  return (search ? '?' + search : '') + (anchor ? '#' + anchor : '')
}

export function links({ lang, root, page }, online = false) {
  return (path = '', query, anchor, locale = lang) => {
    if (path.startsWith('art/')) return root + path
    if (page === 'home' && !path && !query && anchor && locale === lang) return '#' + anchor
    return root + locale + '/' + path + (online ? '' : 'index.html') + suffix(query, anchor)
  }
}
