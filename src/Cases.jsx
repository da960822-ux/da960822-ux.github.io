import React, { useRef, useState } from 'react'
import { gsap, useGSAP, ScrollTrigger, motionQuery } from './motion.js'
import portfolio from './data/portfolio.json' with { type: 'json' }
import './cases.css'

const words = {
  example: ['가상 예시', 'Fictional example'],
  choose: ['원문 상태 고르기', 'Choose a source condition'],
  unknown: ['원문 미확인', 'Source unavailable'],
  'explicit-zero': ['원문에 0건 표시', 'Explicit zero'],
  equal: ['원문과 기존 값이 모두 8건', 'Both counts are 8'],
  unconfirmed: ['변경 이력 미확인', 'Change history unavailable'],
  help: [
    '‘원문에 0건 표시’를 고르면 변경 이력이 없을 때의 결과도 볼 수 있습니다.',
    'Select “Explicit zero” to try the example with missing change history.',
  ],
  reset: ['처음부터 다시 보기', 'Reset example'],
  hold: ['보류', 'Defer'],
  correct: ['정정 · 확인 완료', 'Corrected · verified'],
  keep: ['유지', 'Keep'],
  verify: ['정정 · 확인 필요', 'Corrected · needs verification'],
  holdReason: [
    '원문 근거가 없어 빈칸을 보존하고 확인 사유를 남기는 경우입니다.',
    'Without a source count, this scenario keeps the field blank and records why it needs review.',
  ],
  correctReason: [
    '원문에 0건이 명시되어 0으로 정정하고 값과 이력까지 확인한 경우입니다.',
    'The source explicitly says zero. In this scenario both the corrected value and its history are verified.',
  ],
  keepReason: [
    '원문과 기존 값이 모두 8건이라 저장할 변경이 없습니다.',
    'Both counts are 8, so there is no change to save.',
  ],
  verifyReason: [
    '값은 0으로 저장된 상태를 가정합니다. 후속 작업은 변경 이력 확인입니다.',
    'This scenario assumes zero was saved. The next step is to verify its history.',
  ],
  input: ['기존 값', 'Previous'],
  source: ['원문', 'Source'],
  result: ['판정', 'Decision'],
  blank: ['빈칸', 'Blank'],
  unavailable: ['미확인', 'Unavailable'],
  saved: ['가상 저장값', 'Simulated saved value'],
  history: ['변경 이력', 'History'],
  write: ['저장 작업', 'Write'],
  noWrite: ['저장 안 함', 'No write'],
  checked: ['확인', 'Verified'],
  notChecked: ['미확인', 'Unverified'],
  na: ['해당 없음', 'Not applicable'],
  allCases: ['조건별 결과 모두 보기', 'See all conditions'],
  response: ['응답 상태', 'Response state'],
  monitoring: ['모니터링 화면 개선', 'Monitoring view'],
  monitorQ: [
    '응답이 오지 않은 항목은 어떻게 표시할까요?',
    'How should an item with no response appear?',
  ],
  monitorIntro: [
    '결과가 도착한 항목부터 보여주고, 아직 응답이 없는 항목에는 ‘응답 대기’라고 표시했습니다. 빠진 응답을 다시 받아도 확인이 필요한 항목은 그대로 남습니다.',
    'Results appear as they arrive. Missing responses stay pending. A retry does not erase items that still need review.',
  ],
  monitorReplay: [
    '저장한 응답을 같은 대기 시간과 캐시 조건에서 변경 전후 각 1회 재생했습니다.',
    'I replayed a saved response once per version with the same delay and cache settings.',
  ],
  partial: ['일부만 도착했을 때', 'Partial response'],
  recovered: ['다시 조회한 뒤', 'After retry'],
  ok: ['정상', 'Confirmed'],
  check: ['확인 필요', 'Needs review'],
  wait: ['응답 대기', 'Awaiting response'],
  unit: ['비교 단위', 'Compare by'],
  brand: ['브랜드 M', 'Brand M'],
  model: ['모델 M1', 'Model M1'],
  rounds: ['답변 범위', 'Answers'],
  first: ['첫 답변', 'First answer'],
  all: ['답변 4회 모두', 'All 4 answers'],
  home: ['집에서 음악 듣기', 'Listening at home'],
  commute: ['출퇴근길에 음악 듣기', 'Commuting'],
  firstBrand: [
    '두 경우 모두 첫 답변에서 브랜드 M을 추천했습니다.',
    'Both first answers recommend brand M.',
  ],
  firstModel: ['첫 답변에서는 모두 M1을 추천했습니다.', 'Both first answers recommend M1.'],
  allBrand: [
    '두 경우 모두 네 번 내내 브랜드 M을 추천했습니다.',
    'Both scenarios returned brand M four times.',
  ],
  allModel: [
    '집에서 듣는 조건에서는 네 번 모두 M1을 추천했습니다. 출퇴근 조건에서는 첫 번째만 M1을, 이후 세 번은 M2를 추천했습니다.',
    'At home, M1 came first in all four answers. For commuting, M1 came first once, then M2 three times.',
  ],
  firstChoice: [
    '답변별 첫 추천을 미리 넣은 시연입니다. 브랜드와 모델 중 무엇을 셀지 바꿉니다.',
    'Each first recommendation is supplied in this demo. Switch between counting brands and models.',
  ],
  noResponses: ['비교할 수 있는 응답이 없습니다.', 'There are no responses to compare.'],
  included: ['집계에 포함', 'Counted'],
  excluded: ['다른 모델', 'Different model'],
  noAnswer: ['유효 응답 없음', 'No valid answer'],
  topic: ['분석할 대상', 'Choose a subject'],
  product: ['제품에 대한 반응', 'Product feedback'],
  creator: ['협업할 크리에이터', 'Creator fit'],
}
const t = (key, lang) => words[key]?.[lang === 'en' ? 1 : 0] || key
const bilingual = (lang, ko, en) => (lang === 'ko' ? ko : en)
const resultFor = {
  unknown: ['hold', 'holdReason'],
  'explicit-zero': ['correct', 'correctReason'],
  equal: ['keep', 'keepReason'],
  unconfirmed: ['verify', 'verifyReason'],
}

