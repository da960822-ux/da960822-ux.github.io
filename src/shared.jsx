import React from 'react'
import data from './data/portfolio.json' with { type: 'json' }

export const number = (n) => String(n).padStart(2, '0')
export const projectMap = Object.fromEntries(data.projects.map((p) => [p.id, p]))
export function ReviewResults({ lang }) {
  const { status, development } = projectMap.review
  return <strong className="work-result">
    <span>{lang === 'ko' ? '30일간 ' : 'Over 30 days · '}{status[lang]}</span>
    <span>{development[lang]}</span>
    <small>{lang === 'ko' ? '자동화 전후 동일 기간의 팀 개발 업무량 비교' : 'Development work completed over equal periods before and after automation'}</small>
  </strong>
}

export function projectName(id, lang) {
  if (id === 'history-match') return lang === 'ko' ? '5·18 인물 매칭' : 'May 18 archive'
  if (id === 'electricity') return lang === 'ko' ? '전력사용량 예측' : 'Energy forecasts'
  if (id === 'districts' && lang === 'en') return 'District analysis'
  return projectMap[id].title[lang].split(' · ')[0]
}
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
      <rect width="48" height="48" rx="11" fill="#29330b" />
      <g className="mark-corners" fill="none" stroke="#ecebe7" strokeOpacity=".36" strokeWidth="1.5">
        <path d="M6 13V9a3 3 0 0 1 3-3h4m22 0h4a3 3 0 0 1 3 3v4m0 22v4a3 3 0 0 1-3 3h-4m-22 0H9a3 3 0 0 1-3-3v-4" />
      </g>
      <path className="mark-signal" fill="none" stroke="#ecebe7" strokeWidth="5.2" strokeLinejoin="round"
        d="m8.5 12 7.5 12 5-8c1.8-2.9 4-3.5 7-3.5H31M16 24v13.6M21.5 35h10.3a5.5 5.5 0 0 0 0-11h-2.6a5.75 5.75 0 0 1 0-11.5" />
      <circle className="mark-node" cx="37" cy="12.5" r="3.25" fill="#ffb68a" />
    </svg>
  )
}
export function Arrow({ up = false }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={'arrow' + (up ? ' up' : '')}
      aria-hidden="true"
    >
      <path d="M3 17 17 3M4 3h13v13" />
    </svg>
  )
}
export function External({ lang, url, children, magnetic }) {
  return (
    <a className="ink-link" href={url} target="_blank" rel="noopener noreferrer"
      data-magnetic={magnetic ? '' : undefined}>
      {magnetic ? <span className="external-label">{children} <Arrow /></span> : <>{children}<Arrow /></>}
      <span className="sr-only">{lang === 'ko' ? '새 탭에서 열기' : 'Opens in a new tab'}</span>
    </a>
  )
}
