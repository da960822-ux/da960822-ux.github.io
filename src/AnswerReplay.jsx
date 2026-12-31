import React, { useEffect, useState } from 'react'
import { useTrialState } from './trial-state.js'
import { number } from './shared.jsx'
import films from './data/films.json'

// FaceFit Scene06EvidenceScrub uses three annotated ranges of ten frames.
// These positions belong to the landing demo, not the 93-second screen recording.
const posture = films.facefit.chapters.find(scene => scene.at === films.facefit.focusAt)
const moments = [
  {
    label: ['시선', 'Gaze'],
    quote: ['네, 그 과정에서 제가 팀을 설득해야 했습니다.', 'Yes, I had to persuade my team along the way.'],
    mark: ['그 과정에서 제가', 'persuade my team'],
    habit: ['시선이 왼쪽으로 벗어났습니다.', 'Your gaze shifted to the left.'],
    practice: ['카메라 한 곳을 바라보며 같은 문장을 다시 말해 보세요.', 'Try saying that sentence again while looking at the camera lens.'],
  },
  {
    label: ['자세', 'Posture'],
    quote: [posture.quote.ko, posture.quote.en],
    mark: ['다시 자료를 준비하면서', 'prepared the materials again'],
    habit: [posture.habit.ko, posture.habit.en],
    practice: [posture.practice.ko, posture.practice.en],
  },
  {
    label: ['말하기 속도', 'Pace'],
    quote: ['음... 그러니까 결론적으로는 이렇게 정리됩니다.', 'Um… so, in conclusion, here’s how it all fits together.'],
    mark: ['음... 그러니까 결론적으로는', 'Um… so, in conclusion'],
    habit: ['결론을 꺼내기 전에 “음…” 하며 머뭇거렸습니다.', 'You hesitated before stating your conclusion.'],
    practice: ['결론의 핵심 단어부터 말해 보세요.', 'Start with the key word in your conclusion.'],
  },
]

export default function AnswerReplay({ lang, href, ready }) {
  const ko = lang === 'ko'
  const i = ko ? 0 : 1
  const [frame, setFrame] = useTrialState('answer-frame', 10, n => Number.isInteger(n) && n >= 0 && n < 30)
  const [startFrame, playFrom] = useState(null)
  const playing = startFrame !== null
  const [failed, fail] = useState(false)
  const [paused, pause] = useState(false)
  const moment = Math.floor(frame / 10)
  const item = moments[moment]
  const [before, after] = item.quote[i].split(item.mark[i])
  function select(n) {
    playFrom(null)
    pause(false)
    setFrame(n)
  }
  useEffect(() => {
    if (startFrame === null) return
    const start = performance.now()
    const timer = setInterval(() => {
      const next = Math.min(29, startFrame + Math.floor((performance.now() - start) / 130))
      setFrame(next)
      if (next === 29) playFrom(null)
    }, 65)
    return () => clearInterval(timer)
  }, [startFrame, setFrame])

  return <section className="answer-demo" aria-label={ko ? '면접 리포트 탐색' : 'Explore the interview report'}>
    <header>
      <b>{ko ? '면접 리포트' : 'Interview report'}</b>
      <small>{ko ? 'FaceFit 시연 예시' : 'FaceFit demo data'} · {number(frame + 1)} / 30</small>
    </header>
    <div className="answer-content">
      <div className="answer-film">
        <img src={href('art/media/facefit/' + (failed ? 'scene.webp' : 'locked-' + number(frame) + '.webp'))}
          onError={() => fail(true)} width="480" height="480" alt={ko ? '시연용 면접 답변' : 'Sample interview answer'} />
        <button type="button" disabled={!ready} onClick={() => {
          const start = paused ? frame : 0
          if (!playing) setFrame(start)
          playFrom(playing ? null : start)
          pause(playing)
        }}>{playing ? (ko ? 'Ⅱ 일시정지' : 'Ⅱ Pause')
          : paused ? (ko ? '▶ 이어 보기' : '▶ Resume') : (ko ? '▶ 전체 동작 보기' : '▶ Replay sequence')}</button>
      </div>
      <output aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        <span key={moment}>
          <small>{ko ? '답변 발췌' : 'Translated excerpt'}</small>
          <strong>“{before}<mark>{item.mark[i]}</mark>{after}”</strong>
          {item.habit[i]}
          <small>{ko ? '다음 연습' : 'What to practice'}</small>
          {item.practice[i]}
        </span>
      </output>
    </div>
    <input type="range" min="0" max="29" value={frame} disabled={!ready}
      aria-label={ko ? '답변 프레임 탐색' : 'Scrub answer frames'}
      aria-valuetext={item.label[i] + ' · ' + (frame + 1) + ' / 30'}
      onChange={event => select(event.target.valueAsNumber)} />
    <div className="answer-choices">
      {moments.map(({ label }, index) => <button key={index} type="button"
        disabled={!ready} aria-pressed={moment === index} onClick={() => select(index * 10)}>
        {label[i]}
      </button>)}
    </div>
    {failed && <small>{ko ? '프레임을 열 수 없어 시연 표지를 표시합니다.' : 'Frames unavailable. Showing the demo cover.'}</small>}
  </section>
}
