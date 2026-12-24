import data from './data/portfolio.json' with { type: 'json' }
import background from './data/background.json' with { type: 'json' }

const scenarios = {
  retry: ['pass', 'stop', 'blocked'],
  structure: ['unreadable', 'changed'],
  telegram: ['alert', 'incomplete', 'resolved', 'partial', 'same'],
  skills: ['writing', 'development', 'report'],
}

export function inGroup(project, group) {
  return !group || (group === 'core' ? project?.tier === 'core' : project?.group === group)
}

export function selections({ page, project }, raw) {
  const out = {}
  const pick = (key, valid) => {
    if (valid.includes(raw[key])) out[key] = raw[key]
  }
  if (page === 'home') {
    pick('group', [...Object.keys(data.groups), 'core'])
    pick('engine', ['ai-office', 'airnote', 'facefit'])
  }
  if (page === 'project') {
    pick('from', ['projects'])
    if (data.career.some((entry) => entry.projectIds.includes(project.id))) pick('from', ['career'])
    if (data.awards.some((entry) => entry.projectId === project.id)) pick('from', ['awards'])
    if (background.skills.some((entry) => entry.projectId === project.id)) pick('from', ['skills'])
    if (['airnote', 'goat', 'batmeori'].includes(project.id)) pick('from', ['archive'])
    if (project.id === 'airnote') pick('from', ['questions'])
    if (['airnote', 'facefit', 'batmeori'].includes(project.id)) pick('from', ['featured'])
    if (['ai-office', 'airnote', 'facefit'].includes(project.id)) pick('from', ['engineering'])
    if (['review', 'recommendations', 'batmeori'].includes(project.id)) pick('from', ['showcase'])
    if (['review', 'recommendations'].includes(project.id)) pick('from', ['workshop'])
    if (!out.from || out.from === 'projects') {
      pick('group', [project.group, ...(project.tier === 'core' ? ['core'] : [])])
    }
    if (project.id === 'review') {
      pick('condition', ['unknown', 'explicit-zero', 'equal', 'unconfirmed'])
      pick('panel', ['partial', 'recovered'])
      if (out.from === 'workshop') pick('origin', ['monitoring'])
    }
    if (project.id === 'recommendations') {
      pick('unit', ['brand', 'model'])
      pick('rounds', ['first', 'all'])
      pick('sample', ['empty'])
    }
    if (project.id === 'creator-insights') pick('topic', ['product', 'creator'])
    const inputCount = {review: 3, recommendations: 5, 'creator-insights': 5}[project.id]
    if (inputCount && typeof raw.lab === 'string' && raw.lab.length === inputCount && /^[01]+$/.test(raw.lab)) {
      out.lab = raw.lab
    }
  }
  if (page === 'workshop') pick('from', ['archive', 'questions'])
  if (page === 'workshop' || out.from === 'workshop') {
    if (out.from === 'workshop') pick('via', ['archive', 'questions'])
    pick('module', Object.keys(scenarios))
    const mod = out.module || 'structure'
    pick(mod === 'skills' ? 'skill' : 'scenario', scenarios[mod])
  }
  return out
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
