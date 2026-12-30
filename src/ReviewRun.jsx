import React, { useEffect, useState } from 'react'
import './review-run.css'

// Each column represents an event, not an elapsed time or an observed run.
const products = [
  ['A', 'FFVQWDDDD'],
  ['B', 'FVWDDDDDD'],
  ['C', 'FFFFVQWPD'],
  ['D', 'FVVWDDDDD'],
  ['E', 'FFVVHHHHH'],
]
const phase = {
  F: ['원문 조회', 'Fetch source'], V: ['판정 검증', 'Check verdict'],
  Q: ['저장 대기', 'Queued'], W: ['저장 중', 'Writing'],
  P: ['저장 재확인', 'Reconciling'], D: ['저장 확인', 'Confirmed'], H: ['근거 부족 · 보류', 'Held for evidence'],
}
const sequence = [
  ['다섯 상품의 원문을 동시에 엽니다. 한 상품은 한 작업공간에서만 확인합니다.', 'Five products open at once, each owned by one workspace.'],
  ['B의 근거가 먼저 도착합니다. 다른 네 상품을 기다리지 않고 B부터 판정합니다.', 'B has evidence first. Its check starts while the other four pages are still loading.'],
  ['B를 저장하는 동안 A와 D의 인용을 검증합니다. C는 아직 원문을 읽는 중입니다.', 'B is being written while A and D are checked. C is still loading.'],
  ['B의 저장을 확인하고 D를 씁니다. 저장 차례가 겹친 A는 기다립니다.', 'B is confirmed. D takes the single writer and A waits in the queue.'],
  ['D의 저장을 확인하고 A를 씁니다. E는 원문과 인용이 달라 값을 그대로 둡니다.', 'D is confirmed and A is being written. E stays unchanged because the quote conflicts with the source.'],
  ['A까지 저장이 확인됐습니다. C도 판정을 마치고 저장 직전의 원본과 백업을 확인합니다.', 'A is confirmed. C has passed verification and checks its original value and backup before writing.'],
  ['C의 정정 요청을 보냅니다. 응답이 끊겨도 같은 요청을 바로 다시 보내지 않습니다.', 'C is submitted. If its response is lost, the system does not repeat the request immediately.'],
  ['C의 응답이 끊겼습니다. 변경된 값과 이번 요청의 정정 이력을 함께 찾아봅니다.', 'C lost its response. The reviewer checks the value and the change history for this request.'],
  ['C의 값과 정정 이력이 모두 맞습니다. 네 건의 저장을 확인하고 E 한 건은 보류로 남깁니다.', 'C’s value and change record match. Four writes are confirmed and E remains on hold.'],
]

export default function ReviewRun({ lang, ready }) {
  const en = Number(lang === 'en')
  const [at, seek] = useState(0)
  const [running, play] = useState(false)
  const end = sequence.length - 1
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      if (at + 1 === end) play(false)
      seek(at + 1)
    }, 1600)
    return () => clearTimeout(timer)
  }, [at, running, end])
  function go(i) { play(false); seek(i) }
  const confirmed = products.filter(([, steps]) => steps[at] === 'D').length
  return <section className="review-run" id="parallel-run" aria-labelledby="run-title" tabIndex={-1}>
    <div className="run-intro">
      <span>{en ? 'SIMULATION  /  FIVE PRODUCTS' : '가상 시연  /  상품 5건'}</span>
      <h2 id="run-title">{en ? 'What if C takes longer?' : 'C의 응답이 늦어도 B는 먼저 저장됩니다'}</h2>
      <p>{en ? 'Up to five source lookups and five model calls can run in parallel. One writer handles verified changes. The steps show order, not measured speed.' : '원문 조회와 AI 호출은 각각 최대 5개까지 동시에 진행합니다. 저장은 한 번에 한 건만 처리합니다. 아래 순서는 이해를 돕기 위한 예시이며 실제 처리 시간을 나타내지 않습니다.'}</p>
      {ready && <div className="run-controls">
        <button type="button" onClick={() => {
          if (at === end) seek(0)
          play(!running)
        }}>{running ? (en ? 'Pause' : '일시정지') : at === end ? (en ? 'Replay' : '다시 재생') : (en ? 'Play' : '순서 재생')}</button>
        <button type="button" disabled={!at} onClick={() => go(at - 1)}>{en ? 'Back' : '이전'}</button>
        <button type="button" disabled={at === end} onClick={() => go(at + 1)}>{en ? 'Next' : '다음'}</button>
      </div>}
    </div>
    <div className="run-board">
      <div className="run-meta">
        <span>{en ? 'Event' : '처리 순서'} {at + 1} / {sequence.length}</span>
        <strong>{en ? 'Confirmed' : '저장 확인'} {confirmed} / 5</strong>
      </div>
      {products.map(([name, steps]) => <div key={name} className="run-lane" data-phase={steps[at]}>
        <b>{name}</b>
        <div aria-hidden="true">{Array.from(steps, (value, i) => <i key={i} data-past={i <= at} data-now={i === at} data-step={value} />)}</div>
        <span>{phase[steps[at]][en]}</span>
      </div>)}
      {ready && <input type="range" aria-label={en ? 'Review event' : '검수 순서 이동'} min="0" max={end} value={at} onChange={e => go(Number(e.target.value))} />}
      <p role="status" aria-atomic="true">{sequence[at][en]}</p>
    </div>
  </section>
}
