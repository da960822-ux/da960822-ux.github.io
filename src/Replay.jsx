import React from 'react'
import { edges, polling } from './data/replays.json'
import './replay.css'

export function StrokeLimits({ elapsed, distance }) {
  return <div className="stroke-limits">
    <span className="signal" data-pass={elapsed <= 280}>Δt ≤ 280 ms · {elapsed <= 280 ? 'PASS' : 'EXCEEDED'}</span>
    <span className="signal" data-pass={distance <= .14}>R ≤ 0.14 · {distance <= .14 ? 'PASS' : 'EXCEEDED'}</span>
  </div>
}

export function TargetRing({ x, y, radius }) {
  return <g stroke="#a6d67a" strokeWidth="1">
    <circle cx={x} cy={y} r={radius} strokeDasharray="4 5" fill="#a6d67a09" />
    <path d={`M${x - radius - 5} ${y}h10 M${x + radius - 5} ${y}h10 M${x} ${y - radius - 5}v10 M${x} ${y + radius - 5}v10`} />
  </g>
}

export function StrokeReplay({ ko }) {
  return (
    <section className="film-study replay" id="replay" tabIndex={-1}>
      <figure className="stroke-lab instrument">
        <figcaption>{ko ? '시간과 거리 조합을 선택하세요' : 'Select elapsed time and distance'}</figcaption>
        <fieldset>
          <legend className="sr-only">{ko ? '판서 입력' : 'Stroke inputs'}</legend>
          {edges.map(({ elapsed, distance, phase }, i) => {
            const join = phase === 'bridge'
            return (
              <React.Fragment key={i}>
                <label>
                  <input type="radio" name="stroke" defaultChecked={i === 0} aria-controls={'stroke-' + i} />
                  {elapsed} ms · {distance}
                </label>
                <div id={'stroke-' + i} className="stroke-result">
                  <svg viewBox="0 0 360 160" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
                    <TargetRing x={140} y={80} radius={70} />
                    <path d="M8 105 Q72 28 140 80" />
                    <circle className="stroke-point" cx="140" cy="80" r="3" fill="currentColor" />
                    <g stroke="#ff985e">
                      {join && <path className="stroke-join" pathLength="1" d="M140 80 H205" />}
                      <g transform={distance > 0.14 ? 'translate(10 0)' : undefined}>
                        <path d="M205 80 Q275 128 340 45" />
                        <circle className="stroke-point" cx="205" cy="80" r="4" fill="#ff985e" />
                      </g>
                    </g>
                  </svg>
                  <StrokeLimits elapsed={elapsed} distance={distance} />
                  <b>{join ? (ko ? '획 연결' : 'Connect') : (ko ? '새 획 시작' : 'Restart')}</b>
                  <span>{ko ? ['두 조건 충족', '시간 초과', '거리 초과', '시간·거리 초과'][i]
                    : ['Both within limits', 'Too late', 'Too far', 'Too late and too far'][i]}</span>
                </div>
              </React.Fragment>
            )
          })}
        </fieldset>
      </figure>
      <div>
        <h2>{ko ? '1ms 차이로 선이 끊기는 이유' : 'Why a single millisecond breaks the line'}</h2>
        <p>{ko
          ? '손을 빨리 찾더라도 멀리 이동했다면 두 점 사이에 의도하지 않은 선이 그어집니다. 이 시험에서는 마지막 점을 찍고 280ms 이내에 돌아오고, 정규화한 두 좌표 사이의 거리가 0.14 이하여야만 획을 잇도록 했습니다.'
          : 'A quick return can still leave a stray line if the hand moved too far. This test requires both a return within 280 ms of the last point and a distance of at most 0.14 between normalized coordinates.'}</p>
        <p>{ko
          ? '거리를 0.13으로 고정하면 280ms에는 이어지고 281ms에는 끊깁니다. 시간을 280ms로 고정해도 거리를 0.15로 늘리면 새 획이 시작됩니다.'
          : 'At a distance of 0.13, the stroke connects at 280 ms and restarts at 281 ms. Hold time at 280 ms and increase the distance to 0.15 to see a restart.'}</p>
        <small>{ko
          ? '공개 판서 엔진을 로컬에서 실행했습니다. 엔진에 전달한 손바닥 크기는 정규화 좌표 단위로 0.12에 고정해 경과 시간과 이동 거리만 바꿨습니다. 곡선은 판정 결과를 설명하는 그림입니다.'
          : 'The published engine ran locally with palm size fixed at 0.12 in normalized coordinate units. Only elapsed time and distance varied. The curves illustrate the decisions.'}</small>
      </div>
    </section>
  )
}

