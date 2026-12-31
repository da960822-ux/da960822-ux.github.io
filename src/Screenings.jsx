import React, { useEffect, useRef, useState } from 'react'
import { Arrow, number, projectName } from './shared.jsx'
import { trials } from './Trials.jsx'
import { featured } from './data/portfolio.json' with { type: 'json' }
import films from './data/films.json'
import screens from './data/screens.json'
import FarmVideo from './FarmVideo.jsx'
import Captions from './Captions.jsx'
import { faceScene, PostureFeedback } from './Media.jsx'
import { gsap, useGSAP, ScrollTrigger, motionQuery } from './motion.js'
import { TiltLight } from './Motion.jsx'
import './screenings.css'

const timecode = (seconds) => number(Math.floor(seconds / 60)) + ':' + number(seconds % 60)

// Show a cropped preview here only. Project pages keep the original aspect ratio.
export function Preview({ id, root, href, lang, group, watch }) {
  const film = films[id]
  const still = screens[id]?.[0]
  if (!still) {
    return (
      <div className="entry-sample sample-brand" aria-hidden="true">
        <img src={`${root}art/brand/${id === 'creator-insights' ? '' : 'syntrix-'}${id}.svg`} width={800} height={500} alt="" loading="lazy" decoding="async" />
      </div>
    )
  }
  const className = 'entry-sample' + (still.width < still.height ? ' vertical' : '')
  const path = 'art/media/' + id + '/'
  const image = <img loading="lazy" decoding="async" src={href(path + (film ? 'scene.webp' : still.file))} alt="" />
  if (!film) return <div className={className} aria-hidden="true">{image}</div>
  return (
    <a className={className} id={'preview-' + id} href={href(path + 'demo.mp4')}
      aria-label={projectName(id, lang) + (lang === 'ko' ? ' 시연 영상 재생' : ' · Play demo')}
      aria-haspopup="dialog" onClick={event => watch(event, id, group)}>
      {image}
      <span className="preview-length">▶ {timecode(film.duration)}</span>
    </a>
  )
}

function Film({ id, href, lang, active, ready, watch }) {
  const ko = lang === 'ko'
  const clip = films[id]
  const trial = trials.find(item => item.id === id)
  const name = projectName(id, lang)
  const file = (name) => href('art/media/' + id + '/' + name)
  const movie = file('demo.mp4')
  const highlight = movie + '#t=' + clip.focusAt
  const poster = file('scene.webp')
  const title = name + (ko ? ' 시연 영상' : ' demo')
  const frames = useRef(null)
  const posture = id === 'facefit'
  function scrub(event) {
    if (event.pointerType !== 'mouse' || !matchMedia(motionQuery + ' and (hover: hover) and (pointer: fine)').matches) return
    const poster = event.currentTarget
    const { left, width } = poster.getBoundingClientRect()
    const fraction = gsap.utils.clamp(0, 1, (event.clientX - left) / width)
    const stills = frames.current.children
    const index = Math.min(stills.length - 1, Math.floor(fraction * stills.length))
    if (poster.dataset.scrub !== String(index)) {
      poster.dataset.scrub = index
      Array.from(stills).forEach((still, i) => still.toggleAttribute('data-frame', i === index))
    }
    poster.style.setProperty('--film-seek', fraction * 100 + '%')
  }
  return (
    <article className={'projection' + (clip.portrait ? ' is-portrait' : '')}
      id={'film-' + id} data-film={id} inert={ready && !active}>
      <a
        id={'featured-' + id}
        className="film-poster"
        href={highlight}
        onClick={event => watch(event, id)}
        onPointerMove={clip.comparisons?.length ? scrub : undefined}
        onPointerLeave={(event) => event.currentTarget.removeAttribute('data-scrub')}
        aria-label={(ko ? title + ' ' + timecode(clip.focusAt) + '부터 재생' : 'Play ' + title + ' from ' + timecode(clip.focusAt)) + (posture ? (ko ? ' · 몸이 흔들린 답변과 다음 연습' : ' · When the speaker swayed and what to practise') : '')}
        aria-haspopup="dialog"
      >
        <div className="film-frame" ref={frames}>
          {clip.comparisons?.map((side) => (
            <img className="film-side" key={side.file} loading="lazy" alt="" src={file(side.file)} />
          ))}
          <img className="film-still" loading="lazy" alt="" src={poster} />
        </div>
        {clip.comparisons?.length > 0 && <span className="film-scrub" aria-hidden="true">
          {Array.from({ length: clip.comparisons.length + 1 }, (_, index) => <i key={index} />)}
        </span>}
        <span className="film-shutter" aria-hidden="true" />
        {posture && <span className="posture-poster" aria-hidden="true">
          <small>{ko ? '01:15  /  자세 피드백' : '01:15  /  Posture feedback'}</small>
          <b>{ko ? '어떤 말을 할 때 몸이 흔들렸을까?' : 'What was I saying when I swayed?'}</b>
        </span>}
        <span className="film-play" aria-hidden="true">
          <svg viewBox="0 0 28 28" width="28" height="28">
            <path d="M8 4 24 14 8 24Z" fill="currentColor" />
          </svg>
        </span>
        <span className="film-length">{ko ? timecode(clip.focusAt) + '부터 재생' : 'Play from ' + timecode(clip.focusAt)}</span>
      </a>
      <h3>
        <a href={href('projects/' + id + '/', { from: 'featured' })}>
          {name} <Arrow />
        </a>
      </h3>
      <p>{clip[lang]}</p>
      <a className="film-try ink-link" href={href('projects/' + id + '/', { from: 'featured' }, trial.target)}>
        {trial.action[ko ? 0 : 1]} <Arrow />
      </a>
    </article>
  )
}

