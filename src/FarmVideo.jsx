import React, { useRef, useState } from 'react'
import { number } from './shared.jsx'
import './farm-video.css'

// Four two-second excerpts from the worker's screen, in the order spoken.
export const steps = [
  ['양파 스무 망 캐갖고', '수확', 'Dig up twenty bags of onions', 'Harvest', 'ONION_HARVEST'],
  ['잎하고 뿌리 다듬고', '손질', 'Trim the leaves and roots', 'Trim', 'ONION_TRIMMING'],
  ['크기별로 골라서', '선별', 'Group them by size', 'Sort', 'ONION_SORTING'],
  ['창고로 날래부러', '운반', 'Take them to storage', 'Move', 'ONION_TRANSPORT'],
]
export const clipDuration = 2

// The demo uses “캐갖고”. The separate synthetic recognition test uses “캐서”.
export function FarmVoice({ lang, href, audio, onStart, onPart, onStop }) {
  const ko = lang === 'ko'
  const [part, setPart] = useState(-1)
  const [failed, setFailed] = useState(false)
  const playing = part >= 0
  React.useEffect(() => {
    if (playing) onPart?.(part)
  }, [part, onPart, playing])
  React.useEffect(() => {
    const clip = audio.current
    return () => clip.pause()
  }, [audio])
  function toggle() {
    const clip = audio.current
    if (!clip.paused) {
      clip.pause()
      onStop?.()
      return
    }
    onStart()
    clip.currentTime = 0
    clip.play().catch(error => {
      if (error.name !== 'AbortError') {
        setFailed(true)
        onStop?.()
      }
    })
  }
  return <div className="farm-voice">
    <audio ref={audio} preload="none" src={href('art/media/batmeori/instruction.m4a')}
      onPlaying={() => setPart(0)} onPause={() => setPart(-1)}
      onTimeUpdate={({ currentTarget: clip }) => {
        if (!clip.paused) setPart(clip.currentTime < 1.82 ? 0 : clip.currentTime < 3.04 ? 1 : clip.currentTime < 3.97 ? 2 : 3)
      }} />
    {failed ? <a href={href('art/media/batmeori/demo.mp4') + '#t=8.04,13.08'}>
      {ko ? '시연 영상에서 듣기 ↗' : 'Listen in the video ↗'}
    </a> : <button type="button" onClick={toggle} aria-pressed={playing}>
      {playing ? (ko ? '■ 중지' : '■ Stop') : (ko ? '▶ 시연 음성 듣기' : '▶ Play demo audio')}
    </button>}
    <span lang="ko">{steps.map(([phrase], i) => <span key={phrase} data-spoken={part === i || undefined}>
      {i === 0 && '저짝 '}{phrase}{i < 3 && ' '}
    </span>)}</span>
  </div>
}

export default function FarmVideo({ lang, href, showMatch, id = 'task-video' }) {
  const ko = lang === 'ko'
  const player = useRef(null)
  const audio = useRef(null)
  const [time, setTime] = useState(0)
  const [failed, setFailed] = useState(false)
  const src = href('art/media/batmeori/tasks.mp4')
  const step = Math.min(steps.length - 1, Math.floor(time / clipDuration))
  const currentTask = steps[step][ko ? 1 : 3]

  React.useEffect(() => {
    const clip = player.current
    return () => clip.pause()
  }, [])

  const showStep = React.useCallback(index => {
    const clip = player.current
    clip.currentTime = index * clipDuration
    setTime(clip.currentTime)
  }, [])

  function syncTime({ currentTarget }) {
    setTime(currentTarget.currentTime)
  }

  function playTask(index) {
    const clip = player.current
    if (clip.error) clip.load()
    showStep(index)
    clip.play().catch(error => {
      if (error.name === 'NotSupportedError') setFailed(true)
    })
    const playerBox = clip.closest('.farm-player')
    const frame = playerBox.getBoundingClientRect()
    if (frame.bottom > window.innerHeight || frame.top < document.querySelector('.mast').offsetHeight) {
      playerBox.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  }

  function jump(event, index) {
    if (event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
    const clip = player.current
    if (!clip) return
    event.preventDefault()
    audio.current.pause()
    playTask(index)
  }

  return <figure className="farm-video" id={id} tabIndex={-1}>
    <div className="farm-layout">
      <div className="farm-instruction">
        <h3>{ko ? '농장주의 한마디' : 'One spoken instruction'}</h3>
        <FarmVoice {...{ lang, href, audio }} onStart={() => playTask(0)} onPart={showStep} onStop={() => player.current.pause()} />
        <p>{ko ? '구절을 선택하면 그 작업부터 재생됩니다.' : 'Select a phrase to play from that step.'}</p>
        <ol className="farm-steps">
          {steps.map((row, i) => (
            <li key={row[4]}>
              <a href={src + '#t=' + i * clipDuration} aria-current={step === i ? 'step' : undefined}
                onClick={event => jump(event, i)}>
                <small className="farm-step-number" aria-hidden="true">{number(i + 1)}</small>
                <span>{row[ko ? 0 : 2]}{!ko && <small className="farm-original" lang="ko">{row[0]}</small>}</span>
                <b>{row[ko ? 1 : 3]}</b>
              </a>
            </li>
          ))}
        </ol>
        {showMatch && <div className="farm-match" role="status" aria-atomic="true">
          <code>{steps[step][4]}</code>
          <span key={step}>→ {ko ? currentTask + ' 영상' : currentTask + ' video'}</span>
        </div>}
      </div>
      <div className="farm-player">
        <div className="farm-player-label">
          <span>{ko ? '근로자 화면' : 'Worker’s screen'}</span>
          <b key={step}><small>{number(step + 1)} / {number(steps.length)}</small> {currentTask}</b>
        </div>
        <video controls muted playsInline preload="metadata" src={src} ref={player}
          poster={href('art/media/batmeori/tasks.webp')}
          aria-label={ko ? '근로자 화면에서 재생되는 양파 작업 영상 네 편의 발췌본' : 'Clips from four onion task videos on the worker screen'}
          onTimeUpdate={syncTime} onSeeking={syncTime} onSeeked={syncTime}
          onError={() => setFailed(true)} onPlaying={() => setFailed(false)}
          onPointerDown={() => audio.current.pause()} onKeyDown={() => audio.current.pause()} />
        <div className="farm-timeline" aria-hidden="true">
          {steps.map((row, i) => (
            <span key={row[4]} data-current={i === step}
              style={{ '--segment-progress': Math.min(1, Math.max(0, time / clipDuration - i)) }} />
          ))}
        </div>
      </div>
    </div>
    <figcaption>{failed
      ? <a href={href('art/media/batmeori/demo.mp4') + '#t=24'}>{ko ? '재생할 수 없습니다. 원본 시연 24초부터 보기' : 'Playback unavailable. Open the full demo at 0:24'}</a>
      : ko ? '근로자 화면에서 발췌해 느리게 재생합니다. 작업 영상은 AI로 미리 만들고 사람이 검수했습니다.'
        : 'Slowed excerpts from the worker screen. The team generated these clips with AI in advance and reviewed each one.'}
      {showMatch && <a className="farm-restore" href="#trial-batmeori">
        {ko ? '수확이 빠지면 어떻게 복원할까요?' : 'What if the harvest step is missing?'} ↓
      </a>}
    </figcaption>
  </figure>
}
