import React, { useRef, useState } from 'react'
import { replayReview } from './rules/review.mjs'
import { reviewCases, reviewInitial } from './data/review-lab.mjs'
import { compareAnswers } from './rules/recommend.mjs'
import { feedbackCounts } from './rules/feedback.mjs'
import reviewCode from './rules/review.mjs?raw'
import compareCode from './rules/recommend.mjs?raw'
import feedbackCode from './rules/feedback.mjs?raw'
import './decision-lab.css'

const scenarios = {
  recommendations: {
    code: compareCode, initial: '11111',
    title: ['모델명 검색만으로 추천을 세면', 'A model mention can inflate the count'],
    lead: ['위 시연은 브랜드와 모델을 비교합니다. 이 실험은 같은 답변이 모델명 언급과 확인된 첫 추천에 각각 어떻게 집계되는지 보여 줍니다.',
      'The demo above compares brands and models. This lab traces how each answer contributes to mentions and verified first recommendations.'],
    explanation: ['모델명이 여러 번 나와도 답변 한 건으로 셉니다. 첫 추천은 모델과 규격이 예시 판매 목록에 맞는 답변만 분모에 넣습니다.',
      'An answer counts once even if it repeats a model name. The second denominator includes first recommendations with a verified model and variant.'],
    limit: ['입력의 첫 추천과 규격 일치는 가상 예시에 미리 표시했습니다. 브라우저 코드는 표시된 답변을 집계합니다. 이 표본으로 모델 우열이나 시장 비중을 추정할 수 없습니다.',
      'First recommendations and variant matches are preassigned in the fictional inputs. Browser code aggregates the labels. This sample cannot establish model quality or market share.'],
  },
  'creator-insights': {
    code: feedbackCode, initial: '11111',
    title: ['제품은 좋고 설명은 어려웠다는 댓글', 'A good product and a confusing tutorial'],
    lead: ['가상 댓글에 제품 사용감과 사용법 설명의 평가를 미리 표시했습니다. 댓글을 골라 두 지표가 어떻게 달라지는지 보세요.',
      'The fictional comments have separate labels for product feel and the instructions. Select comments to see how the two measures change.'],
    explanation: ['평가 근거가 있는 대상에만 댓글을 집계합니다. 한 댓글이 두 대상을 평가할 수 있어 분모는 지표별로 읽습니다.',
      'Each measure counts comments with evidence for that subject. Read the denominators separately because one comment can assess both subjects.'],
    limit: ['이 집계는 다음에 볼 제품 속성과 콘텐츠를 고르는 데 씁니다. 협업 성과를 평가하려면 노출 규모와 대상이 비슷한 콘텐츠, 실제 전환 자료가 필요합니다.',
      'These counts help choose which product attributes and content to review next. Measuring partnership performance requires comparable reach and audiences, plus conversion data.'],
  },
}
const answers = [
  { text: ['“M1을 권합니다.”', '“I recommend M1.”'], mentions: ['M1'], first: 'M1', matched: true, label: ['첫 추천 M1 · 규격 일치', 'M1 first · variant match'] },
  { text: ['“M1도 봤지만 M2를 권합니다.”', '“I looked at M1 but recommend M2.”'], mentions: ['M1', 'M2'], first: 'M2', matched: true, label: ['첫 추천 M2 · 규격 일치', 'M2 first · variant match'] },
  { text: ['“먼저 M1 대용량을 추천합니다.”', '“Try the high-capacity M1 first.”'], mentions: ['M1'], first: 'M1', matched: false, label: ['첫 추천 M1 · 목록에 없는 규격', 'M1 first · unlisted variant'] },
  { text: ['“M1과 M2 중 무엇을 더 선호하시나요?”', '“Do you prefer M1 or M2?”'], mentions: ['M1','M2'], first: null, matched: false, label: ['추천 없이 언급', 'Mention only'] },
  { text: ['응답 없음', 'No response'], mentions: null, first: null, matched: false, label: ['미응답', 'Missing'] },
]
const comments = [
  { text: ['“크림은 산뜻한데 설명은 어려워요.”', '“The cream feels light, but the instructions are confusing.”'], product: '+', tutorial: '-', label: ['산뜻함은 사용감, 어려움은 설명에 귀속', 'Light texture → product feel; confusion → instructions'] },
  { text: ['“끈적였지만 바르는 순서는 이해됐어요.”', '“It felt sticky, but I understood the steps.”'], product: '-', tutorial: '+', label: ['끈적임은 사용감, 이해한 순서는 설명에 귀속', 'Stickiness → product feel; clear steps → instructions'] },
  { text: ['“제 피부에는 촉촉했어요.”', '“It left my skin hydrated.”'], product: '+', tutorial: null, label: ['촉촉함은 사용감 평가에만 반영', 'Hydration → product feel only'] },
  { text: ['“영상 덕분에 쓰는 순서를 알았어요.”', '“The video showed me which step comes first.”'], product: null, tutorial: '+', label: ['사용 순서를 이해한 반응은 설명 평가에만 반영', 'Clear sequence → instructions only'] },
  { text: ['“어디서 살 수 있어요?”', '“Where do I buy it?”'], product: null, tutorial: null, label: ['구매처 질문 · 사용감과 설명 평가 없음', 'Purchase question · no rating of feel or instructions'] },
]