function FilmTheatre({ id, group, archive, lang, href, close }) {
  const ko = lang === 'ko'
  const clip = films[id]
  const name = projectName(id, lang)
  const title = name + (ko ? ' 시연 영상' : ' demo')
  const path = 'art/media/' + id + '/'
  const movie = href(path + 'demo.mp4')
  const highlight = movie + '#t=' + clip.focusAt
  const poster = href(path + 'scene.webp')
  const origin = group ? { from: 'projects', group, via: 'preview' } : { from: archive ? 'archive' : 'featured' }
  const dialog = useRef(null)
  const player = useRef(null)
  const [failed, setFailed] = useState(false)
  const posture = id === 'facefit'
  const [chapter, setChapter] = useState(group ? undefined : clip.focusAt)
  const hold = useRef(false)
  function play(at) {
    const video = player.current
    if (posture) setChapter(faceScene(at))
    hold.current = posture && at === clip.focusAt
    if (video.error || video.readyState === 0) {
      const source = at === 0 ? movie : highlight
      if (video.getAttribute('src') !== source) video.src = source
      else if (video.error) video.load()
    } else {
      video.currentTime = at
    }
    video.play().catch(() => {
      /* Native controls remain available. */
    })
  }
  React.useLayoutEffect(() => {
    dialog.current.showModal()
    play(group ? 0 : clip.focusAt)
  }, [])
  return (
    <dialog
      className={'film-theatre' + (clip.portrait ? ' is-portrait' : '')}
      aria-label={title}
      ref={dialog}
      onClose={event => {
        if (event.currentTarget.open) return
        player.current.pause()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current.close()
      }}
    >
      <div>
        <div className="film-strip">
          <b>{title}</b>
          <button type="button" onClick={() => dialog.current.close()}>
            {ko ? '닫기' : 'Close'} <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className={posture ? 'posture-screening' : undefined}>
          <video
            controls
            playsInline
            preload="none"
            ref={player}
            poster={poster}
            onError={() => setFailed(true)}
            onPlaying={() => setFailed(false)}
            onSeeked={posture ? ({ currentTarget: video }) => {
              setChapter(faceScene(video.currentTime))
              if (video.currentTime < clip.focusAt || video.currentTime > clip.holdAt) hold.current = false
            } : undefined}
            onTimeUpdate={posture ? ({ currentTarget: video }) => {
              if (video.seeking || video.readyState < 2 || !dialog.current.open) return
              if (hold.current && video.currentTime >= clip.holdAt) {
                hold.current = false
                video.pause()
                video.currentTime = clip.holdAt
              }
              setChapter(faceScene(video.currentTime))
            } : undefined}
            src={highlight}
            aria-label={title}
          >
            <Captions id={id} lang={lang} />
          </video>
          {posture && !failed && <PostureFeedback {...{ lang, chapter }} theatre />}
        </div>
        {failed && <p className="film-error" role="status">
          {ko ? '영상을 열 수 없습니다. 아래 링크에서 실제 화면과 장면별 설명을 볼 수 있습니다.' : 'Video unavailable. Open the project below for stills and scene notes.'}
        </p>}
        {!failed && <button className="ink-link" type="button" onClick={() => play(0)}>
          {ko ? '처음부터 보기' : 'Play from start'}
        </button>}
        {posture && !failed && <button className="ink-link" type="button" onClick={() => play(clip.focusAt)}>
          {ko ? '1:15 자세 피드백 보기' : 'Posture feedback at 1:15'}
        </button>}
        <a className="ink-link" id={'film-detail-' + id} data-return={(group ? 'preview-' : archive ? 'cover-' : 'featured-') + id}
          onClick={() => dialog.current.close()} href={href('projects/' + id + '/', origin)}>
          {ko ? name + ' 장면별 재생과 담당 역할' : 'View scenes and my role'} <Arrow />
        </a>
      </div>
    </dialog>
  )
}

