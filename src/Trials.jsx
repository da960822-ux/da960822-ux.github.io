import React, { useEffect, useRef } from 'react'
import { External, projectMap } from './shared.jsx'
import AnswerReplay from './AnswerReplay.jsx'
import FarmVideo, { FarmVoice, steps, clipDuration } from './FarmVideo.jsx'
import { useTrialState } from './trial-state.js'
import { Presenter } from './FilmStudy.jsx'

export const farmTrial = {
  Demo: FarmVideo,
  title: ['농장주의 한마디가 네 편의 작업 영상으로.', 'One spoken instruction. Four how-to videos.'],
  rule: ['시연 음성을 들으면 수확부터 운반까지 말한 순서로 재생됩니다. “잎하고 뿌리 다듬고”를 누르면 손질하는 장면부터 볼 수 있습니다.', 'Play the recording to follow all four steps, or choose “Trim the leaves and roots” to see where to cut.'],
  proof: ['사투리에서 작업을 하나씩 구분해 미리 검수한 영상 8개 중 알맞은 장면을 연결했습니다. 별도 합성 음성 시험에서는 14회 중 2회 수확이 빠져 출시 기준에 미달했습니다.', 'I matched each task to one of eight videos our team had reviewed. In two of 14 synthetic speech tests, the system left out the harvest step. That fell short of our release criteria.'],
  link: ['작업별 매칭 기준 보기', 'Explore task matching'], anchor: 'task-video',
}

