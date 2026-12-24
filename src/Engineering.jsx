import React, { useRef, useState } from 'react'
import { Arrow, External, projectMap } from './shared.jsx'
import { gsap, useGSAP, ScrollTrigger, motionQuery } from './motion.js'
import { TiltLight } from './Motion.jsx'
import './engineering.css'

const studies = [
  {
    id: 'ai-office',
    title: ['승인 응답과 저장 상태를 함께 검사', 'Check the response and the stored state'],
    input: ['검토 통과 기록을 넣고, 최종 파일 FINAL.md는 없는 상태에서 승인 요청을 보냅니다.', 'The test records a passing review and requests approval with FINAL.md missing.'],
    rule: ['승인 API가 HTTP 409를 반환하는지 확인한 뒤, 같은 작업을 다시 조회합니다.', 'The test expects HTTP 409, then fetches the same task again.'],
    outcome: ['저장된 작업 상태도 미완료여야 통과합니다. 오류 응답을 내기 전에 완료가 기록되는 경우까지 잡습니다.', 'The task must still be incomplete. The second check catches a completion written before the error response.'],
    scope: ['개인 개발 · 승인 흐름과 화면을 구현했습니다. 공개 시험은 격리 환경에서 API와 저장 상태를 확인합니다.', 'Personal project · I built the approval workflow and interface. The acceptance test checks the API and stored state in isolation.'],
    sources: [[0, '승인 조건 시험', 'Acceptance test']],
  },
  {
    id: 'airnote',
    title: ['손을 다시 찾았을 때 획을 잇는 기준', 'Decide when to reconnect a stroke'],
    input: ['판서 도중 손 추적이 끊겼다가 돌아옵니다. 두 시험에서 추적이 끊긴 시간과 손이 돌아온 위치를 바꿉니다.', 'Tracking drops during a stroke. Two test inputs vary the time offscreen and where the hand returns.'],
    rule: ['마지막 유효 좌표에서부터 흐른 시간과 이동 거리가 모두 기준 안에 있어야 획을 잇습니다.', 'The engine checks elapsed time and distance from the last valid point. Both must be within limits.'],
    outcome: ['공개 판서 엔진에 시험 입력을 넣어 보니 120ms 뒤 가까운 점은 연결됐고, 680ms 뒤 먼 점은 새 획으로 시작했습니다.', 'Replaying the test inputs through the published engine joined the nearby point after 120 ms and started a new stroke for the distant point after 680 ms.'],
    scope: ['팀 프로젝트 · PM으로 손동작 판별을 구현했습니다. 시험은 판서 엔진을 다루며, 음성 매칭은 팀원이 구현했습니다.', 'Team project · I was the PM and implemented gesture logic. The test covers the stroke engine. A teammate built voice matching.'],
    sources: [[1, '획 복귀 분기', 'Stroke recovery logic'], [2, '가까운·먼 복귀 시험', 'Near and distant return tests']],
  },
  {
    id: 'facefit',
    title: ['답변이 바뀌거나 분석 응답이 늦을 때', 'Handle late chunks and transient API errors'],
    input: ['답변 전환 뒤 이전 녹화 조각이 도착하거나, 결과 조회에서 HTTP 429·502·503을 받습니다.', 'A chunk arrives from an earlier recording, or a result check returns HTTP 429, 502 or 503.'],
    rule: ['현재 녹화에 속한 빈 값이 아닌 조각만 채택합니다. 조회가 지정된 일시 오류로 실패하면 대기 후 다시 조회합니다.', 'The recorder accepts only nonempty chunks from the current session. The poller waits and retries on the listed temporary errors.'],
    outcome: ['이전 답변의 조각은 버립니다. 일시 오류가 연속되면 최초 요청에 이어 세 번까지 더 시도합니다. 정상 대기 응답을 받으면 횟수를 초기화합니다.', 'Discard stale chunks. Allow three extra attempts per run of temporary failures. A valid pending response resets the counter.'],
    scope: ['팀 프로젝트 · PL로 React 녹화 화면과 분석 API를 연결했습니다. 검색용 자료를 넣기 전 중복과 누락을 검증하는 작업도 맡았습니다.', 'Team project · I led the project, connected the recording UI to the analysis API and worked on checks for duplicate or missing retrieval data.'],
    sources: [[0, '녹화 세션 처리', 'Recording session handling'], [1, '조회와 재시도', 'Polling and retries']],
  },
]

const circuitStates = {
  'ai-office': [
    ['결함 주입 · FINAL.md 누락 (409)', 'Inject fault · FINAL.md missing (409)'],
    ['정상 승인 (200)', 'Approval succeeds (200)'],
  ],
  airnote: [
    ['가까운 복귀 (120ms · 연결)', 'Near return (120 ms · join)'],
    ['먼 복귀 (680ms · 새 획)', 'Far return (680 ms · new stroke)'],
  ],
  facefit: [
    ['연속 오류 (429·502·503 · 3회 재시도)', 'Error streak (429·502·503 · 3 retries)'],
    ['정상 응답 (200)', 'Normal response (200)'],
  ],
}

