import React, { useEffect, useRef, useState } from 'react'
import { number } from './shared.jsx'
import screens from './data/screens.json'
import films from './data/films.json'
import Captions from './Captions.jsx'
import { Presenter } from './FilmStudy.jsx'
import AnswerReplay from './AnswerReplay.jsx'
import './media.css'

const airScenes = films.airnote.chapters.flatMap((scene) => scene.at === 43 ? [
  { ...scene, ko: '손끝으로 가리키기', en: 'Point with a fingertip',
    note: { ko: '검지를 들면 발표 자료 위에서 포인터가 손끝을 따라 움직입니다.', en: 'Raise an index finger and the pointer follows it across the slide.' } },
  { at: 49, ko: '밑줄 긋기', en: 'Underline a phrase',
    note: { ko: '슬라이드의 문구에 밑줄을 긋고 형광펜으로 강조합니다.', en: 'The presenter underlines text and adds a highlight on the slide.' } },
] : scene)

const goatSteps = [
  { ko: '‘바다 카페거리’ 사진을 고릅니다.', en: 'Choose the photo of a seaside café street.' },
  { ko: '추천 세 곳 중 안목해변 카페거리가 사진과 닮은 점을 확인합니다.', en: 'Compare three matches and see why Anmok Beach Café Street fits.' },
  { ko: '여행 순서를 보고 안목해변 카페거리를 카카오맵에서 엽니다.', en: 'Check the itinerary and open the café street in KakaoMap.' },
  { ko: '로그인 없이 기기에 저장한 안목해변 카페거리를 확인한 시험 화면입니다.', en: 'The test screen shows the same place saved locally while signed out.' },
]

function time(seconds) {
  return Math.floor(seconds / 60) + ':' + number(Math.floor(seconds % 60))
}

const posture = films.facefit.chapters.find(scene => scene.at === films.facefit.focusAt)
// The edited film cuts away from the report. Its last chapter must not run to the credits.
export function faceScene(at) {
  const { chapters, reportEnd } = films.facefit
  if (at >= reportEnd) return reportEnd
  return chapters.findLast(scene => scene.at <= at)?.at
}

export function PostureFeedback({ lang, chapter, theatre = false }) {
  const ko = lang === 'ko'
  if (chapter !== posture.at) {
    if (!theatre) return null
    const scene = films.facefit.chapters.find(item => item.at === chapter)
    const outro = chapter === films.facefit.reportEnd
    return <aside className="posture-feedback film-context">
      <header><b>{scene?.[lang] ?? (outro ? (ko ? '면접 이후' : 'After the interview') : (ko ? 'FaceFit 소개' : 'Introducing FaceFit'))}</b>
        <small>{time(chapter ?? 0)}</small></header>
      <p>{scene?.note[lang] ?? (outro
        ? (ko ? '발언과 자세가 함께 표시되는 장면은 1분 15초에서 다시 볼 수 있습니다.' : 'Jump to 1:15 to review the answer and posture together.')
        : (ko ? '면접을 준비하고 답변을 녹화한 뒤, 어떤 말을 할 때 자세가 달라졌는지 살펴보세요.' : 'Follow the interview from setup to recording, then see what you said as your posture changed.'))}</p>
    </aside>
  }
  const labels = ko ? ['답변 발췌', '자세 변화', '다음 연습'] : ['Translated excerpt', 'Posture', 'What to practice']
  const lines = ['“' + posture.quote[lang] + '”', posture.habit[lang], posture.practice[lang]]
  return <section className="posture-feedback">
    <header><b>{ko ? '시연 리포트 · 자세' : 'Sample report · posture'}</b><small>01:15</small></header>
    <ol>{lines.map((line, index) => <li key={index}>
      <strong>{labels[index]}</strong>
      {index === 0 ? <blockquote>{line}</blockquote> : <span>{line}</span>}
    </li>)}</ol>
  </section>
}

function intercept(event) {
  if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return false
  event.preventDefault()
  return true
}

