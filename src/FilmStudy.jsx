import React from 'react'
import { useTrialState } from './trial-state.js'
import { PollingReplay, StrokeReplay, StrokeLimits, TargetRing } from './Replay.jsx'
import { trace } from './data/replays.json'
import { initialGesture, gestureReducer } from './gesture.mjs'
import './film-study.css'

function validGesture(saved) {
  return Number.isSafeInteger(saved?.page) && saved.page > 0 && Number.isSafeInteger(saved.attempt) &&
    ['idle', 'brief', 'advanced', 'blocked', 'first', 'previous', 'cancelled'].includes(saved.phase)
}

export function Presenter({ ko, ready, home = false, cue, stopCue }) {
  const [manual, change] = useTrialState('gesture', initialGesture, validGesture,
    state => state.phase === 'recognizing' ? { ...state, phase: 'idle' } : state)
  function dispatch(action) {
    const now = Date.now()
    change(state => gestureReducer(cue ? { ...cue, attempt: state.attempt } : state, { ...action, now }))
  }
  const { phase, page, attempt } = cue || manual
  const tracking = !cue && phase === 'recognizing'
  const id = home ? 'airnote-gesture-home' : 'airnote-gesture-demo'
  const label = (k, e) => ko ? k : e
  const back = !cue && manual.back
  const recognitionDuration = back ? 520 : 760
  const [title, message] = {
    idle: label(['다음 손짓을 기다립니다', '오른쪽으로 쓸어 다음 장을 열어 보세요.'],
      ['Ready for a gesture', 'Swipe right to advance.']),
    brief: label(['현재 장 유지', '이동 거리가 짧아 넘기지 않았습니다.'],
      ['Slide stays put', 'The gesture was too short to count as a swipe.']),
    recognizing: back
      ? label(['엄지 유지 중', '인식 중에 손을 내리면 체험을 취소합니다.'], ['Holding thumb up', 'Lower your hand to cancel.'])
      : label(['오른쪽으로 쓸기', '손 모양과 이동 방향, 속도를 확인합니다.'], ['Swiping right', 'Checking pose, direction and speed.']),
    advanced: label(['한 장 넘김', '1초 안에 다시 쓸면 다음 장으로 넘어가지 않습니다.'],
      ['Advanced one slide', 'Repeat swipes within a second are ignored.']),
    previous: label(['이전 장으로 이동', '엄지 동작을 520ms 이상 유지했습니다.'], ['Back one slide', 'You held your thumb up for at least 520 ms.']),
    first: label(['첫 장입니다', '다음 장을 먼저 열어 보세요.'], ['First slide', 'Advance before going back.']),
    cancelled: label(['동작 취소', '인식 도중 손을 내려 현재 장을 유지합니다.'], ['Cancelled', 'Hand lowered. Slide unchanged.']),
    blocked: label(['중복 명령 차단', '마지막 장 전환에서 1초가 지나면 다시 쓸 수 있습니다.'],
      ['Repeat blocked', 'Try again one second after the last advance.']),
  }[phase]
  // Keep the last illustrated slide when playback leaves the gesture scene.
  React.useEffect(() => {
    if (!cue) return
    change(state => ({
      ...cue,
      phase: cue.phase === 'recognizing' ? 'idle' : cue.phase,
      attempt: state.attempt + 1,
    }))
  }, [cue, change])

  const shape = (page - 1) % 3
  const theme = ['#fff6dc', '#ced9ab', '#e4b095'][shape]
  const pageNumber = String(page).padStart(2, '0')

  React.useEffect(() => {
    if (!tracking) return
    if (!ready) {
      dispatch({ type: 'lower' })
      return
    }
    const delay = back && manual.lastBack
      ? Math.max(recognitionDuration, manual.lastBack + 1200 - Date.now()) : recognitionDuration
    const timeout = window.setTimeout(() => dispatch({ type: 'recognize', attempt }), delay)
    return () => window.clearTimeout(timeout)
  }, [ready, tracking, attempt, recognitionDuration, manual.lastBack])

  return (
    <figure className="presenter" id={id} tabIndex={-1} data-synced={cue ? true : undefined} data-phase={phase} data-slide={page}
      style={{ '--recognition-duration': recognitionDuration + 'ms' }}>
      <figcaption>
        <strong>{label('슬라이드를 넘기는 손짓', 'Which gestures change slides?')}</strong>
        <small>{cue ? label('영상에 맞춘 동작 예시', 'Illustration synced to video') : label('동작 예시', 'Illustration')}</small>
      </figcaption>
      <svg viewBox="0 0 360 162" aria-hidden="true" fill="currentColor">
        <defs><clipPath id={id + '-screen'}><rect x="104" y="18" width="149" height="85" /></clipPath></defs>
        <path fill="#e2e1d6" d="M0 0h360v162H0z" />
        <path d="M14 117H346M183 9v6" fill="none" stroke="currentColor" />
        <rect x="100" y="14" width="157" height="93" rx="2" />
        <g clipPath={'url(#' + id + '-screen)'}>
          <path fill={theme} d="M104 18h149v85H104z" />
          <g className="presenter-frame" key={page}>
            <text x="114" y="68" fontSize="50" fontWeight="850" letterSpacing="-3"
              textLength={pageNumber.length > 2 ? 61 : undefined} lengthAdjust="spacingAndGlyphs">{pageNumber}</text>
            <path d="M116 80h55m-55 7h35" stroke="currentColor" strokeWidth="3" />
            {shape === 0 && <circle fill="#bf491a" cx="214" cy="61" r="25" />}
            {shape === 1 && <path fill="#bf491a" d="m184 86 30-50 30 50Z" />}
            {shape === 2 && <path fill="#bf491a" d="m214 33 27 28-27 28-27-28Z" />}
          </g>
        </g>
        <path d="M19 92h62v5H19zM24 96h4v21h-4zM72 96h4v21h-4zM30 64h38l-4 23H34zM27 88h45v3H27z" />
        <circle cx="49" cy="75" r="2" fill="#e2e1d6" />
        <ellipse cx="293" cy="117" rx="31" ry="3" fill="#c6c4b7" />
        <path d="m281 79-4 31-7 4v3h15l7-30 8 24-2 6h16l-6-8-5-30Z" />
        <g fill="#913813"><rect x="284" y="38" width="12" height="14" rx="5"/><circle cx="289" cy="31" r="12"/></g>
        <path d="M276 31q-2-13 12-15 17-1 15 19l-5 5-4-12-5-5-3 4-11 4" />
        <path fill="#d65620" d="M281 46q10 6 17 0 10 0 13 13l5 21-8 2-5-19 2 23h-27l1-28-9 6-5-8Z" />
        <path d="M309 82h7l-1 7q-4 5-6 0Z" fill="#913813"/>
        <g className="presenter-arm">
          <path d="m272 57-15 8-12-15" stroke="#d65620" fill="none" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m244 48-6-6m3 4-1-9" stroke="#913813" fill="none" strokeWidth="5" strokeLinecap="round" />
        </g>
        <g className="presenter-target" fill="none" strokeWidth="1.5">
          <path d="M246 18h-5v5m17-5h5v5m-22 12v5h5m17-5v5h-5" />
          <circle cx="252" cy="29" r="2" />
        </g>
        {[29,89,149,209,269,329].map((x,i) => <g key={x} transform={'translate(' + x + ' ' + (i % 2 ? 128 : 137) + ')'}>
          <circle r="10"/><path d="M-22 25Q-21 10 0 10T22 25v9h-44Z"/>
        </g>)}
      </svg>
      <div className="presenter-meter" aria-hidden="true"><span key={attempt} /></div>
      <div className="presenter-options" role="group" onClickCapture={stopCue} aria-label={label('손동작 선택', 'Choose a gesture')}
        onKeyDown={event => { if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault() }}>
        <button type="button" disabled={!ready} data-gesture="brief" data-active={phase === 'brief'}
          onClick={() => dispatch({ type: 'brief' })}>{label('짧은 손짓', 'Brief gesture')}</button>
        <button type="button" disabled={!ready} data-gesture="swipe" data-active={(tracking && !back) || phase === 'advanced'}
          onClick={() => dispatch({ type: 'swipe' })}>{label('오른쪽으로 쓸기', 'Swipe right')}</button>
        <button type="button" disabled={!ready} data-gesture="hold" data-active={tracking && back}
          onClick={() => dispatch({ type: 'hold' })}>{label('엄지 들고 뒤로', 'Hold thumb up')}</button>
        <button type="button" disabled={!ready} data-gesture={tracking ? 'lower' : 'reset'}
          onClick={() => dispatch({ type: tracking ? 'lower' : 'reset' })}>
          {tracking ? label('손 내리기', 'Lower hand') : label('처음부터', 'Reset')}
        </button>
      </div>
      <output aria-atomic="true">
        <span className="presenter-result"><b>{title}</b><small>{label('슬라이드', 'Slide')} {pageNumber}</small></span>
        <span>{message}</span>
      </output>
      {!home && <div className="gesture-proof">
        <a className="ink-link" href="#airnote-gesture">{label('장 전환 기준과 시험 결과', 'Slide rules and tests')} ↓</a>
        <a className="ink-link" href="#proof">{label('구현 코드', 'Source code')} ↓</a>
      </div>}
    </figure>
  )
}

