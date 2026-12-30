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
        ? '상품 데이터 누락을 찾고 판매처 원문에서 확인한 뒤 한 건씩 저장하는 자동화 시스템입니다. 전체 도면과 18개 가상 사례를 살펴보세요.'
        : 'Explore the system map and 18 simulations of parallel source checks, verified writes and independent repairs.'
      : data.profile.description[lang] + ' ' + data.profile.bio[lang])
  return {
    title: page === 'home' ? (lang === 'ko' ? '정연석' : 'Yeonseok Jeong') + ' — ' + title : title + ' — ' + (lang === 'ko' ? '정연석' : 'Yeonseok Jeong'),
    description,
    content: renderToString(<App {...props} Project={Project} />),
  }
}