const circuits = {
  'ai-office': ['M48 110H294V232H506', 'M48 110H506'],
  airnote: [
    'M44 119C104 119 109 92 181 96Q235 83 278 96C356 110 396 72 508 88',
    'M360 254C410 244 442 254 508 221',
  ],
  facefit: [
    'M48 110H280V209H506Q536 209 536 239Q536 267 506 267H319Q280 267 280 229V209H506',
    'M48 110H506',
  ],
}

function Diagram({ id, t, alternate }) {
  const [first, second] = circuits[id]
  return (
    <svg viewBox="0 0 560 290" aria-hidden="true">
      <path className="eng-guide" d={alternate ? first : second} />
      {id === 'ai-office' && <path className="eng-box" d="M294 59L348 110L294 161L240 110Z" />}
      {id === 'airnote' && <>
        <path className="eng-guide" d="M44 113H508M44 239H508" />
        <path className="eng-ink" d="M44 245C104 245 109 218 181 222" />
        <circle className="eng-node" cx="181" cy="222" r="6" />
      </>}
      <path className="eng-trace" pathLength="1" d={alternate ? second : first} />
      {id === 'ai-office' && <>
        <path className="eng-decision-mark" d={alternate ? 'm283 110 7 7 15-15' : 'm286 102 16 16m0-16-16 16'} />
        <circle className="eng-node" cx="48" cy="110" r="7" />
        <text x="48" y="82" className="eng-code">{t('승인 요청', 'Request approval')}</text>
        <text x="294" y="42" textAnchor="middle" className="eng-code">FINAL.md</text>
        <text x="506" y="82" textAnchor="end" className={alternate ? 'eng-result' : 'eng-muted'}>{t('완료 · 200', 'Complete · 200')}</text>
        <text x="506" y="206" textAnchor="end" className={alternate ? 'eng-muted' : 'eng-result'}>HTTP 409</text>
        <text x="506" y="264" textAnchor="end">{t('다시 조회 · 미완료', 'Read back · incomplete')}</text>
      </>}
      {id === 'airnote' && <>
        <text x="44" y="49" className="eng-code">120 ms</text>
        <text x="508" y="49" textAnchor="end" className={alternate ? 'eng-muted' : 'eng-result'}>{t('가까운 복귀 · 연결', 'Near return · joins')}</text>
        <circle className="eng-node" cx="181" cy="96" r="6" />
        <circle className="eng-node" cx={alternate ? 360 : 278} cy={alternate ? 254 : 96} r="6" />
        <text x="44" y="175" className="eng-code">680 ms</text>
        <text x="508" y="175" textAnchor="end" className={alternate ? 'eng-result' : 'eng-muted'}>{t('먼 복귀 · 새 획', 'Far return · new stroke')}</text>
      </>}
      {id === 'facefit' && <>
        <circle className="eng-node" cx="48" cy="110" r="7" />
        <circle className="eng-node" cx="280" cy="110" r="7" />
        <text x="48" y="80">{t('결과 조회', 'Result check')}</text>
        <text x="506" y="80" textAnchor="end" className={alternate ? 'eng-result' : 'eng-muted'}>{t('정상 응답 · 200', 'Normal response · 200')}</text>
        <text x="506" y="183" textAnchor="end" className={alternate ? 'eng-muted' : 'eng-result'}>429 · 502 · 503</text>
        <text x="486" y="245" textAnchor="end">{t('연속 오류 · 추가 3회', '3 retries per error streak')}</text>
      </>}
      <circle className="eng-endpoint" cx={id === 'airnote' ? 508 : 506}
        cy={id === 'airnote' ? (alternate ? 221 : 88) : alternate ? 110 : id === 'ai-office' ? 232 : 209}
        r="6" />
      <circle className="eng-packet" r="4.5" />
    </svg>
  )
}

