import React, { useState } from 'react'
import './study.css'

function Sheet({ label, title, copy, note, children, instrument }) {
  return (
    <section className="study" aria-labelledby="study-title">
      <h2 id="study-title" tabIndex={-1}>{title}</h2>
      <figure className={'study-figure' + (instrument ? ' instrument' : '')}>
        <figcaption>{label}</figcaption>
        {children}
      </figure>
      <div className="study-text">
        <p>{copy}</p>
        <p>{note}</p>
      </div>
    </section>
  )
}

// Native checkboxes keep the two contract examples operable in a static document.
function Contract({ t, office }) {
  const labels = office
    ? [['FINAL.md + Hash', t('파일과 해시 확인', 'Artifact verified')],
       ['Verify Command Exit 0', t('검증 명령 통과', 'Command passed')],
       ['Independent Review', t('독립 검토 승인', 'Review approved')]]
    : [['moodId', t('분위기 ID 포함', 'Include mood ID')],
       ['referenceCardId', t('참조 카드 ID 포함', 'Include reference card ID')]]
  return (
    <fieldset className={office ? 'contract approvals' : 'contract request'}>
      <legend>{office ? '3-Gate Approval Inspector' : 'safeParse · Request Inspector'}</legend>
      {labels.map(([key, label], i) => (
        <label key={key}>
          <input type="checkbox" defaultChecked={i !== 0} />
          <code>{key}</code><span>{label}</span>
        </label>
      ))}
      <div className="contract-answer" role="status" aria-atomic="true">
        {office ? [true, false].map(pass => (
          <div key={String(pass)} className={pass ? 'if-good' : 'if-invalid'}>
            <span className="signal" data-pass={pass}>{pass ? 'HTTP 200 APPROVED' : 'HTTP 409 HELD'}</span>
            <code>{pass ? 'state == "completed"' : 'state != "completed"'}</code>
          </div>
        )) : <>
          <pre><code>{'{'}<span className="mood-field">{'\n  "moodId": "ocean-cafe"'}<span className="card-field">,</span></span>
            <span className="card-field">{'\n  "referenceCardId": "card-01"'}</span>{'\n}'}</code></pre>
          <div className="if-good"><span className="signal">HTTP 200 · VALID XOR</span></div>
          <div className="if-invalid"><span className="signal" data-pass={false}>HTTP 400 · INVALID COMBINATION</span></div>
        </>}
      </div>
    </fieldset>
  )
}

function Pipeline({ t, ready }) {
  const [branch, setBranch] = useState(0)
  const rows = [
    [t('테이크아웃 중심', 'Takeout'), t('무화과 라떼', 'Fig latte'), t('컵 하나로 제공해 들고 가기 쉽습니다.', 'A single cup is easy to carry.')],
    [t('매장 이용 중심', 'Dine-in'), t('무화과 푸딩', 'Fig pudding'), t('접시에 담아 제철 재료를 보여 주기 좋습니다.', 'A plated dessert can showcase the seasonal ingredient.')],
  ]
  const [segment, recommendation, reason] = rows[branch]
  const report = t('가을 무화과 보고서', 'Autumn fig report')
  return <>
    {ready && <div className="pipeline instrument">
      <b>{t('매장 유형별 추천·보고서 설계 흐름', 'Recommendation and report design by café type')}</b>
      <ol>
        <li><b>{t('1. 분류', '1. Classification')}</b><span>{report}</span></li>
        <li><b>{t('2. 전략 선택', '2. Strategy selection')}</b>
          <fieldset>
            <legend className="sr-only">{t('매장 유형', 'Café type')}</legend>
            {rows.map(([name], i) => <label key={name}>
              <input type="radio" name="segment" checked={branch === i} onChange={() => setBranch(i)} />
              {name}
            </label>)}
          </fieldset>
        </li>
        <li><b>{t('3. 추천', '3. Recommendation')}</b><span>{recommendation}</span></li>
        <li><b>{t('4. 보고서 출력', '4. Report')}</b><span className="signal">{segment}</span></li>
      </ol>
      <div role="status" aria-atomic="true">
        <div className="pipeline-report" key={branch}>
          <small>{t('시연용 요약 · 실제 보고서는 위의 다섯 필드를 사용합니다.', 'Demo excerpt · The full report uses the five fields above.')}</small>
          <pre><code>{JSON.stringify({ recommendation, reason, sources: [report, segment] }, null, 2)}</code></pre>
          <b>{t('제안 이유 비교', 'Rationale comparison')}</b>
          <p>− {rows[1 - branch][0]} · {rows[1 - branch][2]}</p>
          <p>+ {segment} · {reason}</p>
        </div>
      </div>
    </div>}
    <StudyTable columns={[t('매장 유형','Café type'), t('제안 예시','Example suggestion'), t('보고서에 남길 이유','Rationale in the report')]} rows={rows} />
  </>
}

