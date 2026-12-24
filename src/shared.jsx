import React from 'react'
import data from './data/portfolio.json' with { type: 'json' }

export const number = (n) => String(n).padStart(2, '0')
export const projectMap = Object.fromEntries(data.projects.map((p) => [p.id, p]))
export function projectName(id, lang) {
  if (id === 'history-match') return lang === 'ko' ? '5·18 인물 매칭' : 'May 18 archive'
  if (id === 'electricity') return lang === 'ko' ? '전력사용량 예측' : 'Energy forecasts'
  if (id === 'districts' && lang === 'en') return 'District analysis'
  return projectMap[id].title[lang].split(' · ')[0]
}
export function Mark() {
  return (
    <svg
      viewBox="0 0 94 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      className="mark"
      aria-hidden="true"
    >
      <g transform="rotate(-4 47 20)">
        <ellipse cx="47" cy="20" rx="45" ry="17" />
        <ellipse cx="55" cy="20" rx="37" ry="17" />
        <ellipse cx="63" cy="20" rx="29" ry="17" />
      </g>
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
export function External({ lang, url, children }) {
  return (
    <a className="ink-link" href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <Arrow />
      <span className="sr-only">{lang === 'ko' ? '새 탭에서 열기' : 'Opens in a new tab'}</span>
    </a>
  )
}