export default function Screenings({ lang, href, ready, watch, screening, close }) {
  const section = useRef(null)
  const [active, setActive] = useState(featured[0])
  const previous = useRef(active)
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      gsap.fromTo('.film-frame', { scale: 1.09, yPercent: 1.8 }, {
        scale: 1.01,
        yPercent: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: section.current.querySelector('.film-row'),
          start: 'clamp(top bottom)',
          end: 'clamp(center 43%)',
          scrub: .52,
        },
      })
    }, section)
    return () => media.revert()
  }, { scope: section })
  useGSAP(() => {
    const last = previous.current
    previous.current = active
    if (last === active) return
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      const outgoing = section.current.querySelector('#film-' + last)
      const incoming = section.current.querySelector('#film-' + active)
      const shutter = incoming.querySelector('.film-shutter')
      // The selected poster must stay tabbable from the first frame.
      gsap.timeline()
        .set(outgoing, { autoAlpha: 1 }, 0)
        .to(outgoing, { autoAlpha: 0, xPercent: -1.6, duration: .16, ease: 'power2.in',
          clearProps: 'opacity,visibility,transform' }, 0)
        .fromTo(incoming, { opacity: .45, xPercent: 2.2, clipPath: 'inset(0 0 0 9%)' },
          { opacity: 1, xPercent: 0, clipPath: 'inset(0 0 0 0)', duration: .29,
            ease: 'power3.out', clearProps: 'opacity,transform,clipPath' }, 0)
        .fromTo(shutter, { opacity: 1 }, { opacity: 0, duration: .16 }, 0)
    }, section)
    return () => media.revert()
  }, { dependencies: [active], revertOnUpdate: true, scope: section })

  useEffect(() => {
    function selectFilmForHash() {
      const id = location.hash.slice(1).split('?')[0].replace(/^featured-/, '')
      if (!location.hash.startsWith('#featured-') || !featured.includes(id)) return
      const radio = section.current.querySelector('#select-film-' + id)
      radio.checked = true
      setActive(id)
      ScrollTrigger.refresh(true)
    }
    selectFilmForHash()
    // The browser emits popstate before hashchange. Enable the poster in
    // the same render as the route so the focus request can reach it.
    window.addEventListener('popstate', selectFilmForHash)
    window.addEventListener('hashchange', selectFilmForHash)
    return () => {
      window.removeEventListener('popstate', selectFilmForHash)
      window.removeEventListener('hashchange', selectFilmForHash)
    }
  }, [])
  return (
    <section className="screenings wrap" id="featured" aria-labelledby="film-title" ref={section}>
      <div className="index-header">
        <h2 id="film-title">{lang === 'ko' ? '대표 프로젝트 시연' : 'Featured demos'}</h2>
        <a className="ink-link" href="#engineering">
          {lang === 'ko' ? '기술 체험' : 'Interactive demos'} <Arrow />
        </a>
      </div>
      <fieldset className="film-select">
        <legend className="sr-only">{lang === 'ko' ? '시연 영상 선택' : 'Choose a demo'}</legend>
        {featured.map((id, index) => (
          <label key={id}>
            <input className="sr-only" type="radio" name="portfolio-film" id={'select-film-' + id}
              autoComplete="off" defaultChecked={index === 0} aria-controls={'film-' + id}
              onChange={() => {
                setActive(id)
                if (location.hash.startsWith('#featured-'))
                  history.replaceState(history.state, '', '#featured-' + id)
              }} />
            <span><b aria-hidden="true">{number(index + 1)}</b> {projectName(id, lang)}</span>
          </label>
        ))}
      </fieldset>
      <div className="film-row">
        {featured.map((id) => (
          <Film key={id} id={id} lang={lang} href={href} ready={ready} watch={watch} active={active === id} />
        ))}
      </div>
      {screening && <FilmTheatre {...screening} {...{ lang, href, close }} />}
    </section>
  )
}