export default function Engineering({ lang, href, ready, query = {}, update }) {
  const ko = lang === 'ko'
  const t = (korean, english) => ko ? korean : english
  const section = useRef(null)
  const previous = useRef(null)
  const [states, setStates] = useState({})
  const active = studies.find(({ id }) => id === query.engine)?.id ?? studies[0].id
  const interactive = ready && update
  const alternate = states[active] ?? false
  useGSAP(() => {
    if (!interactive) return
    const panel = section.current.querySelector('#engine-panel-' + active)
    const figure = panel.querySelector('.engineering-figure')
    const switched = previous.current && previous.current !== active
    previous.current = active
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      const trace = figure.querySelector('.eng-trace')
      const packet = figure.querySelector('.eng-packet')
      const length = trace.getTotalLength()
      const signal = { distance: 0 }
      const ignite = gsap.fromTo(trace, { strokeDasharray: '1 1', strokeDashoffset: 1 }, {
        strokeDashoffset: 0, duration: .5, ease: 'power2.out', paused: true,
        clearProps: 'strokeDasharray,strokeDashoffset',
      })
      const travel = gsap.to(signal, {
        distance: length, duration: Math.max(1.7, length / 220), ease: 'none',
        repeat: -1, repeatDelay: .28, delay: .23, paused: true,
        onUpdate: () => {
          const point = trace.getPointAtLength(signal.distance)
          packet.setAttribute('cx', point.x)
          packet.setAttribute('cy', point.y)
          packet.style.opacity = Math.min(signal.distance / 18, (length - signal.distance) / 18, 1)
        },
      })
      if (switched) {
        gsap.from(panel.querySelectorAll('.engineering-proof dl div'), {
          opacity: 0, y: 7, duration: .25, stagger: .065, clearProps: 'opacity,transform',
        })
      }
      function playback(visible) {
        ignite.paused(!visible)
        travel.paused(!visible)
        figure.toggleAttribute('data-signal', visible)
      }
      const observer = new IntersectionObserver(([entry]) => playback(entry.isIntersecting))
      observer.observe(figure)
      return () => {
        observer.disconnect()
        figure.removeAttribute('data-signal')
        packet.style.removeProperty('opacity')
      }
    }, section)
    ScrollTrigger.refresh(true)
    return () => media.revert()
  }, { dependencies: [active, alternate, ready], revertOnUpdate: true, scope: section })
  return (
    <section className="engineering" id="engineering" aria-labelledby="engineering-title" ref={section}>
      <div className="wrap engineering-shell">
        <header className="engineering-intro">
          <h2 id="engineering-title">{t('실패를 처리하는 코드', 'Code for the failure paths')}</h2>
          <p>{t('결과 파일이 빠지거나, 손 추적이 끊기거나, 이전 답변의 녹화가 뒤늦게 도착할 때 어떻게 처리하는지 공개 코드로 확인할 수 있습니다.', 'Read the public code behind three decisions: a missing output, interrupted hand tracking and a late recording chunk.')}</p>
        </header>
        {interactive && (
          <fieldset className="engineering-choices">
            <legend className="sr-only">{t('구현 사례 선택', 'Choose an implementation case')}</legend>
            {studies.map(({ id }) => (
              <label key={id}>
                <input
                  className="sr-only"
                  type="radio"
                  name="engineering-case"
                  checked={active === id}
                  aria-controls={`engine-panel-${id}`}
                  onChange={() => update({ engine: id })}
                />
                <span>{projectMap[id].title[lang]}</span>
              </label>
            ))}
          </fieldset>
        )}
        {studies.map(({ id, title, input, rule, outcome, scope, sources }) => (
          <article
            className="engineering-case"
            id={`engine-panel-${id}`}
            aria-labelledby={`engine-title-${id}`}
            data-inactive={interactive && active !== id ? '' : undefined}
            key={id}
          >
            <figure className="engineering-figure" data-tilt-surface="">
              <TiltLight />
              <figcaption>
                {projectMap[id].title[lang]} <span>{t('코드에 근거한 상태도', 'Diagram from the code')}</span>
                {interactive && <fieldset className="eng-switch">
                  <legend className="sr-only">{t('회로 입력 선택', 'Choose circuit input')}</legend>
                  {circuitStates[id].map(([korean, english], index) => (
                    <label key={english}>
                      <input className="sr-only" type="radio" name={'circuit-' + id}
                        checked={Boolean(states[id]) === Boolean(index)}
                        onChange={() => setStates({ ...states, [id]: Boolean(index) })} />
                      <span>{t(korean, english)}</span>
                    </label>
                  ))}
                </fieldset>}
              </figcaption>
              <Diagram id={id} t={t} alternate={states[id] ?? false} />
            </figure>
            <div className="engineering-proof">
              <h3 id={`engine-title-${id}`}>{t(...title)}</h3>
              <dl>
                {[[t('입력', 'Input'), input], [t('판정', 'Decision'), rule], [id === 'airnote' ? t('실행 결과', 'Observed') : t('기대 결과', 'Expected'), outcome]].map(([label, copy]) => (
                  <div key={label}><dt>{label}</dt><dd>{t(...copy)}</dd></div>
                ))}
              </dl>
              <p className="engineering-scope">{t(...scope)}</p>
              <div className="engineering-links">
                {sources.map(([index, korean, english]) => (
                  <External key={index} lang={lang} url={projectMap[id].evidenceLinks[index]}>{t(korean, english)}</External>
                ))}
                {id !== 'ai-office' && (
                  <a className="ink-link" href={href(`projects/${id}/`, { from: 'engineering' }, 'replay')}>
                    {id === 'airnote' ? t('획 연결 비교', 'Compare stroke inputs') : t('재시도 기록', 'Retry sequences')}
                  </a>
                )}
                <a className="ink-link engineering-detail" id={`engine-${id}`} href={href(`projects/${id}/`, { from: 'engineering' })}>
                  {t('프로젝트 상세', 'Project details')} <Arrow />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