function DecisionRows({ rows }) {
  return (
    <dl className="film-decisions">
      {rows.map(([condition, action]) => (
        <div key={condition}>
          <dt>{condition}</dt>
          <dd>{action}</dd>
        </div>
      ))}
    </dl>
  )
}

function FarmStudy({ ko, children }) {
  return (
    <>
      <section className="film-study">
        <figure className="field-slip instrument">
          <figcaption>{ko ? '합성 음성 시험에서 빠진 작업' : 'A missing step in the synthetic speech test'}</figcaption>
          <dl>
            <div>
              <dt>{ko ? '원음' : 'Spoken'}</dt>
              <dd><b lang="ko"><em>캐</em>서</b><span className="signal">{ko ? '수확' : 'Harvest'}</span></dd>
            </div>
            <div>
              <dt>{ko ? '오인식' : 'Misheard'}</dt>
              <dd><b lang="ko"><em>해</em>서</b><span className="signal" data-pass={false}>{ko ? '수확 누락' : 'Harvest omitted'}</span></dd>
            </div>
          </dl>
        </figure>
        <div>
          <h2>{ko ? '전달하기 전에 농장주가 확인하는 이유' : 'Why the farmer checks the instructions first'}</h2>
          <p>{ko
            ? '시연 영상 16초에는 AI가 발화를 정리합니다. 19초에 작업 목록과 수량이 나오고 20초에는 원음 듣기와 전달 버튼이 보입니다. 이 확인 단계에서 음성 인식으로 빠진 작업이 번역·전달되기 전에 지시를 보완할 수 있습니다.'
            : 'The demo shows processing at 0:16, the tasks and quantity at 0:19, and replay and send controls at 0:20. This review lets the farmer restore any steps the transcription missed before the instructions are translated and sent.'}</p>
          <DecisionRows rows={ko ? [
            ['지시가 빠졌거나 불명확함', '확인이 필요한 항목을 표시합니다. 농장주가 내용을 채우거나 현장에서 알려 주기로 정합니다.'],
            ['농장주가 내용을 확인함', '각 작업에 맞는 영상을 연결하고, 수량과 장소를 근로자의 언어로 안내합니다.'],
            ['전달한 지시가 바뀜', '두 언어의 안내를 바꿉니다. 이전 확인은 당시 지시에 남기고, 새 지시를 다시 확인받습니다.'],
          ] : [
            ['Missing or unclear details', 'Flag the gap so the farmer can fill it in or explain it in the field.'],
            ['Farmer confirms the instruction', 'Match a clip to each task and provide quantities and locations in the worker’s language.'],
            ['A sent instruction changes', 'Update both translations. Keep the earlier acknowledgment on its revision and request a new one.'],
          ]} />
          <a className="ink-link" href="#farm-history">{ko ? '수량이 바뀐 예시 보기' : 'See a sample revision'} ↓</a>
          <a className="ink-link" href="#scene-heading">{ko ? '영상에서 장면 선택' : 'Choose a video scene'} ↑</a>
        </div>
      </section>
      {children}
    </>
  )
}