export const trials = [
  {
    id: 'review', target: 'trial-review', action: ['잘못된 인용 차단', 'Check the evidence'], name: ['업무 자동화', 'Automation'], Demo: Citation,
    title: ['AI가 확신해도, 근거가 다르면 멈춥니다.', 'Even a confident answer needs the right evidence.'],
    rule: ['후기 수가 빈 옵션 A에 AI가 24건을 제안했습니다. 인용한 문구가 어느 옵션에 있는지 바꿔 보세요.', 'The AI suggests a count of 24 for variant A. Change the source to see when the system accepts that count.'],
    proof: ['명확한 값은 규칙으로 처리하고, AI가 인용한 수치는 원문과 대조하도록 구현했습니다. 틀린 값을 쓰기 전에 멈추고 담당자에게 원문과 보류 이유를 함께 넘깁니다.', 'I wrote rules to check each AI suggestion against the product page. If the evidence conflicts, the system holds the update and sends the reviewer the source and the reason.'],
    link: ['인용 검증부터 기준 개선까지', 'From citation to rule changes'], anchor: 'trial-review',
    detail: ['같은 보류가 반복되면 검수 기준을 다시 살핍니다. 후기 위치가 바뀌었는지 확인하고, LangGraph가 제안한 기준을 이전 사례에 적용해 봅니다. 실제 적용은 담당자가 결정합니다.', 'When the same issue recurs, I check whether the page layout changed. I test the rule suggested by the LangGraph workflow against past cases. A reviewer decides whether to use it.'],
  },
  {
    id: 'batmeori', target: 'task-video', action: ['사투리로 작업 영상 보기', 'From speech to video'], name: ['밭머리', 'Batmeori'], Demo: MissingClip,
    title: ['‘캐서’를 ‘해서’로 들으면 수확 영상이 빠집니다.', 'One misheard syllable erased the first step.'],
    rule: ['양파 스무 망이라는 수량은 맞았습니다. 인식 오류를 바로잡고, 근로자에게 어떤 영상이 추가되는지 확인해 보세요.', 'The transcript got the quantity right but left out the harvest step. Correct the verb to bring back the first video.'],
    proof: ['저는 음성에서 작업을 나누고 각 동작을 검수된 영상과 연결했습니다. 합성 사투리 시험 14회 중 실패한 2회 모두 수확이 빠졌습니다. 농장주가 전달 전에 원음과 작업 순서를 대조해 보완할 수 있습니다.', 'I matched each task to a video. In two of 14 synthetic speech tests, the system omitted the harvest step. Farmers can replay the recording and correct the steps before sharing them.'],
    link: ['근로자 화면에서 영상 4편 보기', 'Watch the four task clips'], anchor: 'task-video',
    detail: ['합성 사투리 시험은 14회 중 12회 통과해 당시 음성 인식 출시 기준에 미달했습니다. 실패한 두 번 모두 수량은 맞았지만 수확이 빠졌습니다. 그래서 농장주가 원음과 작업 목록을 대조하고 전달 전에 순서를 바로잡을 수 있게 했습니다.', 'The system passed 12 of 14 synthetic speech tests and fell short of our release criteria. Both errors left out the harvest step. Farmers can replay the audio and fix the list before sending it.'],
  },
  {
    id: 'airnote', target: 'airnote-gesture-demo', action: ['손짓으로 장 넘기기', 'Try a gesture'], name: ['AirNote', 'AirNote'], Demo: ({ lang, ready }) => <Presenter ko={lang === 'ko'} ready={ready} home />,
    title: ['청중에게 건넨 손짓에 슬라이드가 넘어가면 안 되니까.', 'A gesture to the audience shouldn’t skip a slide.'],
    rule: ['짧은 손짓과 오른쪽으로 쓸기를 비교해 보세요. 장이 넘어간 직후 다시 쓸면 어떻게 될까요?', 'Compare a brief gesture with a right swipe. Swipe again just after the slide changes.'],
    proof: ['손 모양과 이동 방향, 속도를 함께 판별했습니다. 공개 코드에 모의 입력을 넣어 보니 다음 장은 1초 안에 다시 넘어가지 않았고, 이전 장은 엄지를 520ms 들었을 때 열렸습니다.', 'I combined hand shape, direction and speed to detect swipes. In tests, the code ignored repeat swipes for one second. A thumbs-up held for 520 ms moved the presentation back one slide.'],
    link: ['손짓을 구별하는 기준', 'Explore gesture rules'], anchor: 'airnote-gesture',
  },
  {
    id: 'facefit', target: 'answer-review', action: ['답변 장면 복기', 'Review an answer'], name: ['FaceFit', 'FaceFit'], Demo: Outbox,
    title: ['연결이 끊겨도 방금 한 답변을 다시 말할 필요가 없도록.', 'Keep your recording even if the upload fails.'],
    rule: ['두 번째 답변을 전송하다 연결이 끊겼습니다. 오프라인에서 다시 보내고, 연결을 복구한 뒤 한 번 더 보내 보세요.', 'The connection dropped while your second answer was uploading. Try resending it offline. Then reconnect and try again.'],
    proof: ['PL로 녹화와 전송 복구를 구현했습니다. 질문과 면접 회차별로 영상과 최초 요청 키를 IndexedDB에 보관합니다. 같은 키로 재전송하고 성공을 확인한 뒤 해당 영상만 지웁니다.', 'As project lead, I built the recording and recovery flow. I stored each clip and its request key in IndexedDB by interview and question. Retries use the same key. The browser deletes the clip only after confirmation.'],
    link: ['답변 보관과 복구 설계', 'See the recovery design'], anchor: 'facefit-recovery',
    detail: ['답변마다 면접 회차와 질문 번호를 붙여 영상과 최초 요청 키를 IndexedDB에 보관합니다. 같은 키로 다시 보내고, 전송 성공을 확인한 답변만 보관함에서 지웁니다.', 'I stored the clip and original request key in IndexedDB by interview and question. Retries reuse that key, and confirmation clears the matching entry.'],
  },
]