function animateShowcase(visual) {
  const timeline = gsap.timeline({ paused: true })
  if (visual.matches('.showcase-review')) {
    const table = visual.querySelector('.showcase-table')
    const stamps = [...table.querySelectorAll('.review-stamp')]
    stamps.forEach((stamp, i) => {
      const moment = i * .23
      const cell = stamp.parentElement
      timeline
        .fromTo([cell.previousElementSibling, cell], { backgroundSize: '0% 100%' },
          { backgroundSize: '100% 100%', duration: .28, ease: 'power2.out' }, moment)
        .fromTo(stamp, { opacity: 0, scale: 1.85, y: -7 },
          { opacity: 1, scale: 1, y: 0, duration: .21, ease: 'power4.in' }, moment + .05)
        .to(visual, { y: 1.5, duration: .04 }, moment + .26)
        .to(visual, { y: 0, duration: .12, ease: 'power2.out' }, moment + .3)
    })
  } else if (visual.matches('.showcase-response')) {
    const totals = [...visual.querySelectorAll('.response-counting')]
    const finalTotals = visual.querySelectorAll('.response-final')
    const dots = [...visual.querySelectorAll('.response-dots')]
    const count = (runs) => totals.forEach((total, i) => {
      total.firstElementChild.textContent = i ? 1 : runs
      total.lastElementChild.textContent = '/ ' + runs
    })
    timeline
      .call(() => count(1), [], 0)
      .set(totals, { autoAlpha: 1 }, 0)
      .set(finalTotals, { autoAlpha: 0 }, 0)
      .fromTo(dots.map((row) => row.children[0]), { scaleX: 0 }, { scaleX: 1, duration: .13 }, 0)
    for (let run = 2; run <= 4; run++) {
      const time = .48 + (run - 2) * .14
      timeline.call(() => count(run), [], time)
        .fromTo(dots.map((row) => row.children[run - 1]), { opacity: 0, scaleX: 0 },
          { opacity: 1, scaleX: 1, duration: .12, ease: 'power2.out' }, time)
    }
    timeline.set(totals, { autoAlpha: 0 }).set(finalTotals, { autoAlpha: 1 })
  }
  return timeline
}

function ResponseLine({ label, home }) {
  return (
    <div className="response-line">
      <span>{label} · M1</span>
      <strong>
        <span className="response-final">{home ? 4 : 1} <small>/ 4</small></span>
        <span className="response-counting"><span>1</span> <small>/ 1</small></span>
      </strong>
      <div className="response-dots">
        {Array.from({ length: 4 }, (_, index) => <i key={index} className={!home && index ? 'omitted' : undefined} />)}
      </div>
    </div>
  )
}