function Viewer({ images, index, lang, src, select, close }) {
  const ko = lang === 'ko'
  const dialog = useRef(null)
  const scroller = useRef(null)
  const [zoom, setZoom] = useState(false)
  const image = images[index]
  const zoomLabel = zoom ? (ko ? '화면 맞춤' : 'Fit') : ko ? '확대' : 'Zoom in'
  useEffect(() => {
    dialog.current.showModal()
  }, [])
  useEffect(() => {
    const el = scroller.current
    if (zoom) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
      el.scrollTop = image.width > image.height ? (el.scrollHeight - el.clientHeight) / 2 : 0
    }
  }, [zoom, image])

  function move(step) {
    setZoom(false)
    select((index + step + images.length) % images.length)
  }
  function navigate(event) {
    if (event.altKey || event.metaKey || event.ctrlKey || images.length < 2) return
    if (zoom && event.target.classList.contains('viewer-scroll')) return
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return
    event.preventDefault()
    move(event.key === 'ArrowRight' ? 1 : -1)
  }

  return (
    <dialog
      ref={dialog}
      className="screen-viewer"
      aria-label={ko ? '프로젝트 화면 크게 보기' : 'Project image viewer'}
      onKeyDown={navigate}
      onClose={close}
    >
      <div className="viewer-tools">
        <p aria-live="polite" aria-atomic="true">
          <span>
            {number(index + 1)} / {number(images.length)}
          </span>
          {image.title[lang]}
        </p>
        <div>
          {images.length > 1 && (
            <>
              <button onClick={() => move(-1)} aria-label={ko ? '이전 화면' : 'Previous image'}>
                ←
              </button>
              <button onClick={() => move(1)} aria-label={ko ? '다음 화면' : 'Next image'}>
                →
              </button>
            </>
          )}
          <button className="viewer-fit" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
            {zoomLabel}
          </button>
          <button onClick={() => dialog.current.close()} aria-label={ko ? '닫기' : 'Close'}>
            ×
          </button>
        </div>
      </div>
      <div
        key={index}
        ref={scroller}
        className={'viewer-scroll' + (zoom ? ' is-zoomed' : '')}
        tabIndex={zoom ? 0 : -1}
        role="region"
        aria-label={ko ? '확대한 화면 탐색' : 'Pan image'}
      >
        <button
          tabIndex={-1}
          onClick={() => setZoom(!zoom)}
          aria-label={zoomLabel}
          style={{ '--native': image.width + 'px', '--ratio': image.width / image.height }}
        >
          <img alt={image[lang]} src={src(image.file)} draggable="false" />
        </button>
      </div>
    </dialog>
  )
}

