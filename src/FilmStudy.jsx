import React from 'react'
import { PollingReplay, StrokeReplay } from './Replay.jsx'
import { trace } from './data/replays.json'
import './film-study.css'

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

function FarmStudy({ ko, summary, limit, children }) {
  return (
    <>
      <section className="film-study">
        <figure className="field-slip">
          <figcaption>{ko ? '합성 음성 시험에서 빠진 작업' : 'A missing step in the synthetic speech test'}</figcaption>
          <dl>
            <div>
              <dt>{ko ? '입력 음성' : 'Spoken'}</dt>
              <dd><b lang="ko">캐서</b>{ko ? '수확' : 'Dig up'}</dd>
            </div>
            <div>
              <dt>{ko ? '인식 결과' : 'Transcribed'}</dt>
              <dd><b lang="ko">해서</b>{ko ? '수확 누락' : '“Do” · Harvest omitted'}</dd>
            </div>
          </dl>
        </figure>
        <div>
          <h2>{ko ? '전달하기 전에 농장주가 확인하는 이유' : 'Why the farmer checks the instructions first'}</h2>
          <p>{summary}</p>
          <p>{ko
            ? '영상 16초에 농장주가 AI가 정리한 작업 순서와 수량을 확인합니다. 별도 음성 시험에서는 ‘캐서’를 ‘해서’로 인식해 수확 단계가 빠졌습니다. 번역이 자연스러워도 원문에서 빠진 작업은 복원할 수 없으므로, 농장주가 원음을 다시 듣고 작업 목록과 대조하도록 했습니다.'
            : 'At 0:16, the farmer checks the steps and quantities extracted from the recording. In a separate speech test, the transcription misheard the verb for digging up a crop and dropped the harvest step. Even a fluent translation can carry that omission forward, so the farmer can replay the audio and compare it with the list.'}</p>
          <DecisionRows rows={ko ? [
            ['지시가 빠졌거나 불명확함', '확인이 필요한 항목을 표시합니다. 농장주가 내용을 채우거나 현장에서 알려 주기로 정합니다.'],
            ['농장주가 내용을 확인함', '확인한 수량과 작업 순서를 베트남어·네팔어 작업 안내로 전달합니다.'],
            ['전달한 지시가 바뀜', '두 언어의 안내를 바꿉니다. 이전 확인은 당시 지시에 남기고, 새 지시를 다시 확인받습니다.'],
          ] : [
            ['Missing or unclear details', 'Flag the gap so the farmer can fill it in or explain it in the field.'],
            ['Farmer confirms the instruction', 'Deliver the checked quantities and sequence in Vietnamese and Nepali.'],
            ['A sent instruction changes', 'Update both translations. Keep the earlier acknowledgement on its revision and request a new one.'],
          ]} />
          <a className="ink-link" href="#farm-history">{ko ? '수량이 바뀐 예시 보기' : 'See a sample revision'} ↓</a>
        </div>
      </section>
      {children}
      <section className="folio-split outcome">
        <h2>{ko ? '제가 설계한 평가와 팀의 통합 시험' : 'My evaluation design and the team’s integration test'}</h2>
        <div>
          <p>{ko
            ? '저는 작업을 분류하고 번역과 음성 인식의 평가 기준을 설계했습니다. 작업을 올바르게 인식했는지, 확인한 지시가 끝까지 전달되는지를 나눠 봤습니다.'
            : 'I designed the task categories and evaluation criteria for translation and speech recognition. We checked task recognition separately from delivery of confirmed instructions.'}</p>
          <dl className="field-tests">
            <dt>{ko ? '9단계 통합 시험' : 'Nine-step integration test'}</dt>
            <dd>{ko
              ? '팀은 합성 음성과 실제 AI 서비스·데이터베이스를 연결해 통합 시험 9단계를 모두 통과했습니다. 변경 지시가 두 언어에 반영되고, 이전 확인 기록은 앞선 지시에 남는지 확인했습니다.'
              : 'The team passed nine workflow steps using synthetic speech, a live AI service and a database. The test checked that revisions reached both translations and acknowledgements stayed attached to the earlier instruction.'}</dd>
            <dt>{ko ? '사투리 음성 인식 시험 · 12/14' : 'Dialect recognition · 12/14'}</dt>
            <dd>{ko
              ? '14회 중 12회 통과했습니다. 실패한 두 번 모두 ‘캐서’를 ‘해서’로 인식해 수확을 놓쳤습니다. 같은 입력에서 오류가 반복돼 음성 인식은 출시 기준에 미치지 못했습니다.'
              : 'Twelve of 14 trials passed. Both failures misheard the same verb and omitted the harvest step, missing the release criteria.'}</dd>
          </dl>
          <p className="film-limit">{limit}</p>
        </div>
      </section>
    </>
  )
}