function RowContribution({ row, selected, comparison, ko }) {
  if (!selected) return ko ? '선택 해제 · 두 지표에서 제외' : 'Deselected · excluded from both measures'

  const ratio = (count, base) => base ? `${count}/${base}` : (ko ? '제외' : 'excluded')
  if (comparison) {
    const { mentions, answered, wins, valid } = compareAnswers([row], 'M1')
    return ko
      ? `M1 언급 ${ratio(mentions, answered)} · M1 첫 추천 ${ratio(wins, valid)}`
      : `M1 mention ${ratio(mentions, answered)} · M1 first ${ratio(wins, valid)}`
  }

  const product = feedbackCounts([row], 'product')
  const tutorial = feedbackCounts([row], 'tutorial')
  const feel = ratio(product.positive, product.denominator)
  const instruction = ratio(tutorial.positive, tutorial.denominator)
  return ko ? `사용감 ${feel} · 설명 ${instruction}` : `Feel ${feel} · Instructions ${instruction}`
}

function Bar({ title, count, total }) {
  return <div className="lab-measure">
    <div><span>{title}</span><strong>{total ? count + ' / ' + total : '—'}</strong></div>
    <div className="lab-scale" aria-hidden="true"><i style={{ transform: 'scaleX(' + (total ? count / total : 0) + ')' }} /></div>
  </div>
}

const reviewStates = {
  PENDING: ['판정 대기', 'Decision pending'],
  FAST_RESOLVED: ['규칙 판정 완료', 'Rule decision ready'],
  FETCHED: ['원문 확보', 'Source fetched'],
  JUDGED: ['판정 근거 확인', 'Verdict validated'],
  WRITING: ['저장 요청 진행 중', 'Submission in progress'],
  WRITTEN: ['저장 확인 완료', 'Write verified'],
  HOLD: ['보류', 'Hold'],
  VERIFY_PENDING: ['제출 결과 확인 중', 'Verification pending'],
}