// The values are illustrative and deliberately contain no operational data.
export function Showcase({ lang, href, ready }) {
  const ko = lang === 'ko'
  const section = useRef(null)
  const tracks = useRef(new Map())
  useGSAP(() => {
    if (!ready) return
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      section.current.querySelectorAll('.showcase-visual').forEach((visual) => {
        const timeline = animateShowcase(visual)
        tracks.current.set(visual, timeline)
        ScrollTrigger.create({ trigger: visual, start: 'top 72%', once: true, onEnter: () => timeline.play(0) })
      })
      return () => tracks.current.clear()
    }, section)
    return () => media.revert()
  }, { scope: section, dependencies: [ready], revertOnUpdate: true })
  const replay = ready && (
    <button type="button" className="showcase-replay" onClick={(event) => {
      tracks.current.get(event.currentTarget.closest('.showcase-visual'))?.restart()
    }}>
      <span aria-hidden="true">↻</span> {ko ? '다시 보기' : 'Replay'}
    </button>
  )
  return (
    <section className="showcase wrap" id="showcase" aria-labelledby="showcase-title" ref={section}>
      <div className="showcase-intro">
        <h2 id="showcase-title">{ko ? '작은 차이가 바꾸는 결과' : 'Small distinctions that matter'}</h2>
        <p>{ko ? '후기 수를 0건으로 표시해도 될 때와 담당자가 다시 확인해야 할 때는 어떻게 다를까요?' : 'When is it safe to display zero reviews, and when does a person need to check?'}</p>
      </div>
      <article className="showcase-row" aria-labelledby="showcase-review-title">
        <h3 id="showcase-review-title">{ko ? '빈칸과 0건은 다릅니다' : 'A blank is not zero'}</h3>
        <div className="showcase-visual showcase-review" data-tilt-surface="">
          <TiltLight />
          <div className="showcase-plate" role="img" aria-label={ko ? '가상 검수표. 원문 미확인은 보류, 0건으로 명시는 정정 후보.' : 'Fictional review sheet. Source unavailable: hold. Explicit zero: correction candidate.'}>
            <div className="showcase-paper-head"><span>{ko ? '검수표' : 'REVIEW SHEET'}</span><span>{ko ? '가상 예시' : 'SAMPLE'}</span></div>
            <div className="showcase-table">
              <span>{ko ? '원문 상태' : 'SOURCE'}</span><span>{ko ? '판단' : 'DECISION'}</span>
              <b>{ko ? '원문 미확인' : 'Source unavailable'}</b><strong><span className="review-stamp">{ko ? '보류' : 'Hold'}</span></strong>
              <b>{ko ? '0건으로 명시' : 'Explicit zero'}</b><strong><span className="review-stamp">{ko ? '정정 후보' : 'Correction candidate'}</span></strong>
            </div>
          </div>
          {replay}
        </div>
        <div className="showcase-copy"><p>{ko ? '확인하지 못한 숫자를 0으로 채우면 후기가 있는 상품도 없는 것처럼 보입니다. 원문에 0건이라고 적힌 경우에만 정정을 검토합니다.' : 'A guess could make a product with reviews look like it has none. Only an explicit zero in the source qualifies for correction.'}</p><a id="showcase-review" href={href('projects/review/', { from: 'showcase' }, 'review-demo')}>{ko ? '검수 과정 보기' : 'Explore the review'} <Arrow /></a></div>
      </article>
      <article className="showcase-row" aria-labelledby="showcase-recommendations-title">
        <h3 id="showcase-recommendations-title">{ko ? '첫 답변만 보면 놓치는 차이' : 'What the first answer misses'}</h3>
        <div className="showcase-visual showcase-response" data-tilt-surface="">
          <TiltLight />
          <div className="showcase-plate" role="img" aria-label={ko ? '가상 응답 기록. 집 4회 중 4회, 출퇴근 4회 중 1회' : 'Sample responses. Four of four at home, one of four on the commute'}>
            <div className="showcase-paper-head"><span>{ko ? '반복 응답 기록' : 'RESPONSE LOG'}</span><span>{ko ? '가상 예시' : 'SAMPLE'}</span></div>
            <ResponseLine label={ko ? '집에서' : 'Home'} home />
            <ResponseLine label={ko ? '출퇴근길' : 'Commute'} />
          </div>
          {replay}
        </div>
        <div className="showcase-copy"><p>{ko ? '첫 답변만 보면 집에서도 출퇴근길에도 M1을 권합니다. 같은 질문을 네 번씩 해 보니 출퇴근용으로 M1을 권한 건 한 번뿐입니다.' : 'Both sample scenarios start with M1. Across four answers, M1 appears four times for home use and once for commuting.'}</p><a id="showcase-recommendations" href={href('projects/recommendations/', { from: 'showcase' })}>{ko ? '응답 비교 보기' : 'Explore the comparison'} <Arrow /></a></div>
      </article>
      <article className="showcase-row" aria-labelledby="showcase-batmeori-title">
        <h3 id="showcase-batmeori-title">{ko ? '농장주가 말하면 근로자는 영상으로 보고 따라 합니다' : 'A spoken instruction becomes four videos to follow'}</h3>
        {ready && <FarmVideo {...{ lang, href }} id="showcase-task-video" />}
        <div className="showcase-copy">
          <p>{ko ? '“잎하고 뿌리 다듬고”에서는 양파를 손질하는 손동작이, “크기별로 골라서”에서는 양파를 나누는 장면이 나옵니다. 밭머리는 한 문장을 작업별로 나눠 그 순서대로 영상을 연결합니다.' : '“Trim the leaves and roots” shows how to handle the onion. “Group them by size” switches to sorting. Batmeori splits one instruction into tasks and pairs each with a reviewed clip.'}</p>
          <a id="showcase-batmeori" href={href('projects/batmeori/', { from: 'showcase' })}>{ko ? '밭머리 영상 연결 방식 보기' : 'How Batmeori matches videos'} <Arrow /></a>
        </div>
      </article>
    </section>
  )
}
