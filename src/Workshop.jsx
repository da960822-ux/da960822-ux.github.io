import React, { Fragment, useRef, useState } from 'react'
import { gsap, useGSAP, motionQuery } from './motion.js'
import {
  createWorkshopVfx, impact, boot, transmission, combineImpacts, combineBoot, burstDuration,
} from './workshopVfx.js'
import content from './data/workshop.json'
import './workshop.css'

const { modules, skills } = content
const reelRates = { retry: 1.8, structure: 1, telegram: 1.45, skills: .7 }
const broadcasts = {
  alert: { badge: 'SENT', ko: '상품 정보 위치 변경', en: 'Product field moved' },
  incomplete: { badge: 'MUTED', ko: '다음 수집 진행 중', en: 'Collection in progress' },
  resolved: { badge: 'RESOLVED', ko: '같은 문제 재발 없음', en: 'No recurrence' },
  partial: { badge: 'PARTIAL', ko: '일부 항목 미해결', en: 'Some issues remain' },
  same: { badge: 'MUTED', ko: '같은 문제 지속', en: 'Issue unchanged' },
}
const cartridges = { writing: 'WRITING', development: 'DEV', report: 'REPORT' }
// Bounds in the visible crop, excluding the fixed lip at the bottom of each tray.
const slots = {
  writing: [1187, 113, 98, 150],
  development: [1281, 84, 99, 179],
  report: [1374, 58, 102, 205],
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
  retry: {
    pass: ['M0 21H32L42 16 47 25 54 9 61 27 70 17 76 21H120', '#ffc383'],
    stop: ['M0 21H30L40 13 46 31 53 4 60 36 69 8 74 28 84 17 92 21H120', '#ffad62'],
    blocked: ['M0 21H30L38 33 45 5 51 34 57 9 64 21H120', '#ff9569'],
  },
  structure: {
    unreadable: ['M0 21H43L48 24 53 21H120', '#d7c396', '9 7'],
    changed: ['M0 21H29V9H55V33H84V21H120', '#ffa45b'],
  },
  telegram: {
    alert: ['M0 21Q15 -5 30 21T60 21T90 21T120 21', '#82f5ff'],
    incomplete: ['M0 21Q15 12 30 21T60 21T90 21T120 21', '#a6daea'],
    resolved: ['M0 21Q15 5 30 21T60 21T90 21T120 21', '#aaff9d'],
    partial: ['M0 21Q15 5 30 21T60 21T90 21T120 21', '#ffbc89'],
    same: ['M0 21Q15 14 30 21T60 21T90 21T120 21', '#bbd79f'],
  },
  skills: {
    writing: ['M0 21H14V10H40V28H62V10H89V28H108V21H120', '#a9e8cc'],
    development: ['M0 21H10V8H31V31H54V8H77V31H99V21H120', '#a4ecc7'],
    report: ['M0 21H17V13H49V28H82V13H108V21H120', '#c3edbb'],
  },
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

function CrtSignal({ active, choice }) {
  if (active === 'retry') {
    const blocked = choice === 'blocked'
    return <div className="ws-retry">
      <b>RETRY LOOP</b>
      <span>TRY #1 [FAIL]</span>
      <span>{blocked ? 'RETRY LOCKED' : 'REWIND ↺'}</span>
      <span>{blocked ? 'NO CALL [STOP]' : choice === 'pass' ? 'TRY #2 [PASS]' : 'TRY #2 [STOP]'}</span>
    </div>
  }
  if (active === 'structure') {
    const hold = choice === 'unreadable'
    return <div className="ws-comparator">
      <b>OLD DOM → LIVE DOM</b>
      <div className="ws-nodes">
        <span>.item</span>
        <i>{hold ? '×' : '↘'}</i>
        <span>{hold ? '?' : '.item'}</span>
      </div>
      <strong>{hold ? 'UNREADABLE · HOLD' : 'DOM DRIFT · ALERT'}</strong>
    </div>
  }
  if (active === 'telegram') {
    const { badge } = broadcasts[choice]
    return <div className="ws-dispatch">
      <b>TX · {badge}</b>
      <strong>{badge === 'MUTED' ? '⊘ SUPPRESSED' : badge === 'RESOLVED' ? '✓ RESOLVED' : '✈ DISPATCH'}</strong>
    </div>
  }
  return <div className="ws-checklist">
    <b>CARTRIDGE MOUNTED · {cartridges[choice]}</b>
    {['01', '02', '03'].map(n => <span key={n}>✓ RULE {n}</span>)}
  </div>
}

function Console({ url, active, choice, choices, pulse, effect, lang, enhanced,
  chooseModule, chooseScenario, chooseSkillDirect }) {
  const chassis = useRef(null)
  const canvas = useRef(null)
  const vfx = useRef(null)
  const spin = useRef(null)
  const burst = useRef(null)
  const tap = useRef(null)
  const [wave, tint, dash] = waves[active][choice]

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
      const observer = new IntersectionObserver(([entry]) => {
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
    const muted = broadcasts[choice]?.badge === 'MUTED'
    const combine = active === 'skills' && effect === 'combine'
    vfx.current.trigger(active, choice, muted, combine)
    const change = gsap.timeline({ paused: reels.paused() })
      .to({}, { duration: burstDuration(combine) }, 0)
      .fromTo(panel, { y: 3, scale: .994 }, {
        y: 0, scale: 1, duration: .28, ease: 'elastic.out(1.1, 0.5)',
      }, 0)
    if (active === 'retry') {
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
      }, muted ? .22 : transmission)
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
        .from('.ws-checklist span', {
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
            <CrtSignal active={active} choice={choice} />
          </div>
        </div>
        <div className="ws-receiver" data-state={active === 'telegram' ? choice : 'idle'}>
          <span className="ws-receiver-glyph" key={active === 'telegram' ? pulse : 'idle'}>
            <i />
            <i />
            <i />
          </span>
        </div>
        {active === 'telegram' && (
          <div className="ws-tg-toast" aria-hidden="true" key={`tx-${pulse}-${choice}`} data-badge={broadcasts[choice].badge}>
            <b>✈️ Telegram Bot</b><strong>{broadcasts[choice].badge}</strong>
            <span>{broadcasts[choice][lang]}</span>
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
              aria-pressed={entry && choice === entry.id}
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

export default function Workshop({ lang, href, query, update, ready: enhanced }) {
  const { ui } = content
  const ko = lang === 'ko'
  const [feedback, setFeedback] = useState({ text: '', count: 0, effect: 'startup' })

  const module =
    modules.find(({ id }) => id === query.module) ??
    modules.find(({ id }) => id === content.defaultModule)
  const isSkills = module.id === 'skills'
  const choices = isSkills ? skills : module.choices
  const choiceKey = isSkills ? 'skill' : 'scenario'
  const choice = choices.find(({ id }) => id === query[choiceKey]) ?? choices[0]
  const result = (isSkills ? choice.sample : choice.result)[lang]
  const related = { from: 'workshop', module: module.id, [choiceKey]: choice.id, via: query.from }
  const fromQuestion = query.from === 'questions'

  function chooseModule(id, effect = id === 'skills' ? 'combine' : 'switch') {
    if (id === module.id) {
      setFeedback(({ count }) => ({ count: count + 1, text: result, effect }))
      return
    }
    const next = modules.find((device) => device.id === id)
    const nextResult = id === 'skills' ? skills[0].sample : next.choices[0].result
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

  function chooseSkillDirect(skillId) {
    const entry = skills.find(({ id }) => id === skillId)
    update({ module: 'skills', scenario: null, skill: skillId })
    setFeedback(({ count }) => ({
      count: count + 1, text: `${entry.title[lang]}. ${entry.sample[lang]}`, effect: 'switch',
    }))
  }

  return (
    <div className={`ws wrap${enhanced ? ' ws-enhanced' : ''}`}>
      <div className="ws-heading">
        <a className="ws-return" href={href('', {}, fromQuestion ? 'question-retry' : 'cover-workshop')}>
          <span aria-hidden="true">←</span>
          {fromQuestion ? (ko ? '질문으로 돌아가기' : 'Back to the question') : ui.returnArchive[lang]}
        </a>
        <h1 tabIndex={-1}>{ui.workshop[lang]}</h1>
        <p>{ui.workshopIntro[lang]}</p>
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
          choice={choice.id}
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
        <section className="ws-demo" id={`work-${module.id}`} aria-labelledby="ws-question">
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
            <p className="ws-telemetry" lang="en">SIGNAL LOCKED · {module.id.toUpperCase()}</p>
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
        <a id="related-review" href={href('projects/review/', related)}>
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
      </nav>
    </div>
  )
}