export default function Media({ id, lang, href, ready }) {
  const ko = lang === 'ko'
  const images = screens[id]
  const film = films[id]
  const [index, select] = useState(film ? -1 : 0)
  const [open, setOpen] = useState(false)
  const [chapter, setChapter] = useState(film?.focusAt)
  const [failed, setFailed] = useState(false)
  const facefit = id === 'facefit'
  const [exploring, explore] = useState(facefit)
  const report = exploring && index === -1 && ready
  const air = id === 'airnote'
  const [cue, setCue] = useState(null)
  const syncGesture = useRef(false)
  function stopCue() {
    syncGesture.current = false
    video.current?.pause()
    setCue(null)
  }
  function syncSlide(at) {
    if (!air || !syncGesture.current) return
    // The edited recording returns to slide 1 between two advances.
    // These cues illustrate the recording, not the engine's recognition thresholds.
    if (at < 52 || at >= 68) {
      setCue(null)
      return
    }
    const phase = at < 54.8 ? 'idle' : at < 55.67 ? 'recognizing' : at < 57.04 ? 'advanced'
      : at < 59.5 ? 'idle' : at < 60.29 ? 'recognizing' : 'advanced'
    setCue(previous => previous?.phase === phase ? previous : { phase, page: phase === 'advanced' ? 2 : 1, attempt: 0 })
  }
  const goat = id === 'goat'
  const scenes = air ? airScenes : film?.chapters
  const detail = scenes?.find((scene) => scene.at === chapter)
  const stage = useRef(null)
  const video = useRef(null)
  const holdAt = useRef(null)
  const trigger = useRef(null)
  const image = images[index]
  const src = (file) => href('art/media/' + id + '/' + file)
  const movie = src('demo.mp4')
  const highlight = film && movie + '#t=' + film.focusAt
  const poster = src('scene.webp')
  const expand = ko ? '크게 보기' : 'Enlarge'
  const demo = ko ? '시연 영상' : 'Video demo'
  const spread = !film && images.length >= 3 && images.every((item) => item.width < item.height)

  useEffect(() => {
    // Metadata can fail before React attaches the error listener to the static player.
    if (video.current?.error) setFailed(true)
  }, [])

  function enlarge(event, i) {
    if (!window.HTMLDialogElement?.prototype.showModal || !intercept(event)) return
    trigger.current = event.currentTarget
    select(i)
    setOpen(true)
  }
  function reveal(keyboard) {
    requestAnimationFrame(() => {
      const frame = stage.current?.getBoundingClientRect()
      if (frame && (frame.top < 0 || frame.bottom > window.innerHeight)) stage.current.scrollIntoView()
      if (keyboard)
        stage.current?.querySelector('.media-frame video:not([hidden]), .media-frame a')?.focus({ preventScroll: true })
    })
  }
  function choose(event, i) {
    if (i === index) return enlarge(event, i)
    if (!intercept(event)) return
    stopCue()
    select(i)
    reveal(event.detail === 0)
  }
  function play(event, at, hold = null) {
    if (!intercept(event)) return
    select(-1)
    const player = video.current
    holdAt.current = hold
    if (air) {
      syncGesture.current = true
      syncSlide(at)
    }
    if (facefit) explore(false)
    setChapter(at || undefined)
    if (player.error || player.readyState === 0) {
      const source = at === 0 ? movie : movie + '#t=' + at
      if (player.getAttribute('src') !== source) player.src = source
      else if (player.error) player.load()
    } else {
      player.currentTime = at
    }
    player.play().catch((error) => {
      if (error.name === 'NotSupportedError') setFailed(true)
    })
    reveal(event.detail === 0)
  }

  const viewer = open && (
    <Viewer
      {...{ images, index, lang, src, select }}
      close={() => {
        setOpen(false)
        trigger.current?.focus({ preventScroll: true })
      }}
    />
  )
  if (spread)
    return (
      <div className={goat ? 'media-spread goat-story' : 'media-spread'} style={{ '--screens': images.length }}>
        {images.map((item, i) => (
          <a key={item.file} href={src(item.file)} onClick={(e) => enlarge(e, i)}>
            {goat && <span className="goat-step"><small>{number(i + 1)}</small><b>{item.title[lang]}</b></span>}
            <img
              src={src(item.file)}
              alt=""
              width={item.width}
              height={item.height}
              loading={i ? 'lazy' : 'eager'}
            />
            <svg
              className="media-zoom-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="M15 15 22 22M10 6v8M6 10h8" />
            </svg>
            {goat ? <span>{goatSteps[i][lang]}</span> : <span>
              <small>{number(i + 1)}</small>
              <span>
                <b>{item.title[lang]}</b>
                {item[lang]}
              </span>
            </span>}
            <span className="sr-only">{expand}</span>
          </a>
        ))}
        {viewer}
      </div>
    )

  const single = !film && images.length === 1
  const portrait = image ? image.width < image.height : film.portrait
  return (
    <div className={'media-gallery' + (single ? ' media-single' : film ? ' media-film' : '') + (air ? ' air-film' : '')}>
      <figure ref={stage} id={facefit ? 'answer-review' : undefined} tabIndex={facefit ? -1 : undefined} className={'media-stage' + (portrait ? ' is-portrait' : '')}>
        {facefit && !image && ready && <button type="button" className="report-toggle" aria-pressed={report}
          onClick={() => {
            video.current.pause()
            holdAt.current = null
            explore(true)
            requestAnimationFrame(() => stage.current?.querySelector('.answer-demo input')?.focus({ preventScroll: true }))
          }}>
          {ko ? '시선·자세·말하기 탐색' : 'Explore gaze, posture and pace'}
        </button>}
        {!image && !failed && (
          <div className="media-actions">
            <a href={film.holdAt ? highlight + ',' + film.holdAt : highlight}
              className="media-play" onClick={(e) => play(e, film.focusAt, film.holdAt)}>
              {film.holdAt ? (ko ? time(film.focusAt) + ' 자세 피드백 보기' : 'See posture feedback at ' + time(film.focusAt))
                : ko ? time(film.focusAt) + '부터 재생' : 'Play from ' + time(film.focusAt)}
            </a>
            <a href={movie} className="ink-link" onClick={(e) => play(e, 0)}>
              {ko ? '처음부터 보기' : 'Play from start'}
            </a>
            <a href="#scene-heading" className="ink-link media-scenes-link">
              {ko ? '장면 선택' : 'Scenes'}
            </a>
          </div>
        )}
        {report && <AnswerReplay {...{ lang, href, ready }} />}
        <div hidden={report}
          className={'media-frame' + (portrait && image ? ' tall-still' : '')}
          style={portrait && image ? { '--photo-height': image.height / image.width } : undefined}
        >
          {!image &&
            film?.comparisons?.map((side) => (
              <div key={side.file} className="media-language" aria-hidden="true">
                <img src={src(side.file)} alt="" />
                <span>{side[lang]}</span>
              </div>
            ))}
          {film && (
            <video
              ref={video}
              hidden={!!image || failed}
              aria-label={demo + ' · ' + film[lang]}
              controls
              playsInline
              preload="metadata"
              poster={poster}
              src={highlight}
              onError={() => setFailed(true)}
              onPlaying={() => {
                setFailed(false)
                if (air) {
                  syncGesture.current = true
                  syncSlide(video.current.currentTime)
                }
              }}
              onSeeking={({ currentTarget: player }) => {
                // Ignore the initial metadata seek to the poster when restoring a manual attempt.
                if (air && !image && player.currentTime !== film.focusAt) syncGesture.current = true
              }}
              onSeeked={(event) => {
                const at = event.currentTarget.currentTime
                syncSlide(at)
                if (facefit) setChapter(faceScene(at))
                if (holdAt.current != null && (at < film.focusAt || at > holdAt.current)) holdAt.current = null
              }}
              onTimeUpdate={(event) => {
                const player = event.currentTarget
                if (player.seeking || player.readyState < 2) return
                if (holdAt.current != null && player.currentTime >= holdAt.current) {
                  const at = holdAt.current
                  holdAt.current = null
                  player.pause()
                  player.currentTime = at
                }
                setChapter(facefit ? faceScene(player.currentTime) : scenes.findLast(scene => scene.at <= player.currentTime)?.at)
                syncSlide(player.currentTime)
              }}
            >
              <Captions id={id} lang={lang} />
            </video>
          )}
          {!image && <img className="paper-frame" src={poster} alt="" hidden={!failed} />}
          {image && (
            <a key={image.file} href={src(image.file)} onClick={(e) => enlarge(e, index)}>
              <img
                src={src(image.file)}
                alt={image[lang]}
                width={image.width}
                height={image.height}
                style={{ '--width': image.width + 'px' }}
                fetchPriority="high"
              />
              <span className="sr-only">{expand}</span>
            </a>
          )}
        </div>
        {facefit && !image && !report && !failed && <PostureFeedback {...{ lang, chapter }} />}
        <figcaption>
          <p aria-live="polite" aria-atomic="true">
            <span>
              {image ? number(index + 1) + ' / ' + number(images.length) : report ? '↔' : time(film.duration)}
            </span>
            {image ? image[lang] : report
              ? (ko ? '막대를 움직이거나 항목을 고르면 시연 속 발언과 코칭이 함께 바뀝니다.' : 'Drag the slider or select a topic to see the sample phrase and coaching change together.')
              : failed
              ? (ko ? '영상을 열 수 없습니다. 아래 정지 화면과 장면 설명을 확인하세요.' : 'Video unavailable. See the stills and scene notes below.')
              : film[lang]}
          </p>
          {image ? (
            <a href={src(image.file)} onClick={(e) => enlarge(e, index)} className="ink-link">
              <svg
                viewBox="0 0 20 20"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6" />
              </svg>
              {expand}
            </a>
          ) : (
            failed && (
              <a className="ink-link" href="#project-screens">
                {ko ? '프로젝트 화면 보기' : 'View project stills'}
              </a>
            )
          )}
        </figcaption>
      </figure>
      {air && <Presenter {...{ ko, ready, cue, stopCue }} />}
      {film && (
        <section className="scene-guide" aria-labelledby="scene-heading">
          {facefit && <a className="ink-link recovery-jump" href="#trial-facefit">
            {ko ? '답변을 보내다 연결이 끊기면? 전송 복구 체험' : 'What if this upload fails? Try recovery'} ↓
          </a>}
          <div className="scene-head">
            <h2 id="scene-heading" tabIndex={-1}>
              {failed ? (ko ? '장면 설명' : 'Scene notes') : (ko ? '장면별 재생' : 'Play from a scene')}
            </h2>
            <a className="ink-link" href="#project-screens">
              {ko ? '화면 ' + images.length + '장' : images.length + ' stills'} ↓
            </a>
          </div>
          {ready && !failed && (
            <div className="scene-note" id="scene-note" hidden={report}>
              <h3 key={chapter}>
                <span>{time(chapter ?? 0)}</span>
                {detail ? detail[lang] : facefit && chapter === film.reportEnd ? (ko ? '면접 이후' : 'After the interview')
                  : ko ? '시연 영상 시작' : 'Demo introduction'}
              </h3>
              {detail && !detail.habit && <p>{detail.note[lang]}</p>}
            </div>
          )}
          <div className="media-chapters scene-links">
            {scenes.map((scene) => (
              <div key={scene.at}>
                {failed ? (
                  <h3 className="scene-label">
                    <span>{time(scene.at)}</span>
                    {scene[lang]}
                  </h3>
                ) : (
                  <a
                    href={movie + '#t=' + scene.at}
                    aria-current={!image && !report && chapter === scene.at ? 'time' : undefined}
                    aria-describedby={!image && !report && chapter === scene.at && ready ? 'scene-note' : undefined}
                    onClick={(e) => play(e, scene.at, scene.at === film.focusAt ? film.holdAt : null)}
                  >
                    <span>{time(scene.at)}</span>
                    {scene[lang]}
                  </a>
                )}
                <p>{scene.note[lang]}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {!single && (
        <div className={'media-index' + (images.length > 4 ? ' is-long' : '')}>
          <h2 id="project-screens" tabIndex={-1}>{ko ? '프로젝트 화면' : 'Project screens'}</h2>
          <div className="media-thumbs">
            {film && (
              <a href={highlight} aria-current={!image && !report && !failed || undefined} onClick={(e) => play(e, film.focusAt)}>
                <img loading="lazy" src={poster} alt="" />
                <span>
                  {failed ? (ko ? '영상 다시 재생' : 'Retry playback') : demo}
                  <small>▶ {time(film.duration)}</small>
                </span>
              </a>
            )}
            {images.map((item, i) => (
              <a
                key={item.file}
                href={src(item.file)}
                aria-current={index === i || undefined}
                onClick={(e) => choose(e, i)}
              >
                <img loading="lazy" src={src(item.file)} alt="" />
                <span>{item.title[lang]}</span>
              </a>
            ))}
          </div>
        </div>
      )}
      {viewer}
    </div>
  )
}