export function ProjectTrial({ id, lang, href, ready }) {
  const t = (ko, en) => lang === 'ko' ? ko : en
  const { Demo, title, action, rule, detail } = trials.find(trial => trial.id === id)
  const review = id === 'review'
  const farm = id === 'batmeori'
  const evidence = projectMap[id].evidenceLinks
  return <section className="engineering project-trial" id={'trial-' + id} tabIndex={-1} aria-labelledby={'challenge-' + id}>
    <div className="engineering-case trial">
      <Demo {...{ lang, t, href, ready }} />
      <div className="engineering-proof">
        <span className="trial-kicker">{t('기술 체험', 'Try it')}　/　{review ? t(...action) : farm ? t('빠진 작업 복원', 'Restore a task') : t('답변 전송 복구', 'Upload recovery')}</span>
        <h3 id={'challenge-' + id}>{t(...title)}</h3>
        <p>{t(...rule)}</p>
        <p className="engineering-scope">{t(...detail)}</p>
        <div className="engineering-links">
          {review ? <>
            <a className="ink-link engineering-detail" href="#review-console">{t('다섯 단계 따라가기', 'Follow the five steps')} ↓</a>
            <a className="ink-link" href="#review-records">{t('인계 기록 확인', 'Inspect the handoff')} ↓</a>
            <a className="ink-link" href="#lab">{t('저장 결과 검증', 'Verify a write')} ↓</a>
          </> : <>
            <a className="ink-link engineering-detail" href={farm ? '#task-video' : '#facefit-recovery'}>
              {farm ? t('작업 영상 전체 보기', 'Watch all four clips') : t('실패 유형별 복구 기준', 'Recovery rules')} {farm ? '↑' : '↓'}
            </a>
            <External lang={lang} url={evidence[farm ? 0 : 4]}>{t('구현 코드', 'Source code')}</External>
            {farm ? <External lang={lang} url={evidence[5]}>{t('합성 음성 시험 기록', 'Speech trials')}</External>
              : <a className="ink-link" href="#replay">{t('분석 재시도 실험', 'Retry experiment')} ↓</a>}
          </>}
        </div>
      </div>
    </div>
  </section>
}

function Citation({ t, ready }) {
  const [selection, choose] = useTrialState('review', 'B', ['A', 'B', 'none', 'B-note', 'none-note'])
  const [source, opened] = selection.split('-')
  const match = source === 'A'
  const missing = source === 'none'
  const quote = missing ? t('후기 문구 없음', 'No review text') : t('구매 후기 24건', '24 reviews')
  const reason = missing ? t('원문이 비어 있어 0건으로 볼 수 없습니다.', 'A missing count doesn’t mean zero reviews. Leave the field blank.')
    : t('24건은 옵션 B의 후기입니다. 옵션 A의 값은 비워 둡니다.', 'All 24 reviews belong to variant B. Leave the count for A blank.')
  return <figure className="trial-bench" data-source={source} data-pass={match}>
    <figcaption>{t('후기 수 검수', 'Review count')}<small>{t('가상 사례', 'Simulation')}</small></figcaption>
    <div className="trial-pair">
      <div>{t('검수 대상', 'Target')}<strong>{t('옵션 A', 'Variant A')}</strong>{t('AI 제안 24건', 'AI suggests 24')}</div>
      <span key={source} aria-hidden="true">{match ? '=' : missing ? '?' : '≠'}</span>
      <div>{t('인용 원문', 'Source')}<strong>{missing ? '—' : t('옵션 ', 'Variant ') + source}</strong>{quote}</div>
    </div>
    <div className="trial-controls">
      {['A', 'B', 'none'].map(value => <button key={value} disabled={!ready} aria-pressed={source === value}
        onClick={() => choose(value)}>
        {value === 'none' ? t('근거 없음', 'No evidence') : t('옵션 ', 'Variant ') + value}
      </button>)}
    </div>
    <output aria-atomic="true" className={opened ? 'trial-slip' : undefined}>
      {opened ? <>
        {t('원문', 'Source')}　{missing ? quote : 'B · “' + quote + '”'}<br/>
        {t('보류 이유', 'Reason')}　{missing ? t('후기 수 미표시', 'Count missing') : t('검수 대상과 인용 옵션 불일치', 'Variant mismatch')}<br/>
        {t('확인 요청　옵션 A의 후기 수를 확인해 주세요.', 'Next　Check the count on variant A.')}
      </> : <>
        <b>{match ? t('근거 일치 · 정정 검증으로', 'Match · verify the correction') : t('정정 보류 · 담당자 인계', 'Hold · human review')}</b>
        {match ? t('옵션과 수치가 일치합니다. 저장 직전에 원래 값이 바뀌지 않았는지 확인합니다.', 'Variant and count match. Recheck the original value before writing.') : reason}
      </>}
    </output>
    {!match && <button className="trial-note" disabled={!ready} aria-pressed={Boolean(opened)} onClick={() => choose(opened ? source : source + '-note')}>
      {opened ? t('← 판정 결과로', '← Back to decision') : t('담당자가 받는 기록 보기 →', 'See the handoff →')}
    </button>}
  </figure>
}

