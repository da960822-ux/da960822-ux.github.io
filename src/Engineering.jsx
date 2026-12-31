import React, { useRef, useState } from 'react'
import { Arrow, External, projectMap } from './shared.jsx'
import { gsap, useGSAP, ScrollTrigger, motionQuery } from './motion.js'
import { TiltLight } from './Motion.jsx'
import { polling } from './data/replays.json'
import { answerTrial, farmTrial, trials } from './Trials.jsx'
import { useTrialState } from './trial-state.js'
import './engineering.css'

const studies = [
  {
    id: 'facefit',
    title: ['다시 연습할 때 답변이 섞이거나 사라지지 않도록', 'Keep each practice answer separate and ready to resend'],
    input: ['다음 답변을 녹화하는 중에 이전 영상 조각이 도착해도 현재 녹화와 세션이 일치하는 조각만 받습니다.', 'When a video chunk arrives late, I check that it belongs to both the current recorder and the current session.'],
    rule: ['전송에 실패하면 답변을 질문별로 브라우저에 저장해 다시 녹화하지 않고도 보낼 수 있게 했습니다.', 'If an upload fails, I keep the recording in the browser with its question and session so the candidate can resend it without recording again.'],
    outcome: ['분석 결과 조회 중 429·502·503 오류가 이어지면 최대 세 번 더 시도합니다. 정상 대기 응답이 오면 횟수를 초기화합니다.', 'When result checks return 429, 502 or 503, the app retries up to three times. A valid pending response resets the count.'],
    labels: [['녹화', 'Recording'], ['전송 실패', 'Upload'], ['모의 조회', 'Mock poll']],
    scope: ['팀 프로젝트 · PL·프론트엔드 (최우수상) — 제품 흐름과 화면 상태를 설계하고, React 녹화 화면과 분석 API 연동을 구현했습니다.',
      'Team project · Project Lead & Frontend (Excellence Award) — Designed the product flow and built the React recording UI and analysis API integration.'],
    sources: [[0, '녹화 세션', 'Recording sessions'], [2, '답변 보관함', 'Answer outbox'], [1, '조회와 재시도', 'Polling and retries']],
  },
  {
    id: 'airnote',
    title: ['청중을 보며 자유롭게 손짓해도 슬라이드가 넘어가지 않도록', 'Let presenters gesture freely while facing the audience'],
    input: ['오른쪽으로 쓸면 한 장을 넘깁니다. 1초 안에 같은 명령이 반복되면 다음 장으로 넘어가지 않습니다.', 'Swipe right to advance. Repeat swipes within one second are ignored.'],
    rule: ['판서 중 손이 잠깐 사라지면 시간과 거리를 함께 확인합니다. 손바닥 크기는 0.12, 복귀 시간은 280ms로 두고 거리만 바꿨습니다.', 'If hand tracking drops while drawing, both time and distance matter. I varied the return distance with palm size fixed at 0.12 and elapsed time at 280 ms.'],
    labels: [['장 넘기기', 'Slides'], ['판서 시험', 'Ink test'], ['실행 결과', 'Observed']],
    outcome: ['공개 엔진에 입력을 바꿔 넣어 보니 거리 0.13에서는 획을 잇고 0.15에서는 새로 시작했습니다. 이때의 거리 기준은 0.14입니다.', 'In a separate replay of the published engine, a distance of 0.13 continued the stroke and 0.15 started a new one. The limit for this input was 0.14.'],
    scope: ["PM으로 발표 흐름을 설계하고 MediaPipe 제스처 엔진을 구현했습니다. 음성 주석의 판정 기준도 설계했고 매칭 구현은 팀원이 맡았습니다.","I designed the presentation controls and built the gesture engine with MediaPipe. I defined the rules for voice annotations, and a teammate implemented the matching logic."],
    sources: [[0, '제스처 엔진', 'Gesture engine'], [1, '획 복귀 분기', 'Stroke recovery logic'], [2, '별도 공개 시험 · 120/680ms', 'Published tests · 120/680 ms']],
  },
  {
    id: 'ai-office',
    title: ['승인 응답과 저장 상태를 함께 검사', 'Check the response and the stored state'],
    input: ['검토 통과 기록을 넣고, 최종 파일 FINAL.md는 없는 상태에서 승인 요청을 보냅니다.', 'The test records a passing review and requests approval with FINAL.md missing.'],
    rule: ['승인 API가 HTTP 409를 반환하는지 확인한 뒤, 같은 작업을 다시 조회합니다.', 'The test expects HTTP 409, then fetches the same task again.'],
    outcome: ['저장된 작업 상태도 미완료여야 통과합니다. 오류 응답을 내기 전에 완료가 기록되는 경우까지 잡습니다.', 'The task must still be incomplete. The second check catches a completion written before the error response.'],
    scope: ["개인 프로젝트 · 풀스택 — 승인 게이트 API와 화면을 직접 구현했습니다. 공개 시험은 격리 환경에서 API 응답과 저장 상태를 함께 확인합니다.","Solo project · Full-Stack — Built the approval gate API and interface; acceptance tests verify API responses and stored state in isolation."],
    sources: [[0, '승인 조건 시험', 'Acceptance test']],
  },
]