function CaseHeading({ label, title, lang }) {
  return (
    <>
      <div className="case-overline">
        <span>{label}</span>
        <span>{t('example', lang)}</span>
      </div>
      {title && <h2 className="case-prompt">{title}</h2>}
    </>
  )
}

function CaseReference({ ready, lang, children }) {
  return (
    <>
      {ready && (
        <details className="case-alternatives">
          <summary>{t('allCases', lang)}</summary>
          {children}
        </details>
      )}
      <div className={`case-reference${ready ? ' case-reference-print' : ''}`}>{children}</div>
    </>
  )
}

function Choices({ label, name, options, value, onChange, lang }) {
  return (
    <fieldset className="case-choices">
      <legend>{t(label, lang)}</legend>
      <div>
        {options.map(([v, key]) => (
          <label key={v} className={value === v ? 'is-selected' : ''}>
            <input
              type="radio"
              name={name}
              value={v}
              checked={value === v}
              onChange={() => onChange(v)}
            />
            {t(key, lang)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
function ReviewTable({ lang }) {
  return (
    <div className="case-table-wrap">
      <table className="case-table">
        <thead>
          <tr>
            {['input', 'source', 'result', 'saved', 'history'].map((k) => (
              <th scope="col" key={k}>{t(k, lang)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {portfolio.demo.review.map((row) => {
            const id = row.id
            return (
              <tr key={id}>
                <td>{row.previous === null ? t('blank', lang) : row.previous}</td>
                <td>{row.source === null ? t('unavailable', lang) : row.source}</td>
                <td>{t(resultFor[id][0], lang)}</td>
                <td>{row.source === 0 ? row.source : t('noWrite', lang)}</td>
                <td>
                  {t(
                    id === 'explicit-zero' ? 'checked' : id === 'unconfirmed' ? 'notChecked' : 'na',
                    lang,
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
function ReviewProcess({ lang, condition }) {
  const list = useRef(null)
  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add(
        motionQuery + ' and (min-height: 750px) and (min-width: 960px)',
        () => {
          const rows = [...list.current.children]
          // Keep the first step reachable even when all four rows fit above the fold.
          const guide = () => {
            const first = rows[0].getBoundingClientRect()
            return Math.round(Math.min(innerHeight * .55, first.top + scrollY + first.height / 2))
          }
          for (const trigger of rows) {
            ScrollTrigger.create({
              trigger,
              start: () => 'top ' + guide() + 'px',
              end: () => 'bottom ' + guide() + 'px',
              toggleClass: 'reading',
            })
            gsap.fromTo(trigger.querySelector('.review-step-rule'), { scaleX: .1 }, {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: { trigger, start: 'clamp(top 95%)', end: 'clamp(top 65%)', scrub: .28 },
            })
          }
          return () => rows.forEach((row) => row.classList.remove('reading'))
        },
      )
      return () => media.revert()
    },
    { scope: list, dependencies: [condition], revertOnUpdate: true },
  )
  const steps =
    lang === 'ko'
      ? [
          ['입력', '검수 규칙에 따라 후기 수가 비었거나 원문과 대조할 상품을 고릅니다.'],
          ['분석', 'AI가 같은 상품의 원문에서 후기 수를 뒷받침하는 문구를 찾습니다.'],
          [
            '검증',
            '원문에 적힌 수와 기존 값을 비교합니다. 근거가 없으면 담당자에게 확인할 이유를 남깁니다.',
          ],
          ['결과', '값을 고쳤다면 저장한 수와 변경 이력을 따로 확인합니다.'],
        ]
      : [
          ['Input', 'Review rules flag blank counts and products that need a source check.'],
          ['Analysis', 'AI looks for a review count on the matching product page.'],
          [
            'Verification',
            'The tool compares the two counts and flags missing evidence for a person to review.',
          ],
          ['Outcome', 'After a correction, I check the saved count and its history separately.'],
        ]
  return (
    <ol className="review-process" ref={list}>
      {steps.map(([title, text], i) => (
        <li key={title}>
          <i className="review-step-rule" aria-hidden="true" />
          <span>0{i + 1}</span>
          <b>{title}</b>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  )
}
function Review({ lang, query, update, ready }) {
  const condition = query.condition || 'unknown'
  const row = portfolio.demo.review.find((x) => x.id === condition)
  const zero = condition === 'explicit-zero' || condition === 'unconfirmed'
  return (
    <section className="case-figure case-review" id="review-demo" tabIndex={-1}>
      <CaseHeading lang={lang} label={bilingual(lang, '검수 판단 시연', 'Review decision demo')}
        title={bilingual(lang, '후기 수가 비어 있다면 어떻게 처리할까요?', 'What happens when a review count is missing?')} />
      {ready && (
        <div className="case-interaction">
          <Choices
            label="choose"
            name="review-condition"
            options={['unknown', 'explicit-zero', 'equal'].map((x) => [x, x])}
            value={zero ? 'explicit-zero' : condition}
            onChange={(v) => update({ condition: v })}
            lang={lang}
          />
          <label className="case-check">
            <input
              type="checkbox"
              aria-describedby="review-history-help"
              checked={condition === 'unconfirmed'}
              disabled={!zero}
              onChange={(e) => update({ condition: e.target.checked ? 'unconfirmed' : 'explicit-zero' })}
            />
            <span>{t('unconfirmed', lang)}</span>
          </label>
          <p className="case-help" id="review-history-help">{t('help', lang)}</p>
          <div className="review-ledger" aria-live="polite" aria-atomic="true">
            <div>
              <small>{t('input', lang)}</small>
              <strong>{row.previous === null ? '—' : row.previous}</strong>
              {row.previous === null && <span>{t('blank', lang)}</span>}
            </div>
            <div>
              <small>{t('source', lang)}</small>
              <strong>{row.source === null ? '?' : row.source}</strong>
              {row.source === null && <span>{t('unavailable', lang)}</span>}
            </div>
            <div key={condition} className="review-outcome" data-condition={condition}>
              <small>{t('result', lang)}</small>
              <strong className="signal">{t(resultFor[condition][0], lang)}</strong>
              <span>{t(resultFor[condition][1], lang)}</span>
            </div>
            <div className="review-trace">
              <small>{t('write', lang)}</small>
              <b>{zero ? `${t('saved', lang)} 0` : t('noWrite', lang)}</b>
            </div>
            <div className="review-trace">
              <small>{t('history', lang)}</small>
              <b>{t(zero ? (condition === 'unconfirmed' ? 'notChecked' : 'checked') : 'na', lang)}</b>
            </div>
            <div className="review-next">
              <small>{bilingual(lang, '후속 확인', 'Follow-up')}</small>
              <b>{{
                unknown: bilingual(lang, '담당자가 원문을 다시 확인', 'Ask a person to verify the source'),
                'explicit-zero': bilingual(lang, '저장값과 이력 대조 완료', 'Saved value and history checked'),
                equal: bilingual(lang, '현재 값 유지', 'Leave the current value in place'),
                unconfirmed: bilingual(lang, '이미 저장한 값의 이력을 확인', 'Check the history for the saved value'),
              }[condition]}</b>
            </div>
          </div>
          <button
            type="button"
            className="case-reset"
            onClick={() => condition !== 'unknown' && update({ condition: 'unknown' })}
          >
            {t('reset', lang)} ↺
          </button>
        </div>
      )}
      <CaseReference ready={ready} lang={lang}>
        <ReviewTable lang={lang} />
        {Object.keys(resultFor).map((k) => (
          <p key={k}>
            <b>{t(resultFor[k][0], lang)}.</b> {t(resultFor[k][1], lang)}
          </p>
        ))}
      </CaseReference>
    </section>
  )
}
const monitoringRows = {
  partial: ['ok', 'check', 'wait'],
  recovered: ['ok', 'check', 'ok'],
}

function monitorSummary(panel, lang) {
  const rows = monitoringRows[panel]
  const confirmed = rows.filter((row) => row === 'ok').length
  const pending = rows.filter((row) => row === 'wait').length
  const review = rows.length - confirmed - pending
  const received = rows.length - pending
  const receiveNote = pending ? `${rows.length}건 중 ${received}건 도착` : `${received}건 모두 도착`
  return bilingual(
    lang,
    `${receiveNote} · 정상 ${confirmed}건 · 확인 필요 ${review}건 · 대기 ${pending}건`,
    `${received} of ${rows.length} received · ${confirmed} confirmed · ${review} needs review · ${pending} pending`,
  )
}

function Monitoring({ lang, query, update, ready }) {
  const panel = query.panel === 'recovered' ? 'recovered' : 'partial'
  const rows = monitoringRows[panel]
  return (
    <section className="case-monitor" id="monitoring" tabIndex={-1}>
      <h2>{t('monitoring', lang)}</h2>
      <div className="case-evidence-layout">
        <div className="case-figure">
          <CaseHeading lang={lang} label={bilingual(lang, '응답 상태 시연', 'Response state demo')} />
          {ready && (
            <div className="case-interaction">
              <Choices
                label="response"
                name="monitor-panel"
                options={['partial', 'recovered'].map((x) => [x, x])}
                value={panel}
                onChange={(v) => update({ panel: v })}
                lang={lang}
              />
              <table className="case-table monitor-rows">
                <thead><tr>
                  <th scope="col">{bilingual(lang, '항목', 'Item')}</th>
                  <th scope="col">{t('response', lang)}</th>
                </tr></thead>
                <tbody key={panel}>{rows.map((r, i) => (
                  <tr key={i}>
                    <th scope="row">{String.fromCharCode(65 + i)}</th>
                    <td><span className="signal" data-state={r}>{t(r, lang)}</span></td>
                  </tr>
                ))}</tbody>
              </table>
              <p className="monitor-summary" role="status" aria-atomic="true">{monitorSummary(panel, lang)}</p>
            </div>
          )}
          <CaseReference ready={ready} lang={lang}>
            <table className="case-table">
              <thead><tr>
                <th scope="col">{bilingual(lang, '항목', 'Item')}</th>
                <th scope="col">{t('partial', lang)}</th>
                <th scope="col">{t('recovered', lang)}</th>
              </tr></thead>
              <tbody>{monitoringRows.partial.map((r, i) => (
                <tr key={i}>
                  <th scope="row">{String.fromCharCode(65 + i)}</th>
                  <td>{t(r, lang)}</td><td>{t(monitoringRows.recovered[i], lang)}</td>
                </tr>
              ))}</tbody>
            </table>
            <p>{monitorSummary('partial', lang)}</p>
            <p>{monitorSummary('recovered', lang)}</p>
          </CaseReference>
        </div>
        <div className="case-reading">
          <h3>{t('monitorQ', lang)}</h3>
          <p>{t('monitorIntro', lang)}</p>
          <h4 className="monitor-replay-title">{bilingual(lang, '저장 응답 재생 결과', 'Saved-response replay')}</h4>
          <p>{t('monitorReplay', lang)}</p>
          <dl className="monitor-replay-results">
            <div><dt>{bilingual(lang, '첫 표시', 'First result')}</dt><dd>{bilingual(lang, '변경 후 먼저 표시', 'Appeared earlier after the change')}</dd></div>
            <div><dt>{bilingual(lang, '재조회 후 최종 값', 'Final values after retry')}</dt><dd>{bilingual(lang, '변경 전후 일치', 'Matched across both versions')}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}
function countRecommendations(unit, rounds, empty) {
  return portfolio.demo.recommendations.map(({ id, models }) => {
    const answers = models.slice(0, rounds === 'first' ? 1 : 4).map((model) => {
      const valid = !empty && (model === 'M1' || model === 'M2')
      return { model: valid ? model : null, counted: valid && (unit === 'brand' || model === 'M1') }
    })
    const votes = answers.filter(({ counted }) => counted).length
    const responses = answers.filter(({ model }) => model !== null).length
    return { id, answers, rate: responses ? `${votes}/${responses}` : null }
  })
}

const comparisonReason = {
  first: { model: 'firstModel', brand: 'firstBrand' },
  all: { model: 'allModel', brand: 'allBrand' },
}

function Recommendations({ lang, query, update, ready }) {
  const unit = query.unit || 'model'
  const rounds = query.rounds || 'all'
  const empty = query.sample === 'empty'
  const values = countRecommendations(unit, rounds, empty)
  const [previous, setPrevious] = useState(null)
  const ledger = useRef(null)
  useGSAP(() => {
    if (!ready) return
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      gsap.from('.recommend-tokens li', {
        y: 6, opacity: .45, duration: .34, stagger: .035, ease: 'power2.out',
      })
    })
    return () => media.revert()
  }, { scope: ledger, dependencies: [ready, unit, rounds, empty], revertOnUpdate: true })
  const reason = t(empty || values.some(({ rate }) => !rate) ? 'noResponses' : comparisonReason[rounds][unit], lang)

  function choose(key, value) {
    setPrevious(values)
    update({ [key]: value })
  }

  return (
    <section className="case-evidence-layout" id="recommendation-demo" tabIndex={-1}>
      <div className="case-figure case-recommend">
        <CaseHeading lang={lang} label={bilingual(lang, '추천 집계 시연', 'Recommendation counting demo')}
          title={bilingual(lang, '브랜드와 모델을 바꿔 집계해 보세요.', 'Compare the same answers by brand or by model.')} />
        {ready && (
          <div className="case-interaction">
            <Choices
              label="unit"
              name="recommend-unit"
              options={['model', 'brand'].map((x) => [x, x])}
              value={unit}
              onChange={(v) => choose('unit', v)}
              lang={lang}
            />
            <Choices
              label="rounds"
              name="recommend-rounds"
              options={['first', 'all'].map((x) => [x, x])}
              value={rounds}
              onChange={(v) => choose('rounds', v)}
              lang={lang}
            />
            <p className="case-help">{t('firstChoice', lang)}</p>
            <div className="recommend-ledger" ref={ledger}>
              <div className="recommend-header">
                <span>
                  {t('unit', lang)} / {t(unit, lang)}
                </span>
                <span>{t(rounds, lang)}</span>
              </div>
              {values.map(({ id, answers, rate }, row) => (
                <div className="recommend-row" key={id}>
                  <div>
                    <h3>{t(id, lang)}</h3>
                    <ol className="recommend-tokens">
                      {answers.map(({ model, counted }, i) => {
                        const prior = previous?.[row].answers[i]
                        const changed = previous && (!prior || prior.counted !== counted)
                        return (
                          <li className={changed ? 'case-changed' : ''} data-counted={counted} key={i}>
                            <small>{bilingual(lang, `${i + 1}회`, `Run ${i + 1}`)}</small>
                            <b>{model ?? '—'}</b>
                            <span>{t(model ? (counted ? 'included' : 'excluded') : 'noAnswer', lang)}</span>
                          </li>
                        )
                      })}
                    </ol>
                  </div>
                  <div className="recommend-total">
                    <small>{bilingual(lang, '추천 / 유효 응답', 'Matches / valid answers')}</small>
                    <strong className={previous && previous[row].rate !== rate ? 'case-changed' : ''} key={rate}>
                      {rate ?? '—'}
                    </strong>
                  </div>
                </div>
              ))}
              <p role="status" aria-atomic="true">
                {!empty && values.map(({ id, rate }) => rate && <strong key={id}>{t(id, lang)} {rate}. </strong>)}
                {reason}
              </p>
            </div>
          </div>
        )}
        <CaseReference ready={ready} lang={lang}>
          {empty ? <p>{t('noResponses', lang)}</p> : portfolio.demo.recommendations.map(({ id, models }) => (
            <p key={id}><b>{t(id, lang)}</b> · {models.join(' / ')}</p>
          ))}
          <table className="case-table">
            <thead><tr>
              <th scope="col">{t('rounds', lang)}</th>
              <th scope="col">{t('home', lang)}</th>
              <th scope="col">{t('commute', lang)}</th>
            </tr></thead>
            <tbody>{['all', 'first'].flatMap((range) => ['model', 'brand'].map((group) => (
              <tr key={range + group}>
                <th scope="row">{t(group, lang)} · {t(range, lang)}</th>
                {countRecommendations(group, range, empty).map(({ id, rate }) => <td key={id}>{rate || '—'}</td>)}
              </tr>
            )))}</tbody>
          </table>
        </CaseReference>
      </div>
      <div className="case-reading">
        <h3>{bilingual(lang, '무엇을 첫 추천으로 셌나요?', 'What counts as a first recommendation?')}</h3>
        <blockquote>{bilingual(lang,
          '“M1과도 비교해 봤지만, 출퇴근길에는 M2를 권합니다.”',
          '“I compared it with M1, but I recommend M2 for the commute.”')}</blockquote>
        <p>{bilingual(lang,
          '이 가상 답변에서 M1은 비교 대상으로 나옵니다. 첫 추천은 M2입니다. 모델명과 규격이 판매 목록과 일치하는지 확인한 뒤 추천 1건으로 셉니다.',
          'In this fictional answer, M1 is a comparison and M2 is the first recommendation. I count it once after matching the model and variant to the listing.')}</p>
        <p>{bilingual(lang,
          'M1과 M2는 모두 브랜드 M입니다. 그래서 브랜드로 바꾸면 두 모델이 한 집계에 들어갑니다.',
          'Both M1 and M2 belong to brand M, so switching to brand counts puts them in the same group.')}</p>
        <p><a className="ink-link lab-jump" href="#lab">{bilingual(lang,
          '언급·첫 추천·규격별 집계 실험으로 이동',
          'Trace mentions, first choices, and variants in the lab')} <span aria-hidden="true">↓</span></a></p>
      </div>
    </section>
  )
}
function Partnerships({ lang, query, update, ready }) {
  const ko = lang === 'ko'
  const creator = query.topic === 'creator'
  const tr = (a, b) => (ko ? a : b)
  const product = tr('크림이 산뜻해서 좋았어요.', 'I liked the light texture of the cream.')
  const content = tr(
    '바르는 순서를 보여 준 영상도 유용했어요.',
    'The video explaining when to apply it was useful too.',
  )
  const lenses = {
    creator: [
        [
          tr('근거', 'Evidence'),
          tr(
            '사용 순서를 알려 준 설명에 반응했습니다.',
            'The reader valued the step-by-step demonstration.',
          ),
        ],
        [
          tr('협업 검토', 'Partnership review'),
          tr(
            '사용법 설명에 대한 긍정 반응으로 분류합니다. 다른 콘텐츠에도 같은 반응이 있는지 먼저 봅니다.',
            'Code this as positive feedback on the instructions. Look for the same feedback in the creator’s other posts.',
          ),
        ],
        [
          tr('판단의 한계', 'Limit'),
          tr(
            '댓글 한 건으로 협업 적합성이나 구매 전환을 예측할 수 없습니다.',
            'One comment cannot predict partnership fit or sales.',
          ),
        ],
      ],
    product: [
        [
          tr('근거', 'Evidence'),
          tr(
            '산뜻하다는 말은 제품의 사용감을 가리킵니다.',
            '“Light” describes how the cream feels on the skin.',
          ),
        ],
        [
          tr('분류', 'Category'),
          tr(
            '제품 속성은 사용감, 반응은 긍정으로 분류합니다. 여러 리뷰를 모을 때는 같은 속성을 언급한 반응끼리 봅니다.',
            'Code this as positive feedback about texture. When reviewing more comments, compare reactions that discuss the same attribute.',
          ),
        ],
        [
          tr('판단의 한계', 'Limit'),
          tr(
            '한 사람이 남긴 사용감을 제품 전체에 대한 평가로 확대하지 않습니다.',
            'An individual impression says little about overall product quality.',
          ),
        ],
      ],
  }
  return (
    <section className="case-evidence-layout" id="partnership-demo" tabIndex={-1}>
      <div className="case-figure case-partnership">
        <CaseHeading lang={lang} label={tr('평가 기준 시연', 'Coding criteria demo')}
          title={tr('같은 리뷰에서 무엇을 읽을 수 있을까요?', 'What does each part of this review tell us?')} />
        {ready && (
          <div className="case-interaction">
            <Choices
              label="topic"
              name="review-topic"
              options={[
                ['product', 'product'],
                ['creator', 'creator'],
              ]}
              value={creator ? 'creator' : 'product'}
              onChange={(topic) => update({ topic })}
              lang={lang}
            />
            <blockquote className="case-source">
              {creator ? product : <mark>{product}</mark>} {creator ? <mark>{content}</mark> : content}
            </blockquote>
            <div className="instrument lens-panel" data-lens={creator ? 'creator' : 'product'}>
              <div className="lens-map" aria-hidden="true">
                <span>Creator Fit ↑</span><span>Product Feedback →</span><i />
              </div>
              <div className="lens-metrics">
                <b>{t(creator ? 'creator' : 'product', lang)}</b>
                <span>KcELECTRA · {tr('부정 정밀도', 'Negative precision')}<strong>0.44 → 0.80</strong></span>
                <span>XGBoost · AUROC<strong>0.80–0.87</strong></span>
              </div>
              <small>{tr('점은 선택한 관점을 나타냅니다. 수치는 프로젝트의 모델 평가 결과입니다.',
                'The dot marks the selected lens. Metrics describe the project models.')}</small>
            </div>
            <dl aria-live="polite" aria-atomic="true">
              {lenses[creator ? 'creator' : 'product'].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        <CaseReference ready={ready} lang={lang}>
          <blockquote className="case-source">{product} {content}</blockquote>
          <table className="case-table">
            <thead><tr>
              <th scope="col">{tr('관점', 'Lens')}</th>
              <th scope="col">{tr('판단과 한계', 'Reading and limits')}</th>
            </tr></thead>
            <tbody>{['product', 'creator'].map((lens) => (
              <tr key={lens}>
                <th scope="row">{t(lens, lang)}</th>
                <td>{lenses[lens].map(([label, value]) => <p key={label}><b>{label}.</b> {value}</p>)}</td>
              </tr>
            ))}</tbody>
          </table>
        </CaseReference>
      </div>
      <div className="case-reading">
        <h3>{tr('어떤 결정을 도울 수 있을까요?', 'Which decision does each signal support?')}</h3>
        <p>{tr(
          '팀의 분석 정의서에 제품 사용감과 사용법 설명의 평가 기준을 따로 적었습니다. 사용감은 제품 개선, 설명은 협업 후보를 더 살펴볼 단서입니다.',
          'I documented separate criteria for product feel and the creator’s instructions. One guides product improvements and the other helps identify creators for further review.',
        )}</p>
      </div>
    </section>
  )
}

export function Farm({ lang, ready }) {
  const tr = (ko, en) => bilingual(lang, ko, en)
  const [revision, setRevision] = useState('10')
  const confirmed = revision === '15'
  const latest = revision === '10'
  const state = confirmed ? tr('확인 완료', 'Confirmed') : latest ? tr('재확인 필요', 'Reconfirm') : tr('확인 전', 'Draft')
  return (
    <section className="case-evidence-layout case-farm" id="farm-history" tabIndex={-1}>
      <div className="case-figure farm-sheet">
        <CaseHeading lang={lang} label={tr('양파 수확 작업 지시서', 'Onion harvest instruction')}
          title={tr('작업량이 바뀌면 어떤 지시를 볼까요?', 'Which instruction do workers see after a revision?')} />
        {ready && <div className="case-interaction">
          <Choices label={tr('지시 이력', 'Revision')} name="farm-revision" lang={lang}
            value={revision} onChange={setRevision} options={[
              ['20', tr('1차 · 20망 (이전)', 'First · 20 sacks (draft)')],
              ['15', tr('2차 · 15망 (확인 완료)', 'Second · 15 sacks (confirmed)')],
              ['10', tr('최신 · 10망 (재확인 필요)', 'Latest · 10 sacks (reconfirm)')],
            ]} />
        </div>}
        <div className="farm-latest" role="status" aria-atomic="true">
          <p>{latest ? tr('최신 지시', 'Current instruction') : tr('이전 지시', 'Earlier instruction')}</p>
          <strong>{tr('양파', 'Onions')} <mark>{revision}</mark>{tr('망', ' sacks')}</strong>
          <p>{latest ? tr('바뀐 지시를 다시 확인해야 합니다.', 'The revised instruction needs a new confirmation.')
            : confirmed ? tr('농장주가 확인한 수량으로 두 언어의 안내를 전달합니다.', 'Both translations use the quantity confirmed by the farmer.')
            : tr('농장주가 수량을 확인할 때까지 번역과 전달을 보류합니다.', 'Translation and delivery wait for the farmer to confirm the quantity.')}</p>
          <div className="farm-badges instrument" key={revision}>
            {['KO', 'VI', 'NE'].map(code => <span key={code} className="signal" data-pass={confirmed}>
              {code} · {code === 'KO' ? state : confirmed ? tr('전달 완료', 'Sent') : latest ? state : tr('전달 대기', 'On hold')}
            </span>)}
          </div>
        </div>
        <details className="farm-history">
          <summary>{tr('변경 이력 보기', 'View instruction history')}</summary>
          <ol>
            <li>
              <span>{tr('이전 지시 · 농장주 확인', 'Previous revision · confirmed by farm owner')}</span>
              <b>{tr('양파 15망', '15 sacks of onions')}</b>
            </li>
            <li>
              <span>{tr('최초 기록 · 확인 전', 'First draft · before confirmation')}</span>
              <b>{tr('양파 20망', '20 sacks of onions')}</b>
            </li>
          </ol>
        </details>
        <p className="farm-print">{tr('최신 지시 10망(재확인 필요) · 이전 지시 15망(농장주 확인) · 최초 기록 20망(확인 전)', 'Latest 10 sacks (reconfirm) · Previous revision 15 sacks (confirmed) · First draft 20 sacks (unconfirmed)')}</p>
      </div>
      <div className="case-reading">
        <h3>{tr('확인은 지시마다 따로 받습니다', 'Each revision has its own confirmation')}</h3>
        <p>{tr(
          '농장주가 15망을 확인한 뒤 10망으로 바꾸면, 10망 지시는 확인 대기 상태로 표시합니다. 이전 확인 기록은 15망 지시에 남습니다.',
          'If the farm owner confirms 15 sacks and then changes it to 10, the new instruction stays pending. The earlier confirmation belongs to the 15-sack revision.',
        )}</p>
        <p>{tr(
          '농장주가 원문의 작업량과 순서를 확인한 뒤 해당 지시를 번역해 근로자에게 전달하도록 설계했습니다.',
          'I designed the workflow so an instruction is translated and delivered after the farm owner checks the quantity and sequence against the source.',
        )}</p>
      </div>
    </section>
  )
}

export default function CaseDemo({ id, ...props }) {
  if (id === 'review')
    return (
      <>
        <div className="case-evidence-layout">
          <Review {...props} />
          <div className="case-reading">
            <h3>{bilingual(props.lang, '어디에서 AI 판단을 멈출까요?', 'When does the AI hand the decision back?')}</h3>
            <ReviewProcess lang={props.lang} condition={props.query.condition} />
          </div>
        </div>
        <Monitoring {...props} />
      </>
    )
  if (id === 'recommendations') return <Recommendations {...props} />
  if (id === 'creator-insights') return <Partnerships {...props} />
  return null
}
