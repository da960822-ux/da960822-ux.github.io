import React, { Fragment, useRef, useState } from 'react'
import { gsap, useGSAP, motionQuery } from './motion.js'
import {
  createWorkshopVfx, impact, boot, transmission, combineImpacts, combineBoot, burstDuration,
} from './workshopVfx.js'
import ReviewRun from './ReviewRun.jsx'
import SystemAtlas from './SystemAtlas.jsx'
import content from './data/workshop.json' with { type: 'json' }
import './workshop.css'

const { modules, skills } = content
const reelRates = { retry: 1.8, structure: 1, telegram: 1.45, skills: .7 }
const broadcasts = {
  pending: { badge: 'WAIT', ko: '마감 기록 확인 중', en: 'Checking closeout records' },
  'partial-run': { badge: 'PARTIAL', ko: '부분 완료 기록', en: 'Partial run recorded' },
  sent: { badge: 'SENT', ko: '발송 확인', en: 'Delivery confirmed', dispatched: true },
  'already-sent': { badge: 'DUPLICATE', ko: '기존 발송 기록 있음', en: 'Existing delivery record' },
  'unknown-delivery': { badge: 'UNKNOWN', ko: '전송 여부 불명', en: 'Delivery unknown' },
}
const cartridges = { approval: 'LANGGRAPH', replay: 'REPLAY', 'live-eval': 'LIVE EVAL' }
// Bounds in the visible crop, excluding the fixed lip at the bottom of each tray.
const slots = {
  approval: [1187, 113, 98, 150],
  replay: [1281, 84, 99, 179],
  'live-eval': [1374, 58, 102, 205],
}
const actuators = {
  retry: [202, 322, 90, 66],
  structure: [501, 314, 61, 74],
  telegram: [833, 327, 100, 55],
  skills: [1190, 320, 102, 68],
}
const piano = [[652, 75], [730, 74], [806, 75], [883, 75], [960, 79]]

function slice([x, y, w, h]) {
  // CSS background positions are fractions of the space left after sizing the image.
  return {
    left: `${100 * x / 1586}%`, top: `${100 * y / 510}%`,
    width: `${100 * w / 1586}%`, height: `${100 * h / 510}%`,
    '--ws-slice': `${100 * x / (1586 - w)}% ${100 * (482 + y) / (992 - h)}% / ${100 * 1586 / w}% ${100 * 992 / h}%`,
  }
}

const waves = {
  W0: ['M0 21H43L48 24 53 21H120', '#d7c396', '9 7'],
  W1: ['M0 21H29V12H55V27H84V21H120', '#a9e8cc'],
  W2: ['M0 21H29V9H55V33H84V21H120', '#ffbc89'],
  W3: ['M0 21H31L40 32 49 10 58 21H120', '#ffad82', '4 5'],
  W4: ['M0 21Q15 5 30 21T60 21T90 21T120 21', '#82f5ff'],
}

function DeviceChoices({ active, change, enhanced, lang, title }) {
  const labels = modules.map((device) => {
    const id = `ws-device-${device.id}`
    const label = <span className="ws-engraved">{device.title[lang]}</span>
    const className = `ws-device ws-device--${device.id}`
    if (!enhanced) {
      return (
        <a key={id} className={className} href={`#work-${device.id}`}>
          {label}
        </a>
      )
    }
    return (
      <Fragment key={id}>
        <input
          className="ws-sr"
          name="module"
          type="radio"
          id={id}
          value={device.id}
          checked={active === device.id}
          onClick={active === device.id ? () => change(device.id) : undefined}
          onChange={() => change(device.id)}
        />
        <label className={className} htmlFor={id}>
          {label}
        </label>
      </Fragment>
    )
  })
  return enhanced ? (
    <fieldset className="ws-devices">
      <legend className="ws-sr">{title}</legend>
      {labels}
    </fieldset>
  ) : (
    <nav className="ws-devices" aria-label={title}>
      {labels}
    </nav>
  )
}

const crtClasses = { retry: 'ws-retry', structure: 'ws-comparator', telegram: 'ws-dispatch', skills: 'ws-checklist' }

function CrtSignal({ active, entry }) {
  const [heading, ...steps] = entry.crt
  const report = broadcasts[entry.id]
  return <div className={crtClasses[active]}>
    <b>{heading}{active === 'telegram' && ' · ' + report.badge}</b>
    {active === 'skills' && <small>{cartridges[entry.id]}</small>}
    <div className="ws-crt-steps">{steps.map(step => <span key={step}>{step}</span>)}</div>
  </div>
}