function ReviewLab({ lang, query, update, ready }) {
  const caseId = query.labCase ?? 'verify'
  const ko = lang === 'ko'
  const t = (korean, english) => ko ? korean : english
  const [followedCase, setFollowedCase] = useState(null)
  const resultHeading = useRef(null)
  const scenario = reviewCases[caseId]
  const followed = followedCase === caseId
  const events = followed ? [...scenario.events, ...scenario.followUp] : scenario.events
  const trace = replayReview(reviewInitial, events)
  const result = trace.at(-1)
  const verdict = t(...reviewStates[result.state])
  const next = followed
    ? t('현재 값과 이번 요청의 변경 기록을 모두 확인했습니다.', 'The current value and the change record for this request are verified.')
    : t(...scenario.summary)

  return <section className="decision-lab review-lab" aria-labelledby="lab">
    <h2 id="lab" tabIndex={-1}>{t('저장 응답이 끊긴 뒤 무엇을 확인할까요?', 'What do you check after a write response is lost?')}</h2>
    <p className="lab-lead">{t(
      '이 실험은 가상 요청을 순서대로 처리합니다. 값이 보이더라도 이번 요청의 변경 이력을 찾아야 저장이 확인됩니다.',
      'This experiment processes fictional requests in sequence. To verify a write, read back the value and the change record for that request.',
    )}</p>
    <div className="lab-layout">
      {ready && <div className="lab-inputs">
        <div className="lab-result-preview">
          <strong key={result.state} aria-hidden="true">{verdict}</strong>
          <button type="button" aria-controls="review-lab-result" onClick={() => {
            const heading = resultHeading.current
            heading.focus({ preventScroll: true })
            heading.scrollIntoView({ block: 'start' })
          }}>{t('결과 보기', 'View result')}</button>
        </div>
        <fieldset>
          <legend>{t('공개용 가상 사례', 'Simulated cases')}</legend>
          {Object.entries(reviewCases).map(([id, entry]) => <label className="lab-evidence-row" key={id}>
            <input type="radio" name="review-lab-case" value={id} checked={caseId === id}
              aria-labelledby={`lab-case-${id}`} aria-describedby={`lab-evidence-${id}`}
              onChange={() => {
                setFollowedCase(null)
                update({ labCase: id })
              }} />
            <span id={`lab-case-${id}`}>{t(...entry.label)}</span>
            <span className="lab-evidence" id={`lab-evidence-${id}`}>{t(...entry.evidence)}</span>
          </label>)}
        </fieldset>
      </div>}
      <div className="lab-monitor instrument">
        <div className="lab-top">
          <b className="signal">{t('실행 결과', 'Output')}</b>
          {ready && <button type="button" onClick={() => {
            setFollowedCase(null)
            update({ labCase: null })
          }}>{t('초기 입력 복원', 'Reset inputs')}</button>}
        </div>
        <div className="lab-output">
          <h3 id="review-lab-result" ref={resultHeading} tabIndex={ready ? -1 : undefined}>
            <span role="status" aria-atomic="true">{verdict}</span> <code>{result.state}</code>
          </h3>
          <ol key={caseId + result.state} className="lab-state-path" aria-label={t('상태 전이', 'State transitions')}>
            {trace.map(({ state }, i) => {
              const event = events[i - 1]?.type
              if (event === 'MOCK_WRITE') return null
              return <li key={i} aria-current={i === trace.length - 1 ? 'step' : undefined}>
                <code>{state}</code>{event === 'READ_BACK' && <small>{event}</small>}
              </li>
            })}
          </ol>
          {ready && scenario.action && <button type="button" className="lab-follow-up"
            aria-disabled={followed} onClick={() => !followed && setFollowedCase(caseId)}>
            {followed ? t('확인 완료', 'Verified') : t(...scenario.action)}
          </button>}
          <dl className="lab-trace">
            <div><dt>{t('재조회 값', 'Current value')}</dt><dd>{result.current ?? t('빈칸', 'Blank')}</dd></div>
            <div><dt>{t('요청', 'Request')}</dt><dd>{result.requestId ?? result.requests.at(-1) ?? '—'}</dd></div>
            <div><dt>{t('변경 기록', 'Change record')}</dt><dd>{result.receipt
              ? `${result.receipt.id} · ${result.receipt.requestId}`
              : result.reads ? t('미확인', 'Unverified') : '—'}</dd></div>
            <div><dt>{t('제출 시도 / 가상 반영 / 재조회', 'Attempts / simulated writes / readbacks')}</dt>
              <dd>{result.requests.length} / {result.writes} / {result.reads}</dd></div>
          </dl>
          <p><b>{t('근거', 'Evidence')}</b> {t(...scenario.evidence)}</p>
          <p><b>{t('다음 확인', 'Follow-up')}</b> {next}</p>
        </div>
      </div>
    </div>
    {!ready && <table className="lab-scenario-table">
      <caption>{t('다른 가상 사례', 'Other simulated cases')}</caption>
      <thead><tr><th scope="col">{t('사례', 'Case')}</th><th scope="col">{t('결과', 'Result')}</th></tr></thead>
      <tbody>{Object.entries(reviewCases).filter(([id]) => id !== caseId).map(([id, entry]) => {
        const { state } = replayReview(reviewInitial, entry.events).at(-1)
        return <tr key={id}><th scope="row">{t(...entry.label)}</th>
          <td><b>{t(...reviewStates[state])}</b><br />{t(...entry.summary)}</td></tr>
      })}</tbody>
    </table>}
    <details className="lab-code">
      <summary>{t('이 예시에서 실행한 JavaScript 보기', 'Inspect the JavaScript behind this example')}</summary>
      <p>{t('공개 시연용 코드입니다. 입력은 브라우저 안에서 처리합니다.', 'The public simulation processes inputs in the browser.')}</p>
      <pre><code>{reviewCode.trim()}</code></pre>
    </details>
    <div className="lab-reading">
      <div><h3>{t('왜 이렇게 설계했나요?', 'Rationale')}</h3>
        <p>{t(
          '현재 값이 같아도 다른 요청의 이력만 있으면 제출 결과를 확인 중으로 둡니다. 전송 전에 멈췄다는 기록을 받은 경우에는 이전 판정으로 돌아가 제출 전 검사를 다시 합니다.',
          'A matching value with history from another request stays pending. Confirmed non-delivery returns the case to its previous verdict for a fresh pre-submit check.',
        )}</p></div>
      <div><h3>{t('어디까지 확인할 수 있나요?', 'Scope of the experiment')}</h3>
        <p>{t(
          '가상 요청을 순서대로 재생합니다. 실제 업무에서 사용한 저장 방식은 공개하지 않습니다.',
          'The lab replays fictional requests in sequence. Production storage details are omitted.',
        )}</p></div>
    </div>
  </section>
}