const circuitStates = {
  'ai-office': [
    ['결함 주입 · FINAL.md 누락 (409)', 'Inject fault · FINAL.md missing (409)'],
    ['정상 승인 (200)', 'Approval succeeds (200)'],
  ],
  airnote: [
    ['가까운 복귀 (280ms · 연결)', 'Near return (280 ms · join)'],
    ['먼 복귀 (280ms · 새 획)', 'Far return (280 ms · new stroke)'],
  ],
  facefit: [
    ['연속 오류 (503·502·429·503 · 3회 재시도)', 'Error streak (503·502·429·503 · 3 retries)'],
    ['대기 후 완료 (202 · 200)', 'Pending then ready (202 · 200)'],
  ],
}

const inspectors = {
  'ai-office': {
    status: ['409 GUARDED', '200 APPROVED'],
    guard: <><b>if</b> (!exists(<em>"FINAL.md"</em>)) <b>return</b> <em>409</em>; <span>// keep stored status</span></>,
    View: ApprovalGate,
  },
  airnote: {
    status: ['BRIDGE', 'NEW STROKE'],
    guard: <><b>if</b> (elapsed &lt;= <em>280</em> &amp;&amp; dist &lt;= <em>0.14</em>) bridgeStroke(); <b>else</b> newStroke();</>,
    View: StrokeMonitor,
  },
  facefit: {
    status: ['RETRY 3/3', 'STREAK RESET'],
    guard: <><b>if</b> (sid === current &amp;&amp; isTransient(code) &amp;&amp; streak &lt;= <em>3</em>) backoffRetry();</>,
    View: SessionMonitor,
  },
}

function ApprovalGate({ alternate: approved, t }) {
  return (
    <div className="eng-gate">
      <div className="eng-module eng-request">
        <div className="eng-caption">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M7 12l3 3 7-7" />
          </svg>
          PRECONDITIONS
        </div>
        <div className="eng-route"><b>POST</b> /tasks/42/approve</div>
        <div className="eng-check">review_passed <span className="eng-chip">TRUE</span></div>
        <div className="eng-check" data-missing={!approved || undefined}>
          FINAL.md <span className="eng-chip">{approved ? 'VERIFIED' : 'MISSING'}</span>
        </div>
      </div>
      <svg className="eng-bus" viewBox="0 0 48 32" aria-hidden="true">
        <path d="M0 16H48" stroke="var(--eng-rim)" strokeWidth="7" />
        <path className="eng-trace" pathLength="1" d="M0 16H44" />
        <path d="m37 10 7 6-7 6" />
        <circle className="eng-packet" r="3.4" />
      </svg>
      <div className="eng-outputs">
        <div className="eng-module eng-response">
          <div className="eng-caption">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6l6 6-6 6m8 0h8" /></svg>
            API RESPONSE
          </div>
          <strong>{approved ? 'HTTP 200 OK' : 'HTTP 409 Conflict'}</strong>
          <p>{approved ? t('승인 완료 처리', 'Approval complete') : t('결과 파일 누락으로 승인 거절', 'Approval denied · missing file')}</p>
        </div>
        <div className="eng-module eng-readback">
          <div className="eng-caption">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <ellipse cx="12" cy="5" rx="8" ry="3" />
              <path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0" />
            </svg>
            GET /tasks/42 · READ-BACK
          </div>
          <div className="eng-stored">state <b>{approved ? '== "completed"' : '!= "completed"'}</b></div>
          <p>✓ {approved ? t('완료 상태 일치 확인', 'Completion confirmed') : t('미완료 상태 확인', 'Task still incomplete')}</p>
        </div>
      </div>
    </div>
  )
}