function StrokeStudy({ ko, summary, limit }) {
  return (
    <>
      <section className="film-study">
        <figure className="stroke-proof">
          <figcaption>{ko ? '판서 코드의 두 가지 시험 입력' : 'Two test cases for the pen tool'}</figcaption>
          {trace.map(({lastSeenAt, at, lost, elapsed, dist, action}) => {
            const near = action === 'bridge'
            return (
            <div key={at}>
              <p>
                <span>{lastSeenAt} → {at} ms · {elapsed} ms</span>
                <b>{near ? (ko ? '가까이 복귀 · 획 연결' : 'Near · continue') : (ko ? '멀리 복귀 · 새 획' : 'Far · restart')}</b>
              </p>
              <svg viewBox="0 0 440 86" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
                <path d="M4 33H436M4 72H436" strokeOpacity=".2" strokeDasharray="3 6" />
                <path d="M7 32Q54 19 97 27T164 28" strokeWidth="5" />
                <circle cx="164" cy="28" r="5" fill="currentColor" />
                <g stroke="#ffac78">
                  {near ? (
                    <>
                      <path d="M164 28 L189 26Q233 19 297 25T429 24" strokeWidth="5" />
                      <circle cx="189" cy="26" r="7" strokeWidth="3" />
                    </>
                  ) : (
                    <>
                      <circle cx="396" cy="72" r="7" strokeWidth="3" />
                      <path d="M396 72Q417 68 429 70" strokeWidth="5" />
                    </>
                  )}
                </g>
              </svg>
              <small>{ko ? '추적 끊김' : 'Tracking lost'} {lost} ms · {ko ? '이동 거리' : 'Distance'} {dist}</small>
            </div>
          )})}
          <small>{ko
            ? '경과 시간은 마지막 점을 기록한 시각부터 셉니다. 첫 시험에서는 180ms에 추적이 끊겼지만, 마지막 점은 100ms에 찍혔습니다.'
            : 'Time starts at the last recorded point. The first test loses tracking at 180 ms, but the last point was recorded at 100 ms.'}</small>
        </figure>
        <div>
          <h2>{ko ? '마지막 점에서 다시 이을지 결정하는 두 조건' : 'When to join the last point to the next one'}</h2>
          <p>{summary}</p>
          <p>{ko
            ? '43초에 발표 화면으로 돌아오고 49초에는 손끝을 움직여 밑줄을 긋습니다. 밑줄을 긋다 손을 놓치면 마지막으로 손이 보인 시각과 위치를 기준으로 삼습니다. 짧은 시간 안에 가까운 곳으로 돌아와야 두 점을 잇습니다.'
            : 'The slides return at 0:43. At 0:49, the presenter underlines a phrase using a fingertip. If tracking drops mid-stroke, the pen uses the time and position of the last visible point. It connects the next point only if the hand returns soon enough and close enough.'}</p>
        </div>
      </section>
      <StrokeReplay ko={ko} />
      <section className="folio-split outcome">
        <h2>{ko ? '제가 맡은 범위' : 'My contribution'}</h2>
        <div>
          <p>{ko
            ? '저는 PM으로서 시연 순서와 기능을 합칠 기준을 정했습니다. 손이 돌아오기까지 걸린 시간과 마지막 점과의 거리로 획을 판정하는 로직을 구현했습니다.'
            : 'As PM, I set the demo sequence and the criteria for integrating features. I implemented the gesture logic that decides whether to join two stroke points after tracking returns.'}</p>
          <p>{limit}</p>
        </div>
      </section>
    </>
  )
}