function StrokeStudy({ ko }) {
  return (
    <>
      <div id="airnote-stroke" tabIndex={-1}><StrokeReplay ko={ko} /></div>
      <details className="stroke-evidence">
        <summary>{ko ? '공개 회귀 시험 두 건과 비교하기' : 'Compare with the two published regression cases'}</summary>
        <section className="film-study">
          <figure className="stroke-proof instrument">
            <figcaption>{ko ? '판서 코드의 두 가지 시험 입력' : 'Two test cases for the pen tool'}</figcaption>
            {trace.map(({lastSeenAt, at, lost, elapsed, dist, action}) => {
              const near = action === 'bridge'
              return (
              <div key={at}>
                <p>
                  <span>{lastSeenAt} → {at} ms · {elapsed} ms</span>
                  <b>{near ? (ko ? '가까이 복귀 · 획 연결' : 'Near · continue') : (ko ? '멀리 복귀 · 새 획' : 'Far · restart')}</b>
                </p>
                <svg viewBox="0 0 440 116" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
                  <TargetRing x={164} y={58} radius={50} />
                  <path d="M7 62Q54 49 97 57T164 58" strokeWidth="5" />
                  <circle className="stroke-point" cx="164" cy="58" r="4" fill="currentColor" />
                  <g stroke="#ff985e">
                    {near ? (
                      <>
                        <path d="M164 58 L175 56Q233 49 297 55T429 54" strokeWidth="5" />
                        <circle className="stroke-point" cx="175" cy="56" r="4" strokeWidth="3" />
                      </>
                    ) : (
                      <>
                        <circle className="stroke-point" cx="396" cy="72" r="5" strokeWidth="3" />
                        <path d="M396 72Q417 68 429 70" strokeWidth="5" />
                      </>
                    )}
                  </g>
                </svg>
                <StrokeLimits elapsed={elapsed} distance={dist} />
                <small>{ko ? '추적 끊김' : 'Tracking lost'} {lost} ms · {ko ? '이동 거리' : 'Distance'} {dist}</small>
              </div>
            )})}
            <small>{ko
              ? '경과 시간은 마지막 점을 기록한 시각부터 셉니다. 첫 시험에서는 180ms에 추적이 끊겼지만, 마지막 점은 100ms에 찍혔습니다.'
              : 'Time starts at the last recorded point. The first test loses tracking at 180 ms, but the last point was recorded at 100 ms.'}</small>
          </figure>
          <div>
            <h2>{ko ? '마지막 점에서 다시 이을지 결정하는 두 조건' : 'When to join the last point to the next one'}</h2>
            <p>{ko
              ? '공개 테스트는 120ms 뒤 가까운 위치로 돌아온 경우와 680ms 뒤 먼 위치로 돌아온 경우를 비교합니다. 위의 네 가지 입력은 시간과 거리의 영향을 따로 보기 위해 추가로 재현한 사례입니다.'
              : 'The published test compares a nearby return after 120 ms with a distant one after 680 ms. I replayed the four inputs above separately to isolate the effects of time and distance.'}</p>
            <a className="ink-link" href="#scene-heading">{ko ? '영상에서 장면 선택' : 'Choose a video scene'} ↑</a>
          </div>
        </section>
      </details>
    </>
  )
}