function Gauge({ label, value, limit, max, unit = '' }) {
  const pass = value <= limit
  return (
    <div className="eng-module eng-gauge" data-pass={pass}>
      <div className="eng-caption">{label} <span>{pass ? 'PASS' : 'EXCEEDED'}</span></div>
      <strong>{value}{unit}</strong>
      <div className="eng-scale" style={{ '--limit': (limit / max * 100) + '%' }}>
        <div className="eng-track">
          <div className="eng-fill" style={{ width: (value / max * 100) + '%' }} />
        </div>
        <span>LIMIT {limit}{unit}</span>
      </div>
    </div>
  )
}

function StrokeMonitor({ alternate: far, t }) {
  const stroke = far
    ? 'M344 134C386 134 396 46 441 55S470 93 496 78'
    : 'M176 98C192 108 206 99 222 86C267 49 279 47 321 93S380 143 422 99S466 48 496 67'
  return (
    <div className="eng-strokes">
      <svg className="eng-scope" viewBox="0 0 520 185" role="img" aria-label={far
        ? t('복귀 지점이 허용 범위 밖이어서 새 획을 시작합니다.', 'Return outside the radius starts a new stroke.')
        : t('허용 범위 안에 돌아와 획을 잇습니다.', 'Return inside the radius bridges the stroke.')}>
        <g className="eng-ticks">
          <path d="M14 24V14h10m472 0h10v10M14 161v10h10m472 0h10v-10" />
          {Array.from({ length: 19 }, (_, i) => (
            <path key={i} transform={`translate(${44 + i * 24} 171)`} d={i % 3 ? 'M0 0v-4' : 'M0 0v-9'} />
          ))}
          {[50, 98, 146].map(y => <path key={y} d={`M14 ${y}h7M499 ${y}h7`} />)}
          <path d="M109 98H243M176 37V159M255 45h10m-5-5v10m70-5h10m-5-5v10m70 86h10m-5-5v10" />
        </g>
        <text x="30" y="29">(0.0, 0.0)</text>
        <circle className="eng-radius" cx="176" cy="98" r="56" />
        <text className="eng-radius-label" x="176" y="29" textAnchor="middle">R ≤ 0.14</text>
        <path className="eng-ink" d="M26 126C65 134 76 49 119 66C141 74 154 84 176 98" />
        {far && <>
          <path className="eng-vector" d="M176 98L344 134" />
          <text x="244" y="83" className="eng-distance">d = 0.15 &gt; 0.14</text>
        </>}
        <path className="eng-ink eng-trace" d={stroke} pathLength="1" />
        {!far && <path className="eng-bridge" pathLength="1" d="M176 98C192 108 206 99 222 86" />}
        <circle className="eng-point" cx="176" cy="98" r="5" />
        <text x="176" y="129" textAnchor="middle">LAST VALID</text>
        <circle className="eng-return" cx={far ? 344 : 222} cy={far ? 134 : 86} r="6" />
        <circle className="eng-packet" r="4.5" />
        <path className="eng-leader" d={far ? 'M353 138l14 7h12' : 'M224 77V54l25-28h12'} />
        <g className="eng-mode" transform={far ? 'translate(390 145)' : 'translate(272 26)'}>
          <rect x="-12" y="-12" width={far ? 108 : 76} height="23" rx="11.5" />
          <text x={far ? 42 : 26} y="4" textAnchor="middle">{far ? 'NEW STROKE' : 'BRIDGE'}</text>
        </g>
      </svg>
      <div className="eng-pair">
        <Gauge label="ELAPSED TIME" value={280} limit={280} max={800} unit=" ms" />
        <Gauge label="GAP DISTANCE" value={far ? 0.15 : 0.13} limit={0.14} max={0.3} />
      </div>
    </div>
  )
}