function MissingClip({ lang, t, ready, href }) {
  const [phase, set] = useTrialState('farm', 'missed', ['missed', 'compared', 'fixed'])
  const fixed = phase === 'fixed'
  const read = phase === 'compared'
  const playing = useRef(null)
  const audio = useRef(null)
  const [clipIndex, selectClip] = useTrialState('clip', -1, [-1, 0, 1, 2, 3])
  function changePhase(next) {
    audio.current.pause()
    playing.current?.pause()
    selectClip(-1)
    set(next)
  }
  function preview(event, i) {
    audio.current.pause()
    const video = event.currentTarget.querySelector('video')
    playing.current?.pause()
    playing.current = video
    selectClip(i)
    video.currentTime = i * clipDuration
    video.play().catch(() => { /* Full player is linked alongside this preview. */ })
  }
  return <figure className="trial-bench" data-phase={phase} data-pass={fixed}>
    <figcaption>{t('농장주의 작업 지시', 'Farm instructions')}<small>{t('시연 영상 발췌 · 5초', 'Demo excerpt · 5s')}</small></figcaption>
    <FarmVoice {...{ lang, href, audio }} onStart={() => playing.current?.pause()} />
    <small className="trial-source-label">{t('별도 합성 음성 시험 · 인식 결과 재현', 'Separate test with synthetic speech')}</small>
    <p className="trial-quote" lang="ko">“양파 스무 망 <em>{fixed ? '캐서' : '해서'}</em> 다듬고, 크기별로 골라 창고로 옮겨.”</p>
    {lang === 'en' && <p className="trial-translation">
      {fixed ? <>The corrected verb <span lang="ko">캐서</span> means “dig up.” The harvest video comes first.</>
        : <>The system heard <span lang="ko">해서</span> (“do”) instead of <span lang="ko">캐서</span> (“dig up”) and skipped the harvest step.</>}
    </p>}
    {read && <p className="original-line">{t('시험 원문', 'Test script')}　<span lang="ko">양파 스무 망 <b>캐서</b> 다듬고…</span></p>}
    <ol className="trial-clips">
      {steps.map((row, i) => {
        const name = row[lang === 'ko' ? 1 : 3]
        const gap = !fixed && !i
        return <li key={name} data-gap={gap}>
          <button disabled={!ready || gap} aria-pressed={!gap && clipIndex === i} onClick={event => preview(event, i)}
            aria-label={name + (gap ? t(' 누락', ' missing') : t(' 영상 재생', ' clip'))}>
            <span aria-hidden="true">
              {gap ? '−' : ready && <video muted playsInline preload="metadata"
                src={href('art/media/batmeori/tasks.mp4') + '#t=' + i * clipDuration + ',' + (i + 1) * clipDuration}
                onTimeUpdate={({ currentTarget: clip }) => {
                  // A timeupdate can land on the first frame of the following task.
                  const end = (i + 1) * clipDuration
                  if (clip.currentTime >= end) {
                    clip.pause()
                    clip.currentTime = end - .15
                  }
                }} />}
            </span>{!gap && '▶ '}{name}
          </button>
        </li>
      })}
    </ol>
    <div className="trial-controls">
      <button disabled={!ready} aria-pressed={read} onClick={() => changePhase('compared')}>{t('원문 대조', 'Compare text')}</button>
      <button disabled={!ready} aria-pressed={fixed} onClick={() => changePhase('fixed')}>{t('‘캐서’로 수정', 'Restore “dig up”')}</button>
      <button disabled={!ready} onClick={() => changePhase('missed')}>{t('처음부터', 'Reset')}</button>
    </div>
    <output aria-atomic="true"><b>{t('양파 20망 · 영상 ', '20 bags · ')}{fixed ? '4 / 4' : '3 / 4'}</b>
      {fixed ? t('수확 영상이 첫 순서로 돌아왔습니다. 이제 농장주가 순서를 확인하고 전달할 수 있습니다.', 'All four steps are back in order. The farmer can check the list and send it.')
        : read ? t('시험 문장의 “캐서”가 “해서”로 바뀌었습니다. 빠진 수확 동작을 복원해 보세요.', 'The transcript kept “20 bags” but lost the instruction to dig up the onions. Restore it to see all four steps.')
        : t('수확이 빠져 손질부터 시작합니다. 작업 이름을 눌러 영상을 확인해 보세요.', 'The first video shows trimming. Compare the transcript with the script.')}
    </output>
  </figure>
}

