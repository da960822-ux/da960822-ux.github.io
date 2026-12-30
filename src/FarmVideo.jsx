import React, { useRef, useState } from 'react'
import { number } from './shared.jsx'
import './farm-video.css'

// Four two-second excerpts from the worker's screen, in the order spoken.
const steps = [
  ['양파 스무 망 캐갖고', '수확', 'Dig up twenty bags of onions', 'Harvest', 'ONION_HARVEST'],
  ['잎하고 뿌리 다듬고', '손질', 'Trim the leaves and roots', 'Trim', 'ONION_TRIMMING'],
  ['크기별로 골라서', '선별', 'Group them by size', 'Sort', 'ONION_SORTING'],
  ['창고로 날러 불어', '운반', 'Take them to storage', 'Move', 'ONION_TRANSPORT'],
]

export default function FarmVideo({ lang, href, showMatch }) {
  const ko = lang === 'ko'
  const player = useRef(null)
  const [step, setStep] = useState(0)
  const [failed, fail] = useState(false)
  const src = href('art/media/batmeori/tasks.mp4')
  function jump(event, index) {
    if (event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    const clip = player.current
    setStep(index)
    if (clip.error) clip.load()
    clip.currentTime = index * 2
    const frame = clip.getBoundingClientRect()
    if (frame.bottom > window.innerHeight || frame.top < 0) {
      clip.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
    clip.play().catch(error => {
      if (error.name === 'NotSupportedError') fail(true)
    })
  }
  return <figure className="farm-video" id="task-video" tabIndex={-1}>
    <div>
      <h3>{ko ? '농장주의 한마디' : 'One spoken instruction'}</h3>
      <p>{ko ? '구절을 누르면 해당 작업부터 재생됩니다.' : 'Select a phrase to play from that step.'}</p>
      {steps.map((row, i) =>
        <a key={i} href={src + '#t=' + i * 2} aria-current={step === i ? 'step' : undefined}
          onClick={event => jump(event, i)}>
          <small>{number(i + 1)}</small><span>{row[ko ? 0 : 2]}</span><b>{row[ko ? 1 : 3]}</b>
        </a>)}
      {showMatch && <div className="farm-match" role="status" aria-atomic="true">
        <code>{steps[step][4]}</code>
        <span key={step}>→ {ko ? steps[step][1] + ' 영상' : steps[step][3] + ' video'}</span>
      </div>}
    </div>
    <video controls muted playsInline preload="none" src={src} ref={player}
      poster={href('art/media/batmeori/tasks.webp')}
      aria-label={ko ? '근로자 화면에서 재생되는 양파 작업 영상 네 편의 발췌본' : 'Clips from four onion task videos on the worker screen'}
      onTimeUpdate={({ currentTarget: clip }) => {
        if (!clip.seeking && clip.readyState >= 2) setStep(Math.min(3, Math.floor(clip.currentTime / 2)))
      }}
      onError={() => fail(true)} onPlaying={() => fail(false)} />
    <figcaption>{failed
      ? <a href={href('art/media/batmeori/demo.mp4') + '#t=24'}>{ko ? '재생할 수 없습니다. 원본 시연 24초부터 보기' : 'Playback unavailable. Open the full demo at 0:24'}</a>
      : ko ? '근로자 화면에서 발췌해 느리게 재생합니다. 작업 영상은 AI로 미리 만들고 사람이 검수했습니다.'
        : 'Slowed excerpts from the worker screen. The team generated these clips with AI in advance and reviewed each one.'}
    </figcaption>
  </figure>
}
