import React from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import Project from './Project.jsx'
import data from './data/portfolio.json' with { type: 'json' }

export const projects = data.projects
export function render(props) {
  const { lang, page, id } = props
  const p = projects.find((p) => p.id === id)
  const title =
    p?.title[lang] ??
    (page === 'workshop'
      ? lang === 'ko'
        ? '자동화 작업실'
        : 'Automation workshop'
      : page === 'error'
        ? '404'
        : data.profile.header[lang])
  const description =
    p?.summary[lang] ??
    (page === 'workshop'
      ? lang === 'ko'
        ? 'AI 재검증, 구조 변경 감지, 텔레그램 알림과 맞춤 스킬을 가상 예시로 살펴보세요.'
        : 'Try four examples of how I automate everyday decisions, from testing a fix to following up on an alert.'
      : data.profile.description[lang] + ' ' + data.profile.bio[lang])
  return {
    title: page === 'home' ? (lang === 'ko' ? '정연석' : 'Yeonseok Jeong') + ' — ' + title : title + ' — ' + (lang === 'ko' ? '정연석' : 'Yeonseok Jeong'),
    description,
    content: renderToString(<App {...props} Project={Project} />),
  }
}