function Console({ url, active, entry, choices, pulse, effect, lang, enhanced,
  chooseModule, chooseScenario, chooseSkillDirect }) {
  const chassis = useRef(null)
  const canvas = useRef(null)
  const vfx = useRef(null)
  const spin = useRef(null)
  const burst = useRef(null)
  const tap = useRef(null)
  const choice = entry.id
  const report = active === 'telegram' ? broadcasts[choice] : null
  const [wave, tint, dash] = waves[entry.wave]

  function tapSpare(event) {
    if (!spin.current) return
    tap.current?.revert()
    tap.current = gsap.timeline()
      .fromTo(event.currentTarget.firstElementChild, { yPercent: 9 },
        { yPercent: 0, duration: .22, ease: 'back.out(2.5)', clearProps: 'transform' }, 0)
      .fromTo(chassis.current.parentElement, { y: 1.5 },
        { y: 0, duration: .16, ease: 'power3.out', clearProps: 'transform' }, 0)
  }

  useGSAP(() => {
    const panel = chassis.current
    // Resolve the overlay against the page, just like the chassis image.
    panel.style.setProperty('--ws-art', `url("${panel.querySelector('.ws-chassis').src}")`)
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      const reels = gsap.to('.ws-reel', { rotation: 360, duration: 4, repeat: -1, ease: 'none', paused: true })
      spin.current = reels
      reels.timeScale(reelRates[panel.dataset.module])
      const engine = createWorkshopVfx(canvas.current, panel, () => burst.current?.time())
      vfx.current = engine
      // The console enters view below the diagram. Start its CRT sweep here.
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !panel.dataset.starting) panel.dataset.starting = 'fade'
        reels.paused(!entry.isIntersecting)
        burst.current?.paused(!entry.isIntersecting)
        engine.visible(entry.isIntersecting)
        panel.toggleAttribute('data-paused', !entry.isIntersecting)
      })
      observer.observe(panel)
      return () => {
        observer.disconnect()
        engine.destroy()
        vfx.current = null
        burst.current?.revert()
        burst.current = null
        tap.current?.revert()
        tap.current = null
        panel.removeAttribute('data-paused')
        panel.removeAttribute('data-starting')
        spin.current = null
      }
    }, chassis)
    return () => media.revert()
  }, { scope: chassis, dependencies: [url], revertOnUpdate: true })
  useGSAP(() => {
    const reels = spin.current
    if (!reels) return
    const panel = chassis.current
    reels.timeScale(reelRates[active])
    tap.current?.revert()
    tap.current = null
    if (!pulse) {
      // A deep link can select a dock after hydration without a click or resize.
      if (active === 'skills') vfx.current.measure()
      return
    }
    const dispatched = report?.dispatched === true
    const combine = active === 'skills' && effect === 'combine'
    vfx.current.trigger(active, choice, dispatched, combine)
    const change = gsap.timeline({ paused: reels.paused() })
      .to({}, { duration: burstDuration(combine) }, 0)
      .fromTo(panel, { y: 3, scale: .994 }, {
        y: 0, scale: 1, duration: .28, ease: 'elastic.out(1.1, 0.5)',
      }, 0)
    if (active === 'retry' && choice === 'recheck') {
      // Leave a full revolution behind the playhead even on rapid repeat clicks.
      reels.totalTime(reels.duration() + reels.time()).timeScale(-9.5)
      change.set(reels, { timeScale: 3.8 }, .32)
        .to(reels, { timeScale: reelRates.retry, duration: .56, ease: 'elastic.out(1, .55)' })
    } else if (active === 'structure') {
      const diagram = panel.querySelector('.ws-crt-diagram')
      change.set(diagram, { x: -5, filter: 'drop-shadow(5px 0 #ff305c) drop-shadow(-5px 0 #00dfff)' }, .24)
        .set(diagram, { x: 4 }, .24 + 1 / 60)
        .set(diagram, { x: -2 }, .24 + 2 / 60)
        .set(diagram, { clearProps: 'transform,filter' }, .24 + 3 / 60)
    } else if (active === 'telegram') {
      change.from('.ws-tg-toast', {
        opacity: 0, scale: .42, duration: .53, ease: 'elastic.out(1.1, .52)',
      }, dispatched ? transmission : .22)
    } else if (active === 'skills') {
      const { filter, ...rise } = combine
        ? { yPercent: -48, scale: 1.08, duration: .2, filter: 'drop-shadow(0 1.45cqw .75cqw #160b07cc)' }
        : { yPercent: -38, scale: 1.06, duration: .14, filter: 'drop-shadow(0 1.15cqw .6cqw #160b07ba)' }
      const slam = combine ? .11 : .09
      const ignition = combine ? combineBoot : boot
      skills.forEach(({ id }, i) => {
        if (!combine && id !== choice) return
        const slot = panel.querySelector(`.ws-socket[data-slot="${id}"] .ws-slot`)
        const start = combine ? i * .09 : 0
        const hit = combine ? combineImpacts[i] : impact
        change.set(slot, { '--peek': '0%', filter }, start)
          .to(slot, { ...rise, ease: 'power3.out' }, start)
          .to(slot, { yPercent: 0, scale: 1, duration: slam, ease: 'power3.in' }, hit - slam)
          .set(slot, { clearProps: 'filter' }, hit)
          .to(slot, { yPercent: -4, duration: .045, ease: 'power2.out' }, hit)
          .to(slot, { yPercent: 0, duration: .1, ease: 'bounce.out', clearProps: 'transform,--peek' }, hit + .045)
        if (combine) {
          change.fromTo(panel, { y: [2.6, 3.4, 4.8][i] }, {
            y: 0, duration: .18, ease: 'power3.out', immediateRender: false,
          }, hit)
        }
      })
      change.from('.ws-checklist b', { opacity: 0, duration: .1 }, ignition)
        .from('.ws-checklist small, .ws-checklist span', {
          opacity: 0, yPercent: -28, stagger: combine ? .14 : .11, duration: .14,
        }, ignition + .09)
    }
    burst.current = change
    return () => {
      burst.current = null
    }
  }, { scope: chassis, dependencies: [active, choice, pulse, effect, url], revertOnUpdate: true })

  return (
    <div className="ws-stage">
      <div
        ref={chassis}
        className="ws-console"
        data-console=""
        data-console-stage=""
        data-module={active}
        data-interacted={pulse > 0 ? '' : undefined}
      >
        <div className="ws-housing">
          <img
            className="ws-chassis"
            src={url}
            width="1586"
            height="992"
            alt=""
            fetchPriority="high"
            draggable="false"
          />
        </div>
        <span className="ws-anchor ws-anchor--reel" data-console-anchor="reel" />
        <span className="ws-anchor ws-anchor--monitor" data-console-anchor="monitor" />
        <div className="ws-crt" aria-hidden="true" key={`crt-${pulse}-${choice}`} data-state={choice}>
          <div className="ws-crt-reflection" />
          <svg className="ws-scope" viewBox="0 0 240 42" preserveAspectRatio="none" fill="none"
            stroke="currentColor" style={{ '--ws-phosphor': tint }}>
            <path d="M0 21H240M60 4V38M120 4V38M180 4V38" opacity=".24" />
            <g className="ws-trace" strokeWidth="2" strokeLinejoin="round" strokeDasharray={dash}>
              {[0, 120, 240].map((x) => (
                <path key={x} transform={`translate(${x} 0)`}
                  d={wave} />
              ))}
            </g>
          </svg>
          <div className="ws-crt-diagram" data-effect={effect} lang="en">
            <CrtSignal active={active} entry={entry} />
          </div>
        </div>
        <div className="ws-receiver" data-state={active === 'telegram' ? choice : 'idle'}>
          <span className="ws-receiver-glyph" key={active === 'telegram' ? pulse : 'idle'}>
            <i />
            <i />
            <i />
          </span>
        </div>
        {report && (
          <div className="ws-tg-toast" aria-hidden="true" key={`tx-${pulse}-${choice}`} data-badge={report.badge}>
            <b>{report.dispatched && '✈ '}{lang === 'ko' ? 'Telegram · 가상 보고' : 'Telegram · Sample report'}</b>
            <strong>{report.badge}</strong>
            <span>{report[lang]}</span>
          </div>
        )}
        <div className="ws-reels">
          <i className="ws-reel ws-reel--left" />
          <i className="ws-reel ws-reel--right" />
        </div>
        {enhanced && skills.map(({ id, title }) => (
          <button key={id} type="button" className="ws-hardware ws-socket" data-slot={id}
            style={slice(slots[id])} title={title[lang]} aria-label={title[lang]}
            aria-pressed={active === 'skills' && choice === id} onClick={() => chooseSkillDirect(id)}>
            <span className="ws-slot" />
          </button>
        ))}
        {enhanced && modules.map(({ id, title }) => (
          <button key={id} type="button" className="ws-hardware ws-actuator" data-device={id}
            style={slice(actuators[id])} title={title[lang]} aria-label={title[lang]}
            aria-pressed={active === id} onClick={() => chooseModule(id)}>
            <span className="ws-part" key={active === id ? pulse : 0} />
          </button>
        ))}
        {enhanced && piano.map(([x, width], i) => {
          const entry = choices[i]
          const label = entry ? (entry.label ?? entry.title)[lang]
            : lang === 'ko' ? `예비 키 ${i + 1}` : `Spare key ${i + 1}`
          return (
            <button key={x} type="button" className="ws-hardware ws-piano-key" data-key={i}
              style={slice([x, 409, width, 44])} title={label} aria-label={label}
              aria-pressed={entry && choice === entry.id} tabIndex={entry ? undefined : -1}
              onClick={entry ? () => chooseScenario(entry) : tapSpare}>
              <span className="ws-part" key={choice === entry?.id ? pulse : 0} />
            </button>
          )
        })}
      </div>
      <canvas className="ws-vfx-canvas" ref={canvas} aria-hidden="true" />
    </div>
  )
}

