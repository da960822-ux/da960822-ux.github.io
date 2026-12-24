import React from 'react'
import { PollingReplay, StrokeReplay, StrokeLimits, TargetRing } from './Replay.jsx'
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
        <figure className="field-slip instrument">
          <figcaption>{ko ? '합성 음성 시험에서 빠진 작업' : 'A missing step in the synthetic speech test'}</figcaption>
          <dl>
            <div>
              <dt>{ko ? '원음' : 'Spoken'}</dt>
              <dd><b lang="ko"><em>캐</em>서</b><span className="signal">{ko ? '수확' : 'Harvest'}</span></dd>
            </div>
            <div>
              <dt>{ko ? '오인식' : 'Misheard'}</dt>
              <dd><b lang="ko"><em>해</em>서</b><span className="signal" data-pass={false}>{ko ? '수확 누락' : 'Harvest omitted'}</span></dd>
            </div>
          </dl>
        </figure>
        <div>
          <h2>{ko ? '전달하기 전에 농장주가 확인하는 이유' : 'Why the farmer checks the instructions first'}</h2>
          <p>{summary}</p>
          <p>{ko
            ? '영상 16초에 농장주가 원음을 다시 듣고 AI가 정리한 작업 순서와 수량을 대조합니다. 이 확인 단계에서 음성 인식으로 빠진 작업이 번역·전달되기 전에 지시를 보완할 수 있습니다.'
            : 'At 0:16, the farmer can replay the recording and check the extracted steps and quantities. This review lets the farmer restore any steps the transcription missed before the instructions are translated and sent.'}</p>
          <DecisionRows rows={ko ? [
            ['지시가 빠졌거나 불명확함', '확인이 필요한 항목을 표시합니다. 농장주가 내용을 채우거나 현장에서 알려 주기로 정합니다.'],
            ['농장주가 내용을 확인함', '확인한 수량과 작업 순서를 베트남어·네팔어 작업 안내로 전달합니다.'],
            ['전달한 지시가 바뀜', '두 언어의 안내를 바꿉니다. 이전 확인은 당시 지시에 남기고, 새 지시를 다시 확인받습니다.'],
          ] : [
            ['Missing or unclear details', 'Flag the gap so the farmer can fill it in or explain it in the field.'],
            ['Farmer confirms the instruction', 'Deliver the checked quantities and sequence in Vietnamese and Nepali.'],
            ['A sent instruction changes', 'Update both translations. Keep the earlier acknowledgment on its revision and request a new one.'],
          ]} />
          <a className="ink-link" href="#farm-history">{ko ? '수량이 바뀐 예시 보기' : 'See a sample revision'} ↓</a>
        </div>
      </section>
      {children}
      <section className="folio-split outcome">
        <h2>{ko ? '제가 설계한 평가와 팀의 통합 시험' : 'My evaluation design and the team’s integration test'}</h2>
        <div>
          <p>{ko
            ? '저는 작업을 분류하고 STT, LLM 작업 구조화, 베트남어·네팔어 번역을 잇는 흐름의 E2E 평가 기준을 설계했습니다. 음성에서 작업을 정확히 읽었는지, 확인된 지시가 작업자에게 전달됐는지를 각각 점검했습니다.'
            : 'I defined the task categories and designed end-to-end evaluation for speech-to-text, LLM task structuring and translation into Vietnamese and Nepali. We checked both task recognition and delivery of the confirmed instructions.'}</p>
          <dl className="field-tests">
            <dt>{ko ? '9단계 통합 시험' : 'Nine-step integration test'}</dt>
            <dd>{ko
              ? '팀은 합성 음성과 실제 AI 서비스·데이터베이스를 연결해 통합 시험 9단계를 모두 통과했습니다. 변경 지시가 두 언어에 반영되고, 이전 확인 기록은 앞선 지시에 남는지 확인했습니다.'
              : 'The team passed nine workflow steps using synthetic speech, a live AI service and a database. The test checked that revisions reached both translations and acknowledgments stayed attached to the earlier instruction.'}</dd>
            <dt>{ko ? '사투리 음성 인식 시험 · 12/14' : 'Dialect recognition · 12/14'}</dt>
            <dd>{ko
              ? '평가에서 14회 중 12회가 통과했습니다. 나머지 두 번은 ‘캐서’를 ‘해서’로 인식해 수확 단계가 빠졌습니다. 번역 전 농장주가 원음과 작업 목록을 대조하는 단계가 필요한 이유를 확인했습니다.'
              : 'Twelve of 14 trials passed. In both failures, the system misheard “kaeseo” (캐서, “harvest”) as “haeseo” (해서, “do”), dropping the harvest step. This showed why the farmer needs to check the task list against the recording before translation.'}</dd>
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
        <figure className="stroke-proof instrument">
          <figcaption>{ko ? '판서 코드의 두 가지 시험 입력' : 'Two test cases for the pen tool'}</figcaption>
          {trace.map(({lastSeenAt, at, lost, elapsed, dist, action}) => {
            const near = action === 'bridge'
            return (
            <div key={at}>
              <p>
                <span>{lastSeenAt} → {at} ms · {elapsed} ms</span>
                <b>{near ? (ko ? '가까이 복귀 · 획 연결' : 'Near · continue') : (ko ? '멀리 복귀 · 새 획' : 'Far · restart')}</b>
              </p>
              <svg viewBox="0 0 440 116" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
                <TargetRing x={164} y={58} radius={50} />
                <path d="M7 62Q54 49 97 57T164 58" strokeWidth="5" />
                <circle className="stroke-point" cx="164" cy="58" r="4" fill="currentColor" />
                <g stroke="#ff985e">
                  {near ? (
                    <>
                      <path d="M164 58 L175 56Q233 49 297 55T429 54" strokeWidth="5" />
                      <circle className="stroke-point" cx="175" cy="56" r="4" strokeWidth="3" />
                    </>
                  ) : (
                    <>
                      <circle className="stroke-point" cx="396" cy="72" r="5" strokeWidth="3" />
                      <path d="M396 72Q417 68 429 70" strokeWidth="5" />
                    </>
                  )}
                </g>
              </svg>
              <StrokeLimits elapsed={elapsed} distance={dist} />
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
            ? 'PM으로서 발표 흐름과 시연 순서, 기능 통합 기준을 정했습니다. MediaPipe 기반 제스처 엔진(advancedGestureEngine.js)에서 손 보정, 포인터·펜·지우개 모드 전환, 슬라이드 이동을 구현하고, 손 추적이 끊겼을 때 판서 획을 복구하는 로직을 구현했습니다.'
            : 'As PM, I defined the presentation flow, demo sequence and integration criteria. In the MediaPipe-based gesture engine (advancedGestureEngine.js), I built hand calibration, pointer, pen and eraser mode switching, and slide navigation. I also implemented stroke recovery when tracking drops.'}</p>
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
        <figure className="interview-flow instrument">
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
        <h2>{ko ? '제가 맡은 녹화와 분석 결과 조회' : 'My work on recording and result polling'}</h2>
        <div>
          <p>{ko
            ? 'PL·프론트엔드로서 답변마다 녹화 세션을 분리해 늦게 도착한 이전 답변의 조각이 새 영상에 섞이는 것을 막았습니다. 팀의 분석 API를 연결해 화면에서 분석 대기, 완료, 조회 실패를 구분했습니다.'
            : 'As Tech Lead and frontend engineer, I isolated each answer’s recording session so late chunks from the previous answer couldn’t enter the new video. I integrated the team’s analysis API so the UI could distinguish pending analysis, a ready result and a failed status check.'}</p>
          <p className="film-limit">{limit}</p>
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