function SessionMonitor({ alternate: recovered }) {
  const attempts = recovered ? ['503', '202 pending', '503', '200 ready'] : ['503', '502', '429', '503']
  const waits = polling[recovered ? 1 : 0].waitLog
  return (
    <div className="eng-session">
      <div className="eng-module">
        <div className="eng-caption">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="5" width="14" height="14" rx="2" /><path d="m16 10 6-4v12l-6-4" />
          </svg>
          CURRENT SESSION · sid:B2
        </div>
        <div className="eng-pair">
          <div className="eng-chunk"><s>chunk#04 · sid:A1</s> <span className="eng-chip">DROPPED</span></div>
          <div className="eng-chunk">chunk#01 · sid:B2 <span className="eng-chip">ACCEPTED</span></div>
        </div>
      </div>
      <div className="eng-module eng-poll">
        <div className="eng-caption">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 13h5l3-9 4 16 3-10 2 3h3" /></svg>
          HTTP POLLING · BACKOFF
        </div>
        <div className="eng-timeline">
          {attempts.map((attempt, i) => (
            <React.Fragment key={i}>
              {i > 0 && <div className="eng-delay" style={{ flexGrow: waits[i - 1] / 1000 }}>
                <span>{(waits[i - 1] / 1000).toFixed(1)}s</span>
              </div>}
              <div className="eng-attempt" data-ok={recovered && (i === 1 || i === 3)}>
                <span>#{i + 1}</span>
                <strong>{attempt}</strong>
                {recovered && i === 1 && <small>RESET → 0</small>}
              </div>
            </React.Fragment>
          ))}
        </div>
        <div className="eng-streak">
          <span aria-hidden="true"><i /><i /><i /></span>
          {recovered ? 'STREAK 0/3 · COMPLETE' : 'STREAK 3/3 · HALT SAFE'}
        </div>
      </div>
    </div>
  )
}

function Inspector({ id, lang, t, interactive, states, setStates }) {
  const { status, guard, View } = inspectors[id]
  const alternate = states[id] ?? false
  return (
    <figure className="engineering-figure" data-tilt-surface="" data-pass={id === 'airnote' ? !alternate : alternate}>
      <TiltLight />
      <figcaption>
        <div className="eng-heading">
          <strong>{projectMap[id].title[lang]}</strong>
          {id === 'airnote' && <div className="eng-gesture">
            <span>{t('잠깐 손짓', 'Brief gesture')}<b>{t('현재 장 유지', 'Stay on slide')}</b></span>
            <span>{t('오른쪽으로 쓸기', 'Swipe right')}<b>{t('한 장 넘김', 'Advance once')}</b></span>
            <span>{t('재발동 대기', 'Cooldown')}<b>{t('반복 입력 무시', 'Ignore repeats')}</b></span>
          </div>}
          {id === 'airnote' && <span>{t('판서 시연 · 손 추적 복귀', 'Drawing demo · tracking resumes')}</span>}
          <span className="eng-led" role="status">{status[Number(alternate)]}</span>
        </div>
        {interactive && <fieldset className="eng-switch">
          <legend className="sr-only">{t('회로 입력 선택', 'Choose circuit input')}</legend>
          {circuitStates[id].map(([korean, english], index) => (
            <label key={english}>
              <input className="sr-only" type="radio" name={'circuit-' + id}
                checked={alternate === Boolean(index)}
                onChange={() => setStates({ ...states, [id]: Boolean(index) })} />
              <span>{t(korean, english)}</span>
            </label>
          ))}
        </fieldset>}
      </figcaption>
      <code className="eng-guard-bar">{guard}</code>
      <View alternate={alternate} t={t} />
    </figure>
  )
}