function InterviewStudy({ ko }) {
  return (
    <>
      <section className="film-study">
        <figure className="interview-flow instrument">
          <figcaption>{ko ? '답변 한 건의 처리 과정 · 설명용 상태도' : 'How one answer moves through the app · diagram'}</figcaption>
          <ol>
            <li><span>0:40</span><b>{ko ? '준비' : 'Set up'}</b><div>{ko ? '카메라와 마이크 점검' : 'Check video and audio'}</div></li>
            <li><span>0:55</span><b>{ko ? '질문' : 'Question'}</b><div>{ko ? '질문을 듣고 답변 준비' : 'Listen and prepare an answer'}</div></li>
            <li><span>1:08</span><b>{ko ? '녹화 중' : 'Recording'}</b><div>{ko ? '현재 답변의 영상 수집' : 'Capture the current answer'}</div></li>
            <li className="wait-step">
              <span>API</span><b>{ko ? '분석 대기' : 'Wait'}</b>
              <div>{ko ? '결과가 준비됐는지 조회' : 'Check for a result'}
                <small>{ko ? '일시 오류 시 최대 3회 재조회' : 'Temporary error · up to 3 retries'}</small>
              </div>
            </li>
            <li><span>1:11</span><b>{ko ? '결과' : 'Results'}</b><div>{ko ? '지난 면접과 연습 기록' : 'Interview and practice history'}</div></li>
            <li><span>1:15</span><b>{ko ? '소개' : 'Preview'}</b><div>{ko ? '답변에서 연습할 부분 찾기' : 'Find moments to practice'}</div></li>
          </ol>
          <small>{ko
            ? '시각은 시연 영상의 장면 시작점입니다. 분석 대기와 오류 처리는 코드에 근거해 그렸습니다.'
            : 'Times refer to scenes in the demo. The wait and retry paths come from the code.'}</small>
        </figure>
        <div>
          <h2>{ko ? '질문을 듣고 답한 뒤, 피드백이 나오기까지' : 'From the interview question to feedback'}</h2>
          <p>{ko
            ? '55초에는 질문을 듣고, 1분 8초에는 답변을 녹화하고 있습니다. 1분 11초에는 면접 기록이 나오고, 1분 15초에는 답변 영상을 보며 연습할 부분을 찾는 기능을 소개합니다. 답변 하나의 재생 파일과 분석 결과가 준비되는 시점이 다르므로, 화면은 녹화 종료와 분석 완료를 각각 표시합니다.'
            : 'The question arrives at 0:55, the answer is still being recorded at 1:08, and the results list appears at 1:11. The segment at 1:15 introduces the answer review feature. The playback file and the analysis can become available at different times, so the UI tracks recording completion and analysis completion separately.'}</p>
          <a className="ink-link" href="#scene-heading">{ko ? '영상에서 장면 선택' : 'Choose a video scene'} ↑</a>
        </div>
      </section>
      <PollingReplay ko={ko} />
    </>
  )
}

export default function FilmStudy({ project, lang, children }) {
  const props = { ko: lang === 'ko' }
  if (project.id === 'batmeori') return <FarmStudy {...props}>{children}</FarmStudy>
  if (project.id === 'airnote') return <StrokeStudy {...props} />
  return <InterviewStudy {...props} />
}