function InterviewStudy({ ko, summary, limit }) {
  return (
    <>
      <section className="film-study">
        <figure className="interview-flow">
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
            <li><span>1:15</span><b>{ko ? '결과' : 'Report'}</b><div>{ko ? '질문별 피드백과 다음 과제' : 'Feedback and practice goals'}</div></li>
          </ol>
          <small>{ko
            ? '시각은 시연 영상의 장면 시작점입니다. 분석 대기와 오류 처리는 코드에 근거해 그렸습니다.'
            : 'Times refer to scenes in the demo. The wait and retry paths come from the code.'}</small>
        </figure>
        <div>
          <h2>{ko ? '질문을 듣고 답한 뒤, 피드백이 나오기까지' : 'From the interview question to feedback'}</h2>
          <p>{summary}</p>
          <p>{ko
            ? '55초에는 질문을 듣고, 1분 8초에는 답변을 녹화하고 있습니다. 1분 15초에 질문별 피드백이 보입니다. 답변 하나의 재생 파일과 분석 결과가 준비되는 시점이 다르므로, 화면은 녹화 종료와 분석 완료를 각각 표시합니다.'
            : 'The question arrives at 0:55, the answer is still being recorded at 1:08, and feedback is visible at 1:15. The playback file and the analysis can become available at different times, so the UI tracks recording completion and analysis completion separately.'}</p>
        </div>
      </section>
      <PollingReplay ko={ko} />
      <section className="folio-split outcome">
        <h2>{ko ? '검색 자료가 17건이어도 중복이면 멈춥니다' : 'Why even a 17-record dataset can fail validation'}</h2>
        <div>
          <p>{ko
            ? '면접 피드백을 만들 때 참고하는 가이드 한 건이 빠지고 다른 자료가 두 번 들어오면 총건수는 그대로입니다. 저는 검색 증강 생성(RAG)에 쓸 자료를 벡터로 변환하기 전에 출처와 구성을 확인하는 작업에 참여했습니다.'
            : 'One omitted guide and one duplicate can leave the total unchanged. I worked on checking source identity and coverage before converting retrieval-augmented generation (RAG) guidance into vectors.'}</p>
          <DecisionRows rows={ko ? [
            ['16건 또는 18건', '이 버전에서 요구하는 17건과 달라 변환을 시작하지 않습니다.'],
            ['17건이지만 중복', '출처 식별자와 버전이 같은 쌍이 두 번 나오면 중단합니다.'],
            ['유형 누락', '출처가 모두 달라도 필요한 기업 유형이 빠져 있으면 거부합니다.'],
          ] : [
            ['16 or 18 records', 'Stop before embedding. This release requires exactly 17 records.'],
            ['17 with duplicates', 'Reject repeated combinations of source ID and version.'],
            ['Missing coverage', 'Even distinct sources fail if a required company type is missing.'],
          ]} />
          <p className="film-limit">{ko ? '공개 테스트 코드에 정의된 입력과 기대 결과입니다. 이 자료로 피드백의 정확도를 측정하지는 않았습니다.' : 'These are inputs and expectations in the published tests. They do not measure feedback accuracy.'}</p>
        </div>
      </section>
      <section className="folio-split outcome">
        <h2>{ko ? '늦게 도착한 녹화 데이터와 결과 조회 오류 처리' : 'Handling late recording data and polling errors'}</h2>
        <div>
          <p>{ko
            ? '팀의 분석 API를 React 화면에 연결하면서 현재 답변의 녹화 데이터만 모으고, 분석 중과 조회 실패를 별도 상태로 처리했습니다.'
            : 'I connected the React UI to the team’s analysis API. The recording hook keeps data for the current answer, and the UI treats pending analysis and a failed status check as distinct states.'}</p>
          <DecisionRows rows={ko ? [
            ['이전 답변의 영상 조각 도착', '현재 녹화에 속하고 내용이 있는 조각만 모아 재생 파일을 만듭니다.'],
            ['분석 작업이 진행 중', '대기 상태를 보여 주고 결과 준비 여부를 조회합니다.'],
            ['결과 조회가 429·502·503으로 실패', '오류가 연속될 때 최대 세 번 더 요청합니다.'],
            ['다른 오류 또는 재시도 한도 도달', '자동 재시도를 멈추고 오류를 호출부로 전달합니다.'],
          ] : [
            ['A chunk arrives from an earlier answer', 'Build the playback file from nonempty chunks that belong to the current recording.'],
            ['Analysis is still running', 'Keep the waiting state visible and check whether the result is ready.'],
            ['Status check returns 429, 502 or 503', 'Retry the status check up to three additional times.'],
            ['Other error or retry budget exhausted', 'Stop retrying and propagate the error to the caller.'],
          ]} />
          <p>{limit}</p>
        </div>
      </section>
    </>
  )
}

export default function FilmStudy({ project, lang, children }) {
  const props = { ko: lang === 'ko', summary: project.summary[lang], limit: project.limit[lang] }
  if (project.id === 'batmeori') return <FarmStudy {...props}>{children}</FarmStudy>
  if (project.id === 'airnote') return <StrokeStudy {...props} />
  return <InterviewStudy {...props} />
}