function Circuit({ active, lang, href, interactive, t, expanded }) {
  const section = useRef(null)
  const [open, setOpen] = useState(false)
  const [states, setStates] = useState({})
  const alternate = states[active] ?? false
  const { id, title, input, rule, outcome, scope, sources, labels = [['입력', 'Input'], ['판정', 'Decision'], ['기대 결과', 'Expected']] } = studies.find(study => study.id === active)
  const caption = {
    airnote: t('판서 중 손이 가려졌을 때의 복귀 조건', 'Stroke recovery when the hand disappears'),
    facefit: t('다른 답변이 섞이지 않게 하는 세션 검사와 분석 재시도', 'Session checks and analysis retries'),
    'ai-office': t('추가 사례 · AI Office에서 최종 파일이 없을 때', 'More · Missing final file in AI Office'),
  }
  useGSAP(() => {
    if (!interactive || !open) return
    const panel = section.current
    const figure = panel.querySelector('.engineering-figure')
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      const trace = figure.querySelector('.eng-trace')
      const packet = figure.querySelector('.eng-packet')
      const reveal = gsap.timeline({ paused: true, defaults: { duration: .42, ease: 'power2.out' } })
      let travel
      if (trace) {
        reveal.fromTo(figure.querySelectorAll('[pathLength]'), { strokeDasharray: '1 1', strokeDashoffset: 1 }, {
          strokeDashoffset: 0, clearProps: 'strokeDasharray,strokeDashoffset',
        }, 0)
        const length = trace.getTotalLength()
        const signal = { distance: 0 }
        travel = gsap.to(signal, {
          distance: length, duration: active === 'airnote' ? 1.7 : .8, ease: 'none',
          repeat: -1, repeatDelay: .45, paused: true,
          onUpdate: () => {
            const point = trace.getPointAtLength(signal.distance)
            packet.setAttribute('cx', point.x)
            packet.setAttribute('cy', point.y)
            packet.style.opacity = Math.min(signal.distance, length - signal.distance, 8) / 8
          },
        })
      }
      if (active === 'airnote') {
        reveal.from(figure.querySelectorAll('.eng-fill'), {
          scaleX: 0, stagger: .045, clearProps: 'transform',
        }, 0)
      } else {
        const steps = active === 'facefit'
          ? '.eng-chunk, .eng-timeline > *, .eng-streak'
          : '.eng-check, .eng-response, .eng-readback'
        reveal.from(figure.querySelectorAll(steps), {
          opacity: .25, y: 5, stagger: .055, clearProps: 'opacity,transform',
        }, 0)
      }
      reveal.from(panel.querySelectorAll('.engineering-proof dl div'), {
        opacity: 0, y: 7, duration: .25, stagger: .065, clearProps: 'opacity,transform',
      }, 0)
      const observer = new IntersectionObserver(([{ isIntersecting }]) => {
        reveal.paused(!isIntersecting)
        travel?.paused(!isIntersecting)
        figure.toggleAttribute('data-signal', isIntersecting)
      })
      observer.observe(figure)
      return () => {
        observer.disconnect()
        figure.removeAttribute('data-signal')
        packet?.style.removeProperty('opacity')
      }
    }, section)
    ScrollTrigger.refresh(true)
    return () => media.revert()
  }, { dependencies: [active, alternate, interactive, open], revertOnUpdate: true, scope: section })
  return (
    <details className="engineering-more" ref={section} open={expanded || undefined}
      onToggle={event => { setOpen(event.currentTarget.open); ScrollTrigger.refresh(true) }}>
      <summary>{caption[id]}</summary>
      <div className="engineering-case">
        <Inspector id={id} lang={lang} t={t} interactive={interactive} states={states} setStates={setStates} />
        <div className="engineering-proof">
          <h3>{t(...title)}</h3>
          <dl>
            {[input, rule, outcome].map((copy, index) => (
              <div key={labels[index][1]}><dt>{t(...labels[index])}</dt><dd>{t(...copy)}</dd></div>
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
            <a className="ink-link engineering-detail" id={id === 'ai-office' ? 'engine-ai-office' : undefined} href={href(`projects/${id}/`, { from: 'engineering' })}>
              {t('프로젝트 상세', 'Project details')} <Arrow />
            </a>
          </div>
        </div>
      </div>
    </details>
  )
}

export default function Engineering({ lang, href, ready, query = {}, update }) {
  const t = (korean, english) => lang === 'ko' ? korean : english
  const active = trials.find(trial => trial.id === query.engine)?.id ?? 'review'
  const [farmMode, setFarmMode] = useTrialState('farm-mode', 'watch', ['watch', 'restore'])
  const [faceMode, setMode] = useTrialState('face-mode', 'answer', ['answer', 'recovery'])
  const interactive = Boolean(ready && update)
  useGSAP(() => { if (ready) ScrollTrigger.refresh(true) }, { dependencies: [active, ready, faceMode, farmMode] })
  return (
    <section className="engineering" id="engineering" aria-labelledby="engineering-title">
      <div className="wrap engineering-shell">
        <header className="engineering-intro">
          <h2 id="engineering-title">{t('기술 체험', 'Try the engineering demos')}</h2>
          <p>{t('근거가 틀리거나 연결이 끊기면 어떻게 될까요? 직접 조건을 바꿔 보세요.', 'What if the evidence is wrong or the connection drops? Change the inputs to see the result.')}</p>
        </header>
        {interactive && (
          <fieldset className="engineering-choices">
            <legend className="sr-only">{t('구현 사례 선택', 'Choose an implementation case')}</legend>
            {trials.map(({ id, name }) => (
              <label key={id}>
                <input className="sr-only" type="radio" name="engineering-case" value={id}
                  checked={active === id} aria-controls={'engine-panel-' + id}
                  onChange={() => update({ engine: id })} />
                <span>{t(...name)}</span>
              </label>
            ))}
          </fieldset>
        )}
        {trials.map(trial => {
          const { id } = trial
          const farm = id === 'batmeori'
          const watch = farm && farmMode === 'watch'
          const face = id === 'facefit'
          const answer = face && faceMode === 'answer'
          const { title, rule, proof, link, anchor, Demo } = watch ? farmTrial : answer ? answerTrial : trial
          return (
          <article key={id} id={'engine-panel-' + id} aria-labelledby={'engine-title-' + id}
            className="engineering-case trial" data-inactive={interactive && active !== id ? '' : undefined}>
            <div className="trial-interactive">
              {interactive && farm && <div className="mode-switch" role="group" aria-label={t('밭머리 체험 선택', 'Choose a Batmeori demo')}>
                <button aria-pressed={watch} onClick={() => setFarmMode('watch')}>{t('01　사투리 → 작업 영상', '01　Speech to video')}</button>
                <button aria-pressed={!watch} onClick={() => setFarmMode('restore')}>{t('02　빠진 수확 복원', '02　Restore harvest')}</button>
              </div>}
              {interactive && face && <div className="mode-switch" role="group" aria-label={t('FaceFit 체험 선택', 'Choose a FaceFit demo')}>
                <button aria-pressed={answer} onClick={() => setMode('answer')}>{t('01　답변 복기', '01　Review answer')}</button>
                <button aria-pressed={!answer} onClick={() => setMode('recovery')}>{t('02　전송 복구', '02　Recover upload')}</button>
              </div>}
              {(!interactive || active === id) && <Demo {...{ lang, t, href, ready }} />}
            </div>
            <div className="engineering-proof">
              <h3 id={'engine-title-' + id}>{t(...title)}</h3>
              <p>{t(...rule)}</p>
              <p className="engineering-scope">{t(...proof)}</p>
              <div className="engineering-links">
                <a className="ink-link engineering-detail" id={'engine-' + id} href={href('projects/' + id + '/', { from: 'engineering' }, anchor)}>
                  {t(...link)} <Arrow />
                </a>
                {id === 'review' && <a className="ink-link" href={href('projects/review/', { from: 'engineering' }, 'lab')}>{t('저장 결과 검증', 'Write safeguards')} <Arrow /></a>}
                {anchor && <a className="ink-link" href={href('projects/' + id + '/', { from: 'engineering' })}>
                  {t('프로젝트 상세', 'Project details')} <Arrow />
                </a>}
              </div>
              {id !== 'review' && active === id && <div className="trial-source">
                <External lang={lang} url={projectMap[id].evidenceLinks[face ? (answer ? 3 : 4) : id === 'airnote' ? 5 : 0]}>{t('구현 코드 보기', 'View source')}</External>
                {id === 'batmeori' && <External lang={lang} url={projectMap[id].evidenceLinks[5]}>{t('합성 음성 시험 기록', 'Speech trials')}</External>}
                {id === 'airnote' && <External lang={lang} url={projectMap[id].evidenceLinks[4]}>{t('스와이프 판정 시험', 'Swipe tests')}</External>}
              </div>}
            </div>
          </article>
          )
        })}
        {(active === 'airnote' || active === 'facefit') &&
          <Circuit key={active} {...{ active, lang, href, interactive, t }} />}
        <Circuit active="ai-office" {...{ lang, href, interactive, t }} expanded={query.engine === 'ai-office'} />
      </div>
    </section>
  )
}