export default function DecisionLab({ id, lang, query, update, ready }) {
  if (id === 'review') return <ReviewLab {...{ lang, query, update, ready }} />

  const ko = lang === 'ko'
  const text = pair => pair[ko ? 0 : 1]
  const s = scenarios[id]
  const selected = query.lab || s.initial
  const checked = i => selected[i] === '1'
  const comparison = id === 'recommendations'
  const rows = comparison ? answers : comments
  const sample = rows.filter((_, i) => checked(i))
  function toggle(i) {
    const next = selected.slice(0, i) + (checked(i) ? '0' : '1') + selected.slice(i + 1)
    update({ lab: next === s.initial ? null : next })
  }

  let result
  if (comparison) {
    const r = compareAnswers(sample, 'M1')
    result = <>
      <Bar title={ko ? 'M1 언급 / 받은 답변' : 'M1 mentioned / answers'} count={r.mentions} total={r.answered} />
      <Bar title={ko ? 'M1 첫 추천 / 규격이 일치한 답변' : 'M1 first / answers with a variant match'} count={r.wins} total={r.valid} />
      <p>{ko ? `선택 ${sample.length}건 중 ${r.excluded}건은 첫 추천 집계에서 제외합니다.` : `${r.excluded} of ${sample.length} selected rows excluded from the second count.`} {r.share === null && (ko ? '분모가 없어 비율을 표시하지 않습니다.' : 'No valid denominator.')}</p>
    </>
  } else {
    const a = feedbackCounts(sample, 'product')
    const b = feedbackCounts(sample, 'tutorial')
    result = <>
      <Bar title={ko ? '제품 사용감 · 긍정 / 평가' : 'Feel · positive / rated'} count={a.positive} total={a.denominator} />
      <Bar title={ko ? '사용법 설명 · 긍정 / 평가' : 'Tutorial · positive / rated'} count={b.positive} total={b.denominator} />
      <p>{ko ? `평가 근거가 없는 댓글은 제품 ${a.unclassified}건, 설명 ${b.unclassified}건입니다. 대시는 평가할 댓글이 없다는 뜻입니다.` : `No evidence for the product in ${a.unclassified} comments and the tutorial in ${b.unclassified}. A dash means no rated comments.`}</p>
    </>
  }
  return <section className="decision-lab" aria-labelledby="lab">
    <h2 id="lab" tabIndex={-1}>{text(s.title)}</h2>
    <p className="lab-lead">{text(s.lead)}</p>
    <div className="lab-layout">
      <fieldset>
        <legend>{ko ? '공개용 가상 입력' : 'Fictional test inputs'}</legend>
        <p>{ko
          ? '행의 숫자는 전체 집계의 분자와 분모에 각각 더해지는 건수입니다.'
          : 'Each row shows how many counts it adds to the numerator and denominator.'}</p>
        {rows.map((row, i) => <label className="lab-evidence-row" key={i}>
          {ready ? <input type="checkbox" checked={checked(i)} onChange={() => toggle(i)}
            aria-labelledby={`lab-input-${i}`} aria-describedby={`lab-evidence-${i}`} /> : <span>{checked(i) ? '✓' : '–'}</span>}
          <span id={`lab-input-${i}`}>{text(row.text)}</span>
          <span className="lab-evidence" id={`lab-evidence-${i}`}>
            <span>{text(row.label)}</span>
            <b><RowContribution row={row} selected={checked(i)} comparison={comparison} ko={ko} /></b>
          </span>
        </label>)}
      </fieldset>
      <div className="lab-monitor instrument">
        <div className="lab-top"><b className="signal">{ko ? '실행 결과' : 'Output'}</b>
          {ready && <button type="button" onClick={()=>update({lab:null})}>{ko ? '초기 입력 복원' : 'Reset inputs'}</button>}
        </div>
        <div className="lab-output" role="status" aria-atomic="true">{result}</div>
      </div>
    </div>
    <details className="lab-code">
      <summary>{ko ? '이 예시에서 실행한 JavaScript 보기' : 'Inspect the JavaScript behind this example'}</summary>
      <p>{ko ? '포트폴리오용으로 작성한 규칙입니다. 입력은 현재 브라우저에서만 처리합니다.' : 'These rules were written for this portfolio. Inputs are processed in this browser only.'}</p>
      <pre><code>{s.code.trim()}</code></pre>
    </details>
    <div className="lab-reading">
      <div><h3>{ko ? '왜 이렇게 계산하나' : 'Rationale'}</h3><p>{text(s.explanation)}</p></div>
      <div><h3>{ko ? '어디까지 검증할 수 있나' : 'Scope and limits'}</h3><p>{text(s.limit)}</p></div>
    </div>
  </section>
}