// This simulates delivery without recording, uploading or saving a video.
function Outbox({ t, ready }) {
  const [phase, set] = useTrialState('outbox', 'offline', ['offline', 'held', 'online', 'sent'],
    value => value === 'sending' ? 'online' : value)
  const failed = phase === 'offline' || phase === 'held'
  const sending = phase === 'sending'
  const sent = phase === 'sent'
  useEffect(() => {
    if (!sending) return
    const timer = setTimeout(() => set(current => current === 'sending' ? 'sent' : current), 850)
    return () => clearTimeout(timer)
  }, [sending])
  const messages = {
    offline: t('전송 중단. 질문 2의 영상과 요청 키를 브라우저에 보관했습니다.', 'Upload interrupted. The clip and key for Q2 are kept in the browser.'),
    held: t('아직 오프라인입니다. 영상은 그대로 두고 연결을 기다립니다.', 'Still offline. The clip stays in the outbox until the connection returns.'),
    online: t('연결이 돌아왔습니다. 기존 답변을 그대로 다시 보낼 수 있습니다.', 'Back online. The original recording is ready to resend.'),
    sending: t('최초 요청 키 R02로 보내는 중입니다. 중복 클릭은 무시합니다.', 'Sending with the original key R02. Extra clicks are ignored.'),
    sent: t('전송 성공을 확인해 질문 2의 보관본을 지웠습니다. 재녹화는 0회입니다.', 'Upload confirmed. The local copy for Q2 is cleared. No retake needed.'),
  }
  return <figure className="trial-bench" data-phase={phase} data-pass={!failed}>
    <figcaption>{t('두 번째 답변', 'Answer 02')}<small>{t('모의 전송', 'Simulated upload')}</small></figcaption>
    <div className="trial-tape">
      <span>Q02　/　R02</span>
      <svg viewBox="0 0 320 48" aria-hidden="true">{wave.map((h, i) => <path key={i} d={'M' + (3 + 5*i) + ' ' + (24-h) + 'v' + (2*h)} />)}</svg>
      <div>{t('보관함 ', 'Outbox ')}{sent ? 0 : 1}<i aria-hidden="true"/>{t('전송 확인 ', 'Confirmed ')}{sent ? 1 : 0}</div>
    </div>
    <div className="trial-controls">
      <button disabled={!ready} aria-pressed={!failed} aria-disabled={sent}
        onClick={() => !sent && set(failed ? 'online' : 'offline')}>{failed ? t('연결 복구', 'Reconnect') : t('연결 끊기', 'Disconnect')}</button>
      <button disabled={!ready} aria-disabled={sent || sending} onClick={() => !sent && !sending && set(failed ? 'held' : 'sending')}>{t('다시 보내기', 'Resend')}</button>
      <button disabled={!ready} onClick={() => set('offline')}>{t('처음부터', 'Reset')}</button>
    </div>
    <output aria-atomic="true"><b>{failed ? t('오프라인', 'Offline') : sent ? t('전송 완료', 'Sent') : sending ? t('전송 중', 'Sending') : t('온라인', 'Online')}</b>{messages[phase]}</output>
  </figure>
}

const wave = Array.from({ length: 64 }, (_, i) => 2 + Math.round(19 * Math.abs(Math.cos(i * .18) * Math.sin(i * 1.65))))

export const answerTrial = {
  title: ['어떤 말을 할 때 몸이 흔들렸을까요?', 'When did your posture change?'],
  rule: ['재생 막대를 움직여 보세요. 어떤 말을 할 때 시선이 벗어나고 자세가 바뀌었는지, 다음에는 어떻게 말하면 좋을지 함께 볼 수 있습니다.', 'Drag the slider to see what you said, how your gaze, posture or pace changed, and what to practice next.'],
  proof: ['저는 질문별 녹화 영상과 팀의 분석 결과를 연결했습니다. 답변을 전송하다 연결이 끊겨도 다시 녹화하지 않도록 복구 과정까지 구현했습니다.', 'I linked each recorded answer to the team’s feedback. I also made it possible to retry a failed upload without recording the answer again.'],
  link: ['발언과 피드백 함께 보기', 'Explore the interview report'], anchor: 'answer-review',
  Demo: AnswerReplay,
}
