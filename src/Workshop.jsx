import React, { Fragment, useEffect, useRef, useState } from 'react'
import { gsap, useGSAP, motionQuery } from './motion.js'
import content from './data/workshop.json'
import './workshop.css'

const { modules, skills } = content
const reelRates = { retry: 2.2, structure: 1, telegram: 1.45, skills: .7 }
const waves = {
  retry: {
    pass: ['M0 21H32L42 16 47 25 54 9 61 27 70 17 76 21H120', '#ffc383'],
    stop: ['M0 21H30L40 13 46 31 53 4 60 36 69 8 74 28 84 17 92 21H120', '#ffad62'],
    blocked: ['M0 21H30L38 33 45 5 51 34 57 9 64 21H120', '#ff9569'],
  },
  structure: {
    unreadable: ['M0 21H43L48 24 53 21H120', '#d7c396', '9 7'],
    changed: ['M0 21H29V13H55V29H84V21H120', '#b8e4a2'],
  },
  telegram: {
    alert: ['M0 21H23L31 7H43L52 21H71L79 7H91L100 21H120', '#ffbd7b'],
    incomplete: ['M0 21Q15 9 30 21T60 21H120', '#e7d493', '18 5'],
    resolved: ['M0 21Q15 5 30 21T60 21T90 21T120 21', '#aaff9d'],
    partial: ['M0 21Q15 5 30 21T60 21Q75 14 90 21T120 21', '#c3e99b'],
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

function CrtSignal({ tone }) {
  return (
    <div className={`ws-crt-signal${tone ? ' ws-crt-ghost ws-crt-' + tone : ''}`}>
      <div className="ws-crt-doc"><i /><i /><i /></div>
      <span className="ws-crt-arrow">➜</span>
      <div className="ws-crt-doc ws-crt-doc--second"><i /><i /><i /></div>
    </div>
  )
}

function Console({ url, active, choice, pulse, effect }) {
  const chassis = useRef(null)
  const spin = useRef(null)
  const [wave, tint, dash] = waves[active][choice]
  useGSAP(() => {
    const panel = chassis.current
    // Resolve the overlay against the page, just like the chassis image.
    panel.style.setProperty('--ws-art', `url("${panel.querySelector('.ws-chassis').src}")`)
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      const reels = gsap.to('.ws-reel', { rotation: 360, duration: 4, repeat: -1, ease: 'none' })
      spin.current = reels
      reels.timeScale(reelRates[panel.dataset.module])
      const observer = new IntersectionObserver(([entry]) => {
        reels.paused(!entry.isIntersecting)
        panel.toggleAttribute('data-paused', !entry.isIntersecting)
      })
      observer.observe(panel)
      return () => {
        observer.disconnect()
        panel.removeAttribute('data-paused')
        spin.current = null
      }
    }, chassis)
    return () => media.revert()
  }, { scope: chassis, dependencies: [url], revertOnUpdate: true })
  useEffect(() => {
    const reels = spin.current
    if (!reels) return
    if (pulse) reels.timeScale(5.5)
    const change = gsap.to(reels, {
      timeScale: reelRates[active], delay: pulse ? .22 : 0, duration: .48, ease: 'power3.out',
    })
    return () => change.kill()
  }, [active, pulse])

  return (
    <div
      ref={chassis}
      className="ws-console"
      data-console=""
      data-console-stage=""
      data-module={active}
      data-interacted={pulse > 0 ? '' : undefined}
      aria-hidden="true"
    >
      <img
        className="ws-chassis"
        src={url}
        width="1586"
        height="992"
        alt=""
        fetchPriority="high"
        draggable="false"
      />
      <span className="ws-anchor ws-anchor--reel" data-console-anchor="reel" />
      <span className="ws-anchor ws-anchor--monitor" data-console-anchor="monitor" />
      <div className="ws-crt" data-state={active === 'structure' ? choice : 'idle'}>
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
        <div className="ws-crt-diagram" key={pulse} data-effect={effect}>
          <CrtSignal />
          <CrtSignal tone="red" />
          <CrtSignal tone="cyan" />
          <i className="ws-crt-flash" />
        </div>
      </div>
      <div className="ws-receiver" data-state={active === 'telegram' ? choice : 'idle'}>
        <span className="ws-receiver-glyph" key={active === 'telegram' ? pulse : 'idle'}>
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="ws-reels">
        <i className="ws-reel ws-reel--left" />
        <i className="ws-reel ws-reel--right" />
      </div>
      {active === 'skills' && <span className="ws-slot" data-slot={choice} key={choice} />}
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

  function chooseModule(id, effect = 'switch') {
    if (id === module.id) return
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
    if (entry.id === choice.id) return
    update({ [choiceKey]: entry.id })
    const nextResult = (isSkills ? entry.sample : entry.result)[lang]
    const label = (isSkills ? entry.title : entry.label)[lang]
    setFeedback(({ count }) => ({ count: count + 1, text: `${label}. ${nextResult}`, effect: 'switch' }))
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