export function PollingReplay({ ko }) {
  const examples = ko ? [
    ['일시 오류가 네 번 연속 발생', '세 번 더 요청한 뒤 네 번째 오류를 호출한 쪽으로 전달합니다.'],
    ['중간에 정상 대기 응답 도착', '202 응답으로 연속 오류 횟수가 초기화됩니다. 다음 503에서는 다시 1초부터 기다립니다.'],
    ['재시도 대상이 아닌 오류', '400 응답은 기다리지 않고 바로 오류로 전달합니다.'],
    ['서버가 5초 대기를 지정', '429 응답에 지정한 5초를 기다린 뒤 다시 요청해 200 응답을 받습니다.'],
  ] : [
    ['Four transient failures in a row', 'After three retries the fourth error is returned to the caller.'],
    ['A pending response in between', 'The 202 response resets the consecutive failure count. The next 503 starts again at one second.'],
    ['A non-retryable failure', 'The 400 error reaches the caller without a delay.'],
    ['A five-second delay requested', 'The 429 response specifies a five-second wait. The next request returns 200.'],
  ]
  return (
    <section className="film-study replay" id="replay" tabIndex={-1}>
      <figure className="poll-lab instrument">
        <figcaption>{ko ? '응답별 재시도 기록 · 모의 API' : 'Recorded retry sequences · mock API'}</figcaption>
        {polling.map(({ events, waitLog, actual }, i) => (
          <details key={i} open={i === 0}>
            <summary>{examples[i][0]} <span data-pass={actual === 200}>HTTP {actual}</span></summary>
            <ol>
              {events.map((status, j) => (
                <li key={j}>
                  <b className="signal" data-pass={status < 400} data-http={status}>{status} {
                    status === 202 ? 'RESET' : status === 200 ? 'PASS' : status === 400 ? 'HALT' :
                    j === events.length - 1 ? 'STOP' : 'RETRY'
                  }</b>
                  <span className="poll-scale" aria-hidden="true">
                    <i style={{ width: ((waitLog[j] ?? 0) / 5000 * 100) + '%' }} />
                  </span>
                  <small>{waitLog[j] ? waitLog[j] / 1000 + 's' : (ko ? '종료' : 'End')}</small>
                </li>
              ))}
            </ol>
            <p>{examples[i][1]}</p>
          </details>
        ))}
      </figure>
      <div>
        <h2>{ko ? '분석 대기와 조회 실패를 구분하는 이유' : 'A pending analysis is a valid response'}</h2>
        <p>{ko
          ? '분석이 오래 걸린다는 이유로 재시도 기회를 모두 써 버리면 결과가 준비돼도 화면에서 받을 수 없습니다. 정상 응답을 받으면 연속 오류 횟수를 초기화하고, 일시 오류가 연달아 발생할 때만 대기 시간을 늘립니다.'
          : 'If normal processing consumed the retry budget, a long analysis could fail just before the result was ready. A valid response resets the consecutive error count. Repeated temporary errors increase the delay.'}</p>
        <small>{ko
          ? '공개 조회 함수를 로컬에서 실행했습니다. 응답과 타이머는 모의 입력이며 기본 간격은 1초, 분석 대기는 202로 설정했습니다. 표시한 시간은 함수가 요청한 대기 시간입니다.'
          : 'Recorded locally with the published polling function, mock responses and simulated timers. This test uses a one-second interval and 202 for pending. Durations are requested delays.'}</small>
      </div>
    </section>
  )
}
