import React from 'react'
import './handoff-report.css'

export function handoffText({ saved, tasks }, lang) {
  const total = saved + tasks.length
  return lang === 'ko' ? `${total}건 중 ${tasks.length}건 인계` : `${tasks.length} of ${total} items to hand off`
}

export default function HandoffReport({ entry, lang }) {
  const ko = lang === 'ko'
  const { saved, tasks } = entry
  const held = tasks.filter(task => task.state === 'held').length
  const summary = [
    { state: 'saved', count: saved, label: ko ? '저장 확인' : 'Verified saves' },
    { state: 'held', count: held, label: ko ? '근거 확인 필요' : 'Awaiting evidence' },
    { state: 'error', count: tasks.length - held, label: ko ? '처리 오류' : 'Processing error' },
  ]

  return (
    <div className="handoff-report">
      <header className="handoff-report__header">
        <p>{ko ? '검수 마감 인계서' : 'Review handoff report'}</p>
        <span>{ko ? '가상 사례' : 'Sample record'}</span>
      </header>
      <h3 className="ws-result-text">{handoffText(entry, lang)}</h3>
      <div className="handoff-report__bar" style={{ '--items': saved + tasks.length }} aria-hidden="true">
        {summary.map(({ state, count }) => (
          <div key={state} data-state={state} style={{ gridColumn: `span ${count}` }}>
            {Array.from({ length: count }, (_, index) => <span key={index} />)}
          </div>
        ))}
      </div>
      <dl className="handoff-report__counts">
        {summary.map(({ state, count, label }) => (
          <div key={state} data-state={state}>
            <dt>{label}</dt>
            <dd>{count}{ko && '건'}</dd>
          </div>
        ))}
      </dl>
      <ul className="handoff-report__queue" role="list" aria-label={ko ? '인계 항목' : 'Handoff items'}>
        {tasks.map(({ id, state, observation, action }) => (
          <li key={id} data-state={state}>
            <span className="handoff-report__status">
              {state === 'held' ? (ko ? '보류' : 'Hold') : (ko ? '오류' : 'Error')}
            </span>
            <p>
              {observation[lang]} <span aria-hidden="true">→</span>
              <span className="ws-sr">{ko ? ' 다음 조치 ' : ' Next action '}</span>{' '}
              <strong>{action[lang]}</strong>
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