function StaticResults({ lang, ui, enhanced }) {
  return (
    <div className="ws-reference">
      {modules.map((device) => {
        const isSkills = device.id === 'skills'
        const entries = isSkills ? skills : device.choices
        return (
          <section className="ws-reference-module" id={enhanced ? undefined : `work-${device.id}`} key={device.id}>
            <h2>{device.title[lang]}</h2>
            <h3>{device.question[lang]}</h3>
            <p>{device.body[lang]}</p>
            <p>{device.proof[lang]}</p>
            <table>
              <caption className="ws-sr">{ui.resultTable[lang]}</caption>
              <thead>
                <tr>
                  <th scope="col">{ui.demo[lang]}</th>
                  <th scope="col">{ui.resultTable[lang]}</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <th scope="row">{(isSkills ? entry.title : entry.label)[lang]}</th>
                    <td>
                      {isSkills ? (
                        <>
                          <strong>{entry.source[lang]}</strong>
                          <p>{entry.change[lang]}</p>
                          <p>{entry.sample[lang]}</p>
                        </>
                      ) : (
                        <>
                          <strong>{entry.result[lang]}</strong>
                          <p>{entry.signal[lang]}</p>
                          <p>{entry.next[lang]}</p>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )
      })}
    </div>
  )
}

export default function Workshop({ lang, href, query, update, ready: enhanced, legacyWorkshop }) {
  const { ui } = content
  const ko = lang === 'ko'
  const [feedback, setFeedback] = useState({ text: '', count: 0, effect: 'startup' })

  const module =
    modules.find(({ id }) => id === query.module) ??
    modules.find(({ id }) => id === content.defaultModule)
  const isSkills = module.id === 'skills'
  const choices = isSkills ? skills : module.choices
  const choiceKey = isSkills ? 'skill' : 'scenario'
  const firstChoice = { retry: 'accepted', structure: 'changed', telegram: 'sent', skills: 'approval' }
  const choice = choices.find(({ id }) => id === (query[choiceKey] || firstChoice[module.id])) ?? choices[0]
  const result = (isSkills ? choice.sample : choice.result)[lang]
  const related = { from: 'workshop', module: module.id, [choiceKey]: choice.id, station: query.station, via: query.from }
  const fromQuestion = query.from === 'questions'
  const fromIntro = query.from === 'intro'

  function chooseModule(id, effect = id === 'skills' ? 'combine' : 'switch') {
    if (id === module.id) {
      setFeedback(({ count }) => ({ count: count + 1, text: result, effect }))
      return
    }
    const next = modules.find((device) => device.id === id)
    const nextResult = id === 'skills' ? skills[0].sample : next.choices.find(c => c.id === firstChoice[id]).result
    update({ module: id, scenario: null, skill: null })
    setFeedback(({ count }) => ({
      count: count + 1,
      text: `${next.title[lang]}. ${nextResult[lang]}`,
      effect,
    }))
  }

  function chooseScenario(entry) {
    if (entry.id !== choice.id) update({ [choiceKey]: entry.id })
    const nextResult = (isSkills ? entry.sample : entry.result)[lang]
    const label = (isSkills ? entry.title : entry.label)[lang]
    setFeedback(({ count }) => ({ count: count + 1, text: `${label}. ${nextResult}`, effect: 'switch' }))
  }

  function explore(id, example) {
    const isTool = id === 'skills'
    const device = modules.find(item => item.id === id)
    const entry = (isTool ? skills : device.choices).find(item => item.id === example)
    update({ module: id, scenario: isTool ? null : example, skill: isTool ? example : null }, 'review-console')
    setFeedback(({ count }) => ({
      count: count + 1, text: (isTool ? entry.sample : entry.result)[lang], effect: isTool ? 'combine' : 'switch',
    }))
    const deck = document.getElementById('review-console')
    deck.focus({ preventScroll: true })
    deck.scrollIntoView({ block: 'start', behavior: matchMedia(motionQuery).matches ? 'smooth' : 'instant' })
  }

  function chooseSkillDirect(skillId) {
    const entry = skills.find(({ id }) => id === skillId)
    update({ module: 'skills', scenario: null, skill: skillId })
    setFeedback(({ count }) => ({
      count: count + 1, text: `${entry.title[lang]}. ${entry.sample[lang]}`, effect: 'switch',
    }))
  }

  return (
    <div className={`ws wrap${enhanced ? ' ws-enhanced' : ''}`}>
      <div className="ws-top">
        <a className="ws-return" href={href('', {}, fromQuestion ? 'question-retry' : fromIntro ? 'intro-workshop' : 'cover-workshop')}>
          <span aria-hidden="true">←</span>
          {fromQuestion ? (ko ? '질문으로 돌아가기' : 'Back to the question') : fromIntro ? (ko ? '첫 화면으로 돌아가기' : 'Back to overview') : ui.returnArchive[lang]}
        </a>
        <nav aria-label={ko ? '시스템 탐색' : 'Explore this system'}>
          <a href="#parallel-run">{ko ? '병렬 처리 재생' : 'Play the workflow'} ↓</a>
          <a href="#review-console">{ko ? '18개 사례 시연' : '18 scenarios'} ↓</a>
          <a href={href('projects/review/', { ...related, origin: 'atlas' })}>{ko ? '설계와 구현 근거' : 'Implementation notes'} ↗</a>
        </nav>
      </div>
      <div className="ws-heading">
        <div>
          <span>{ko ? '실무 프로젝트  /  기획 · 개발 · 검증' : 'PRODUCTION SYSTEM  /  DESIGN · DEVELOPMENT · VALIDATION'}</span>
          <h1 tabIndex={-1}>{ui.workshop[lang]}</h1>
        </div>
        <p>{ui.workshopIntro[lang]}</p>
        {legacyWorkshop && <p className="ws-update-note" role="status">{ui.updated[lang]}</p>}
      </div>
      <div id="system-atlas" tabIndex={-1}>
        <SystemAtlas {...{ lang, href, query, update }} ready={enhanced} onExplore={explore} />
      </div>
      <ReviewRun lang={lang} ready={enhanced} />
      <div id="review-console" className="ws-console-header" tabIndex={-1}>
        <h2>{ko ? '자동화 작업실' : 'Automation workshop'}</h2>
        <p>{ko ? '장치와 상황을 바꾸면 검수 결과와 다음 조치가 달라집니다.' : 'Change the device and the evidence to see how the decision changes.'}</p>
        <a href="#system-atlas">{ko ? '도면으로' : 'System map'} ↑</a>
      </div>
      <div className="ws-control-deck">
        <Console
          lang={lang}
          enhanced={enhanced}
          choices={choices}
          chooseModule={chooseModule}
          chooseScenario={chooseScenario}
          chooseSkillDirect={chooseSkillDirect}
          url={href('art/console.webp')}
          active={module.id}
          entry={choice}
          pulse={feedback.count}
          effect={feedback.effect}
        />
        <DeviceChoices
          active={module.id}
          change={chooseModule}
          enhanced={enhanced}
          lang={lang}
          title={ui.moduleLabel[lang]}
        />
      </div>
      {enhanced && isSkills && (
        <div className="ws-eject-row">
          <button type="button" className="ws-eject" onClick={() => {
            chooseModule(content.defaultModule, 'eject')
            requestAnimationFrame(() => document.getElementById(`ws-device-${content.defaultModule}`)?.focus())
          }}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10H13L8 4ZM3 13H13" fill="none" stroke="currentColor" /></svg>
            {ko ? '카트리지 꺼내기' : 'Eject cartridge'}
          </button>
        </div>
      )}
      {enhanced && (
        <section className="ws-demo" id={`work-${module.id}`} aria-labelledby="ws-question" tabIndex={-1}>
          <h2 id="ws-question">{module.question[lang]}</h2>
          <fieldset className="ws-conditions">
            <legend className="ws-sr">{ui[isSkills ? 'skillLabel' : 'exampleChoice'][lang]}</legend>
            <div className="ws-conditions-row">
              {choices.map((entry) => {
                const id = `ws-choice-${module.id}-${entry.id}`
                return (
                  <Fragment key={id}>
                    <input
                      className="ws-sr"
                      name={choiceKey}
                      type="radio"
                      id={id}
                      value={entry.id}
                      checked={choice.id === entry.id}
                      onClick={choice.id === entry.id ? () => chooseScenario(entry) : undefined}
                      onChange={() => chooseScenario(entry)}
                    />
                    <label htmlFor={id}>{(isSkills ? entry.title : entry.label)[lang]}</label>
                  </Fragment>
                )
              })}
            </div>
          </fieldset>
          <div className={`ws-result${feedback.count ? ' ws-result-changed' : ''}`} key={`result-${module.id}-${choice.id}`}>
            <p className="ws-telemetry">
              {ko ? '시연' : 'DEMO'} · {ko ? module.title.ko : module.title.en.toUpperCase()} · {(isSkills ? choice.title : choice.label)[lang]}
            </p>
            <p className="ws-demo-kicker">{ui.demo[lang]}</p>
            <p className="ws-result-text">{result}</p>
          </div>
          <p className="ws-disclaimer">{ui.workshopSample[lang]}</p>
          <dl className={`ws-decision${feedback.count ? ' ws-decision-changed' : ''}`} key={`decision-${module.id}-${choice.id}`}>
            <div>
              <dt>{ui[isSkills ? 'skillChange' : 'inputSignal'][lang]}</dt>
              <dd>{(isSkills ? choice.change : choice.signal)[lang]}</dd>
            </div>
            <div>
              <dt>{ui[isSkills ? 'sourceLabel' : 'nextCheck'][lang]}</dt>
              <dd>{(isSkills ? choice.source : choice.next)[lang]}</dd>
            </div>
          </dl>
          <div className="ws-notes">
            <div>
              <h3>{module.title[lang]}</h3>
              <p>{module.body[lang]}</p>
            </div>
            <div>
              <h3>{ui.workshopProof[lang]}</h3>
              <p>{module.proof[lang]}</p>
            </div>
          </div>
          <div role="status" className="ws-sr" aria-atomic="true">
            {feedback.text}
          </div>
        </section>
      )}
      <p className="ws-static-disclaimer">{ui.workshopSample[lang]}</p>
      <StaticResults lang={lang} ui={ui} enhanced={enhanced} />
      <nav className="ws-related" aria-label={ui.related[lang]}>
        <span>{ui.related[lang]}</span>
        <a id="related-review" href={href('projects/review/', related, 'lab')}>
          {ko ? '상품 데이터 검수 자동화' : 'Product data review automation'}{' '}
          <span aria-hidden="true">↗</span>
        </a>
        <a
          id="related-monitoring"
          href={href('projects/review/', { ...related, origin: 'monitoring' }, 'monitoring')}
        >
          {ui.seeMonitoring[lang]} <span aria-hidden="true">↗</span>
        </a>
        <a id="related-recommendations" href={href('projects/recommendations/', related)}>
          {ko ? 'AI 추천 결과 비교하기' : 'Compare AI recommendations'} <span aria-hidden="true">↗</span>
        </a>
        <a id="related-ai-office" href={href('projects/ai-office/', related)}>AI Office ↗</a>
        <a id="related-dto" href={href('projects/dto/', related)}>{ko ? 'DTO 디저트' : 'DTO Dessert'} ↗</a>
      </nav>
    </div>
  )
}