function Steps({ rows }) {
  return <ol className="study-steps">{rows.map(([title, body], i) => (
    <li key={title}><span aria-hidden="true">0{i + 1}</span><div><strong>{title}</strong><p>{body}</p></div></li>
  ))}</ol>
}

function StudyTable({ columns, rows }) {
  return (
    <table className="study-table">
      <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map(([name, ...cells]) => (
        <tr key={name}><th scope="row">{name}</th>{cells.map((cell, index) => <td key={columns[index + 1]}>{cell}</td>)}</tr>
      ))}</tbody>
    </table>
  )
}

function Bars({ rows, max }) {
  return <dl className="study-bars">
    {rows.map(([name, value, selected]) => (
      <div key={name} className={selected ? 'marked' : ''}>
        <dt>{name}</dt>
        <dd><span aria-hidden="true"><i style={{width: (100 * Number(value) / max) + '%'}} /></span>{value}</dd>
      </div>
    ))}
  </dl>
}

export default function Study({ id, lang, ready }) {
  const t = (ko, en) => lang === 'ko' ? ko : en
  switch (id) {
    case 'ai-office':
      return <Sheet instrument
        title={t('승인 요청이 거절되면 작업 상태를 다시 읽습니다', 'A rejected approval must leave the task incomplete')}
        label={t('공개 승인 시험에서 확인하는 세 단계', 'What the published approval test checks')}
        copy={t('완료 메시지를 받으면 먼저 검토할 파일을 열 수 있어야 합니다. 검토한 파일은 해시로 식별하고, 검증 명령의 종료 코드와 독립 검토 결과는 같은 작업 기록에 남깁니다.', 'A completion message needs an artifact the reviewer can open. I used the hash to identify the reviewed file and kept the command’s exit code and independent review in the same task record.')}
        note={<>
          {t('승인 거절 후 같은 작업을 다시 조회해 미완료 상태가 유지되는지 확인합니다. ', 'The approval test reads the task back after rejection to confirm it stays incomplete. ')}
          <a className="ink-link" href="#proof">{t('선행 작업의 결과 확인', 'Upstream dependencies')}</a>
          {t(' 시험은 조사 결과물 ', ' checks that the decision agent waits for the upstream research file ')}
          <code>research.md</code>
          {t('가 없으면 후속 의사결정 에이전트의 실행을 보류하는지 확인합니다.', ' before starting.')}
        </>}>
        <ol className="study-test">
          <li><b>{t('입력','Setup')}</b>{t('검토 통과 기록 · ', 'Passing review record · ')}<code>FINAL.md</code>{t(' 없음', ' absent')}</li>
          <li><b>{t('승인 요청','Approval')}</b><code>HTTP 409</code>{t(' 기대', ' expected')}</li>
          <li><b>{t('같은 작업 재조회','Read back')}</b>{t('미완료 상태 기대', 'Task should remain incomplete')}</li>
        </ol>
        <Contract t={t} office />
        <small>{t('체크박스는 승인 조건 설명용입니다. 위 기대 결과는 아래 공개 시험 코드에 있습니다.', 'The checkboxes illustrate the approval rules. The linked test defines the expected results above.')}</small>
      </Sheet>
    case 'dto':
      return <Sheet
        title={t('무화과는 그대로 두고 매장 유형을 바꿉니다', 'Keep the trend and change the café')}
        label={t('설명용 시나리오 · 같은 무화과 메뉴 후보 비교', 'Illustrative scenario · Same fig menu candidates')}
        copy={t('직접 구현한 LangGraph는 분류·전략 선택·추천·보고서 출력의 네 단계입니다. 아래 비교는 매장 조건에 따라 메뉴와 제안 이유가 달라지는 모습을 보여 줍니다.', 'I implemented the four-stage LangGraph for classification, strategy, recommendation, and reporting. This example shows how the café format changes the menu and its rationale.')}
        note={t('표의 두 조건은 보고서 후보를 바탕으로 만든 설명용 시나리오입니다. 비교할 항목은 메뉴 이름과 매장 조건을 반영한 제안 이유입니다.', 'The two rows use the original report’s candidates in an illustrative scenario. Compare the suggested menu item and how its rationale addresses the café’s constraints.')}>
        <Pipeline t={t} ready={ready} />
      </Sheet>
    case 'goat':
      return <Sheet instrument
        title={t('추천 요청에는 분위기 ID와 참조 카드 ID 중 하나를 넣습니다', 'A recommendation takes either a mood ID or a reference card ID')}
        label={t('사진에서 지도까지 · 추천 요청 스키마', 'From photo to map · Recommendation request schema')}
        copy={t('‘바다 카페거리 컷’을 고르면 여행지 세 곳이 나옵니다. 추천 카드에서 안목해변 카페거리를 고르면 지도 첫 방문지로 이어집니다. 분위기로 찾는 경로도 같은 추천 요청 형식을 씁니다.', 'The seaside café scene produces three suggestions. Picking Anmok Beach Coffee Street adds it as the first stop on the map. The mood picker uses the same recommendation request format.')}
        note={t('TypeScript·Express 서버의 요청 형식은 OpenAPI에 정의했습니다. 팀의 공개 시험은 safeParse로 이 계약을 확인합니다. 유효한 ID 하나는 통과하고, 두 ID를 함께 보내거나 둘 다 생략하거나 등록되지 않은 분위기 ID를 보내면 실패합니다.', 'OpenAPI defines the request format for the TypeScript and Express server. The published team test uses safeParse to verify the contract. One valid ID passes. Both IDs, an empty body and an unknown mood ID fail validation.')}>
        <Contract t={t} />
        <small>{t('예시 ID로 두 필드의 조합만 검사합니다. HTTP 상태는 설명용입니다.', 'This demo checks the combination of sample IDs. HTTP responses are illustrative.')}</small>
      </Sheet>
    case 'history-match':
      return <Sheet
        title={t('유사도에 쓰는 특성을 사료에서 확인합니다', 'A match starts with a documented action')}
        label={t('기획 예시 · 가상 응답과 가상 기록', 'Design example · Fictional answer and record')}
        copy={t('팀은 인물 67명의 논문·인터뷰·공식 기록에서 행동을 찾아 두 사람이 근거를 교차 확인하도록 기준을 세웠습니다. 결과 카드에는 공통 특성과 연결된 기록을 함께 보여 주도록 기획했습니다.', 'The team set a rule that two reviewers cross-check the documented actions used to profile 67 people. The planned result card pairs the shared trait with its supporting record.')}
        note={t('실제 매칭 방식은 설문 응답과 인물 특성을 같은 순서의 12개 항목에 놓고 코사인 유사도를 비교합니다. 기획 예시는 질문이 특성과 기록으로 이어지는 방식을 보여 줍니다.', 'The matching design compares answer and profile vectors by cosine similarity, with the same 12 dimensions in the same order. This fictional example shows how a response connects to a trait and then to a record.')}>
        <Steps rows={[
          [t('질문과 응답', 'Prompt and answer'),t('‘도움이 필요한 상황에서 어떻게 할까요?’ → ‘주변 사람과 역할을 나누겠습니다.’', '“What would you do if someone needed help?” → “Divide the work among the people nearby.”')],
          [t('행동을 특성에 연결', 'Map the action to a trait'),t('역할을 나누는 응답을 가상의 ‘협력’ 항목에 연결합니다.', 'Map the answer about dividing work to an illustrative “cooperation” trait.')],
          [t('결과 카드에 근거 표시', 'Show the evidence on the card'),t('‘협력’과 함께 ‘여러 사람과 역할을 나눈 행동’이 담긴 가상 기록을 연결합니다.', 'Show “cooperation” alongside a fictional record of someone dividing tasks with others.')],
        ]} />
      </Sheet>
    case 'jariso':
      return <Sheet
        title={t('“두는 건 말고, 구경만.”', '“I’d just like to watch.”')}
        label={t('바둑 모임 · 대화 설계 예시', 'Go club · Illustrative dialogue')}
        copy={t('‘바둑’이라는 말만 보고 참가 의사로 판단하면 구경하려던 분에게 예약을 권할 수 있습니다. 그래서 음성 인식 문장을 보정하는 단계와 참여 의사를 판정하는 단계를 나눠 설계했습니다.', 'Treating any mention of Go as an intent to play could lead to a booking offer for someone who wants to watch. I designed transcript cleanup and intent detection as separate steps.')}
        note={t('Figma에서는 의사를 확인한 뒤 전화 예약을 제안하는 흐름을 설계했습니다. 이 장면을 시연한 범위는 Figma 화면과 음성 프롬프트 시나리오입니다.', 'The Figma design confirms the user’s intent before offering a phone booking. The demo covered the Figma screens and a voice prompt scenario.')}>
        <div className="study-voice">
          <p><b>{t('마반장','Assistant')}</b>{t('동네에 바둑 모임이 있어요. 한번 가 보실래요?', 'There’s a Go club nearby. Would you like to visit?')}</p>
          <p><b>{t('어르신','Resident')}</b>{t('두는 건 말고, 구경만 하고 싶은데.', 'I’d like to watch, without playing.')}</p>
          <p><b>{t('마반장','Assistant')}</b>{t('구경만 해도 되는 모임을 찾아볼까요?', 'Shall I find a club that welcomes spectators?')}</p>
        </div>
        <small>{t('보정 후에도 “두는 건 말고”를 남깁니다. 확인할 의도는 구경, 예약 상태는 보류입니다.', 'Keep “without playing” in the cleaned transcript. Confirm spectating and leave booking pending.')}</small>
      </Sheet>
    case 'market':
      return <Sheet
        title={t('같은 대파라도 가격을 그대로 비교할 수 있을까요?', 'When can two scallion prices be compared?')}
        label={t('대파 가격표 · 가상 구매 제보', 'Scallion prices · Fictional shopper reports')}
        copy={t('KAMIS 도소매 가격은 가격 흐름의 기준으로 삼고, 실제 구매 조건은 광주 지역 물가와 구매 제보에서 확인하도록 기획했습니다. 비교하려면 품목명과 함께 기준일, 판매 단위, 결제 조건을 맞춰야 합니다.', 'The design uses KAMIS wholesale and retail data for trends and local price data and shopper reports for purchase terms. Like-for-like comparisons require matching the product, date, unit and payment terms.')}
        note={t('예시에서 B의 한 단은 중량을 알 수 없고 할인도 포함합니다. 절약액 계산은 보류하고, 오늘 필요하면 확인된 가격에서 살 수 있는 양을 보거나 같은 용도의 대체 품목을 살핍니다.', 'In the example, B has an unknown bunch weight and includes a discount. Leave the savings figure unset. If the shopper needs scallions today, show what they can buy at the confirmed price or suggest a suitable substitute.')}>
        <StudyTable columns={[t('기준일·가격','Date and price'),t('결제 조건','Payment terms'),t('판정','Decision')]} rows={[
          [t('A · 6월 1일 · 100g / 600원','A · June 1 · ₩600 / 100 g'),t('일반가','Regular price'),t('일반가 기준으로 표시','Show as the regular price')],
          [t('B · 6월 1일 · 1단 / 2,000원','B · June 1 · ₩2,000 / bunch'),t('결제 혜택 포함','Includes payment discount'),t('중량·혜택 확인 전 비교 보류','Hold comparison until weight and discount are known')],
        ]} />
      </Sheet>
    case 'souldog':
      return <Sheet
        title={t('군집 점수는 2개가 높았고 서비스에는 8개를 썼습니다', 'Two clusters scored highest. We used eight.')}
        label={t('군집 수에 따른 실루엣 점수', 'Silhouette score by cluster count')}
        copy={t('약 101만 건은 전처리 전 원본 응답 수입니다. 최종 군집 입력 건수와 실루엣 점수 산정 표본 수는 공개 자료에서 확인되지 않습니다. 문항 신뢰도를 확인한 뒤 비교한 2개와 8개 군집의 실루엣 점수는 모두 0에 가까웠습니다.', 'About 1.01 million responses describes the raw dataset before preprocessing. The available materials do not establish the final clustering row count or the silhouette sample size. After checking question reliability, we found that the two- and eight-cluster solutions both scored close to zero.')}
        note={t('팀은 사용자에게 각 유형을 구체적으로 설명할 수 있는지도 함께 보고 8개를 택했습니다. 가장 가까운 유형 안에서도 어느 요인이 더 가까운지 비교할 수 있도록 요인별 거리 차이를 보여 줬습니다.', 'We chose eight in part to give users more specific profile descriptions. We showed the distance on each trait so users could compare which traits were closer within the nearest profile.')}>
        <Bars max={0.1} rows={[[t('2개','2 groups'),'0.0919'],['3','0.0706'],['5','0.0611'],[t('8 · 채택','8 · chosen'),'0.0489',true],['12','0.0411']]} />
        <div className="study-gap">
          <strong>{t('진돗개 매칭 예시 · 유형 중심과의 차이', 'Jindo match · Distance from the profile center')}</strong>
          <Bars max={0.06} rows={[[t('개방성','Openness'),'0.011',true],[t('신경성','Neuroticism'),'0.058']]} />
          <small>{t('두 항목 중 개방성이 더 가깝습니다. 다섯 항목 중 기록에 차이가 남은 두 개만 표시했습니다.', 'Openness is the closer of the two. These are the two recorded gaps out of five traits.')}</small>
        </div>
      </Sheet>
    case 'districts':
      return <Sheet
        title={t('지역 이름이 같아도 집계 범위부터 확인합니다', 'Check the boundaries before joining by place name')}
        label={t('신촌·아현 상권 분석 · 집계 범위와 단위', 'Sinchon and Ahyeon · Boundaries and units')}
        copy={t('행정동 매출과 자치구 인구는 다른 범위의 집계입니다. 장소 이름을 기준으로 자료를 결합하기 전에 행정동과 자치구를 구분했습니다. 같은 범위에서도 유동인구는 방문 규모, 상주인구는 거주 규모로 읽었습니다.', 'Neighborhood sales and district population cover different areas. I checked the boundary behind each place name before combining data. Within a shared boundary, I read foot traffic as visits and resident counts as the size of the resident population.')}
        note={t('발표자료 22쪽의 연령별 유동인구 수치가 프로젝트 원고에서는 카드 매출 금액으로 표시됐습니다. 단위를 확정할 수 없어 연령별 금액과 순위는 비교에서 뺐습니다. 위 원본 도표는 업종별 매출 합계의 근거입니다.', 'The age-group counts on page 22 of the presentation were labeled as card spending in the project write-up. With the unit unresolved, I excluded spending amounts and rankings by age. The original chart above shows total sales by industry.')}>
        <dl className="study-units">{[
          [t('공간','Geography'),t('행정동과 자치구','Neighborhood and district'),t('대응 확인 후 비교','Verify the mapping first')],
          [t('매출','Sales'),t('업종별 매출액','Sales by industry'),t('금액','Currency')],
          [t('인구','Population'),t('시간대별 유동인구','Foot traffic by hour'),t('인원','People')],
          [t('연령','Age'),t('집계 단위 불일치','Conflicting units'),t('비교 제외','Excluded')],
        ].map(([key, value, unit]) => <div key={key}><dt>{key}</dt><dd>{value}</dd><dd>{unit}</dd></div>)}</dl>
        <small>{t('발표자료 12~13쪽은 연령별 유동인구를 합산한 코드와 그래프를 보여 줍니다.', 'Pages 12–13 of the presentation show the age-group foot traffic aggregation code and chart.')}</small>
      </Sheet>
    case 'finance':
      return <Sheet
        title={t('2022년 1분기, 두 이익 지표가 함께 적자로 돌아섰습니다', 'Both profit measures turned negative in Q1 2022')}
        label={t('발표 그래프의 추세 재구성 · 2021~2024년', 'Trend traced from the presentation · 2021–2024')}
        copy={t('2021년 4분기에 정점을 찍었던 영업이익이 이듬해 1분기에 음수로 바뀌었습니다. 당기순이익도 같은 분기에 0 아래로 내려갔습니다. 발표 그래프의 두 선을 같은 분기 축에 놓으면 전환점을 찾을 수 있습니다. 급변한 분기는 원자료와 다시 대조했습니다.', 'Operating profit peaked in Q4 2021 and turned negative in the next quarter. Net income crossed zero in the same period. Aligning the two traces from the presentation exposes that turning point. I checked unusual quarters against the source figures.')}
        note={t('핵심 지표를 고를 때 매출로 사업 규모를, 자산과 자본으로 재무 규모를, 부채총계와 부채비율로 부채 부담을 보도록 구성했습니다. 부채가 그대로여도 자본이 줄면 부채비율이 오를 수 있어 두 부채 지표를 같이 남겼습니다.', 'The five KPIs answer three different questions. Revenue shows the scale of the business, assets and equity describe its financial base, and total liabilities and debt-to-equity show the burden. Keeping both liability measures shows when a ratio rises because equity fell.')}>
        <div className="study-chart">
          {[[t('영업이익','Operating profit'),[926,930,944,833,1009,950,943,915,948,963,938,855,948,945,941,844]],
            [t('당기순이익','Net income'),[942,940,950,889,1005,954,965,963,960,962,945,895,962,952,950,877]]].map(([name, points]) =>
              <div key={name}><strong>{name}</strong>
                <svg viewBox="0 0 480 98" role="img" aria-label={t('2022년 1분기 적자, 다음 분기 흑자로 복귀', 'Loss in Q1 2022, back to profit in Q2')}>
                  <rect x="111" y="0" width="26" height="98" fill="#ffdbbf" />
                  <path d="M4 75H476" stroke="currentColor" strokeDasharray="3 3"/>
                  <polyline fill="none" stroke="currentColor" strokeWidth="3" points={points.map((y, i) => (4 + i * 30) + ',' + (75 + (y - 977) * 0.47)).join(' ')} />
                  <circle cx="124" cy={75 + (points[4] - 977) * 0.47} r="5" fill="#b13909"/>
                  <text x="463" y="68" fontSize="17" fill="currentColor">0</text>
                </svg>
              </div>)}
          <div className="study-axis"><span>2021</span><b>2022</b><span>2023</span><span>2024</span></div>
          <small>{t('표시한 구간은 2022년 1분기입니다. 원본 그래프에서 두 선의 위치를 옮겨 변동 방향만 비교했습니다.', 'The highlight marks Q1 2022. These traces follow the original chart to show direction, not exact amounts.')}</small>
        </div>
        <dl className="study-decisions study-kpis">
          <div><dt>{t('사업 규모','Business scale')}</dt><dd>{t('매출','Revenue')}</dd></div>
          <div><dt>{t('재무 규모','Financial base')}</dt><dd>{t('자산 · 자본','Assets · Equity')}</dd></div>
          <div><dt>{t('부채 부담','Debt burden')}</dt><dd>{t('부채총계 · 부채비율','Total liabilities · Debt-to-equity')}</dd></div>
        </dl>
      </Sheet>
    case 'electricity':
      return <Sheet
        title={t('자체 검증에서 Random Forest의 오차가 가장 낮았습니다', 'Random Forest had the lowest error in validation')}
        label={t('SMAPE · 수치가 낮을수록 오차가 작습니다', 'SMAPE · Lower values indicate less error')}
        copy={t('팀은 같은 검증 구간에서 세 모델을 비교해 SMAPE 5.3089의 Random Forest를 골랐습니다. 제 발표에서는 이 선택 근거와 대회 제출 결과를 따로 설명했습니다.', 'The team compared three models on the same validation period and selected Random Forest at 5.3089 SMAPE. In the presentation, I explained that choice separately from the competition result.')}
        note={t('원인을 좁히려면 정답을 아는 여러 과거 구간을 시간순으로 나눠 같은 설정을 평가하고, 시간대별 오차와 표본 수를 함께 확인해야 합니다.', 'To investigate the difference, evaluate the same setup on multiple chronological holdouts with known outcomes and check both errors and sample sizes by time of day.')}>
        <div className="study-errors">
          <strong>{t('같은 검증 구간에서 비교한 세 모델','Three models on the same validation period')}</strong>
          <Bars max={65} rows={[['Random Forest','5.3089',true],['XGBoost','9.9646'],['Linear Regression','60.3657']]} />
          <strong>{t('Random Forest 자체 검증과 대회 제출 기록','Random Forest validation and competition result')}</strong>
          <Bars max={15} rows={[[t('자체 검증','Validation'),'5.3089'],[t('대회 제출','Competition'),'12.2516',true]]} />
          <small>{t('5.3089는 첨부 비교표의 값입니다. 12.2516은 프로젝트 원고의 제출값이며 성적표는 미첨부입니다.', 'The attached comparison shows 5.3089. The project write-up lists 12.2516 for the submission. The scorecard is unavailable here.')}</small>
        </div>
      </Sheet>
    default:
      return null
  }
}
