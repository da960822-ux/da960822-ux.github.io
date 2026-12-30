import React from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import Project from './Project.jsx'
import data from './data/portfolio.json' with { type: 'json' }

export const projects = data.projects
export function render(props) {
  const { lang, page, id } = props
  const p = projects.find((p) => p.id === id)
  const title = p?.title[lang] ?? (page === 'error' ? '404' : data.profile.header[lang])
  const description = p?.summary[lang] ?? data.profile.description[lang] + ' ' + data.profile.bio[lang]
  return {
    title: page === 'home' ? (lang === 'ko' ? '정연석' : 'Yeonseok Jeong') + ' — ' + title : title + ' — ' + (lang === 'ko' ? '정연석' : 'Yeonseok Jeong'),
    description,
    content: renderToString(<App {...props} Project={Project} />),
  }
}
