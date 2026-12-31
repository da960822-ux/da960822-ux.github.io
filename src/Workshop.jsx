import React, { Fragment, useRef, useState } from 'react'
import { gsap, useGSAP, motionQuery } from './motion.js'
import {
  createWorkshopVfx, impact, boot, transmission, combineImpacts, combineBoot, burstDuration,
} from './workshopVfx.js'
import ReviewRun from './ReviewRun.jsx'
import HandoffReport, { handoffText } from './HandoffReport.jsx'
import SystemAtlas from './SystemAtlas.jsx'
import content from './data/workshop.json' with { type: 'json' }
import './workshop.css'

const { modules, skills } = content
const firstChoice = { retry: 'fast', structure: 'changed', telegram: 'partial-run', skills: 'approval' }

function outcome(entry, lang) {
  return entry.tasks ? handoffText(entry, lang) : (entry.sample ?? entry.result)[lang]
}

const walkthrough = [
  ['retry', 'fast', '명확한 값 자동 판정', 'Check an explicit value'],
  ['retry', 'stop', '잘못된 인용 차단', 'Stop a wrong citation'],
  ['telegram', 'partial-run', '담당자 인계', 'Human handoff'],
  ['structure', 'changed', '구조 변경 감지', 'Detect a layout change'],
  ['skills', 'replay', 'LangGraph 개선안 검증', 'Test the LangGraph proposal'],
]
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
            <b>{report.dispatched && '✈ '}{lang === 'ko' ? '가상 보고' : 'Sample report'}</b>
            <strong>{report.badge}</strong>
            <span>{report[lang]}</span>
          </div>
        )}
        <div className="ws-reels">
          <i className="ws-reel ws-reel--left" />
          <i className="ws-reel ws-reel--right" />
        </div>
        {enhanced && skills.map(({ id, title }) => (
          <button key={id} type="button" className="ws-hardware ws-socket" tabIndex={-1} data-slot={id}
            style={slice(slots[id])} title={title[lang]} aria-label={title[lang]}
            aria-pressed={active === 'skills' && choice === id} onClick={() => chooseSkillDirect(id)}>
            <span className="ws-slot" />
          </button>
        ))}
        {enhanced && modules.map(({ id, title }) => (
          <button key={id} type="button" className="ws-hardware ws-actuator" tabIndex={-1} data-device={id}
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
              aria-pressed={entry && choice === entry.id} tabIndex={-1}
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

function ScenarioFacts({ entry, lang }) {
  return (
    <dl className="ws-facts">
      {entry.facts.map(({ label, value }) => (
        <div key={label.en}>
          <dt>{label[lang]}</dt>
          <dd>{value[lang]}</dd>
        </div>
      ))}
    </dl>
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
                      {entry.tasks ? <HandoffReport entry={entry} lang={lang} /> : <>
                        <strong>{outcome(entry, lang)}</strong>
                        <ScenarioFacts entry={entry} lang={lang} />
                        <p>{(isSkills ? entry.change : entry.signal)[lang]}</p>
                        <p>{(isSkills ? entry.source : entry.next)[lang]}</p>
                      </>}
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

export default function Workshop({ lang, href, query, update, ready: enhanced, legacyWorkshop, children }) {
  const { ui } = content
  const ko = lang === 'ko'
  const [feedback, setFeedback] = useState({ text: '', count: 0, effect: 'startup' })

  const module =
    modules.find(({ id }) => id === query.module) ??
    modules.find(({ id }) => id === content.defaultModule)
  const isSkills = module.id === 'skills'
  const choices = isSkills ? skills : module.choices
  const choiceKey = isSkills ? 'skill' : 'scenario'
  const choice = choices.find(({ id }) => id === (query[choiceKey] || firstChoice[module.id])) ?? choices[0]
  const result = outcome(choice, lang)
  const step = walkthrough.findIndex(([id, sample]) => module.id === id && choice.id === sample)

  const nextStep = walkthrough[step + 1]

  function chooseModule(id, effect = id === 'skills' ? 'combine' : 'switch') {
    if (id === module.id) {
      setFeedback(({ count }) => ({ count: count + 1, text: result, effect }))
      return
    }
    const next = modules.find((device) => device.id === id)
    const entry = (id === 'skills' ? skills : next.choices).find(c => c.id === firstChoice[id])
    update({ module: id, scenario: null, skill: null })
    setFeedback(({ count }) => ({
      count: count + 1,
      text: `${next.title[lang]}. ${outcome(entry, lang)}`,
      effect,
    }))
  }

  function chooseScenario(entry) {
    if (entry.id !== choice.id) update({ module: module.id, [choiceKey]: entry.id })
    const nextResult = outcome(entry, lang)
    const label = (isSkills ? entry.title : entry.label)[lang]
    setFeedback(({ count }) => ({ count: count + 1, text: `${label}. ${nextResult}`, effect: 'switch' }))
  }

  function explore(id, example) {
    const isTool = id === 'skills'
    const device = modules.find(item => item.id === id)
    const entry = (isTool ? skills : device.choices).find(item => item.id === example)
    update({ module: id, scenario: isTool ? null : example, skill: isTool ? example : null }, 'work-' + id)
    setFeedback(({ count }) => ({
      count: count + 1, text: outcome(entry, lang), effect: isTool ? 'combine' : 'switch',
    }))
    const deck = document.getElementById('ws-device-' + id)
    deck.focus({ preventScroll: true })
    deck.closest('.ws-devices').scrollIntoView({ block: 'start', behavior: matchMedia(motionQuery).matches ? 'smooth' : 'instant' })
  }

  function chooseSkillDirect(skillId) {
    const entry = skills.find(({ id }) => id === skillId)
    update({ module: 'skills', scenario: null, skill: skillId })
    setFeedback(({ count }) => ({
      count: count + 1, text: `${entry.title[lang]}. ${entry.sample[lang]}`, effect: 'switch',
    }))
  }

  return (
    <div className={`ws${enhanced ? ' ws-enhanced' : ''}`}>
      {legacyWorkshop && <p className="ws-update-note" role="status">{ui.updated[lang]}</p>}
      <div id="system-atlas" tabIndex={-1}>
        <SystemAtlas {...{ lang, query, update }} ready={enhanced} onExplore={explore} />
      </div>
      {children}
      <div id="review-console" className="ws-console-header" tabIndex={-1}>
        <h2>{ko ? '자동 검수부터 반복 오류 개선까지' : 'From automatic checks to better rules'}</h2>
        <span>{ko ? '가상 데이터 · 18개 사례' : 'Fictional data · 18 cases'}</span>
      </div>
      {enhanced && <nav className="ws-tour" aria-label={ko ? '핵심 사례 바로 보기' : 'Key examples'}>
        {walkthrough.map(([id, sample, label, en], i) => (
          <button key={sample} type="button" aria-current={step === i ? 'step' : undefined}
            onClick={() => explore(id, sample)}>
            <span>0{i + 1}</span> {ko ? label : en}
          </button>
        ))}
      </nav>}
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
          <h3 id="ws-question">{module.question[lang]}</h3>
          <fieldset className="ws-conditions">
            <legend className="ws-sr">{ui[isSkills ? 'skillLabel' : 'exampleChoice'][lang]}</legend>
            <div className="ws-conditions-row">
              {choices.map((entry, index) => {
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
                    <label htmlFor={id}>
                      <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                      {(isSkills ? entry.title : entry.label)[lang]}
                      <span aria-hidden="true">→</span>
                    </label>
                  </Fragment>
                )
              })}
            </div>
          </fieldset>
          <div className={`ws-result${feedback.count ? ' ws-result-changed' : ''}`} key={`result-${module.id}-${choice.id}`}>
            {choice.tasks ? <HandoffReport entry={choice} lang={lang} /> : <>
              <p className="ws-telemetry">
                <span className="ws-demo-kicker">{ko ? '판단 결과 · 가상 사례' : 'Decision · Sample case'}</span>
                <span>{(isSkills ? choice.title : choice.label)[lang]}</span>
              </p>
              <p className="ws-result-text">{result}</p>
              <ScenarioFacts entry={choice} lang={lang} />
              <dl className={`ws-decision${feedback.count ? ' ws-decision-changed' : ''}`}>
                <div>
                  <dt>{ui[isSkills ? 'skillChange' : 'inputSignal'][lang]}</dt>
                  <dd>{(isSkills ? choice.change : choice.signal)[lang]}</dd>
                </div>
                <div>
                  <dt>{choice.handoff?.[lang] ?? ui[isSkills ? 'sourceLabel' : 'nextCheck'][lang]}</dt>
                  <dd>{(isSkills ? choice.source : choice.next)[lang]}</dd>
                </div>
              </dl>
              {choice.id === 'replay' && (
                <a className="ws-next" href="#selector-repair">{ko ? '담당자가 검토하는 개선안과 적용 기준' : 'How a reviewer checks the proposal'} ↓</a>
              )}
            </>}
            {step >= 0 && nextStep && (
              <button className="ws-next" type="button" onClick={() => explore(nextStep[0], nextStep[1])}>
                {choice.id === 'changed' ? (ko ? '이 사례로 LangGraph 개선안 검증하기' : 'Test the LangGraph proposal') : nextStep[ko ? 2 : 3]} <span aria-hidden="true">→</span>
              </button>
            )}
            {choice.tasks && <a className="ws-next" href="#execution-scope">
              {ko ? '실제 운영 성과와 비교 기준' : 'How the team measured the impact'} <span aria-hidden="true">↓</span>
            </a>}
          </div>
          <div role="status" className="ws-sr" aria-atomic="true">
            {feedback.text}
          </div>
        </section>
      )}
      <p className="ws-static-disclaimer">{ui.workshopSample[lang]}</p>
      <StaticResults lang={lang} ui={ui} enhanced={enhanced} />
      <ReviewRun lang={lang} ready={enhanced} />
    </div>
  )
}
