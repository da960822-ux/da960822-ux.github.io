import React, { useEffect, useRef, useState } from 'react'
import { Arrow, number, projectName } from './shared.jsx'
import { featured } from './data/portfolio.json' with { type: 'json' }
import films from './data/films.json'
import screens from './data/screens.json'
import Captions from './Captions.jsx'
import { gsap, useGSAP, ScrollTrigger, motionQuery } from './motion.js'
import { TiltLight } from './Motion.jsx'
import './screenings.css'

const timecode = (seconds) => number(Math.floor(seconds / 60)) + ':' + number(seconds % 60)

// Show a cropped preview here only. Project pages keep the original aspect ratio.
export function Preview({ id, root, href }) {
  const film = films[id]
  const still = screens[id]?.[0]
  if (!still) {
    return (
      <div className="entry-sample sample-brand" aria-hidden="true">
        <img src={`${root}art/brand/${id === 'creator-insights' ? '' : 'syntrix-'}${id}.svg`} width={800} height={500} alt="" loading="lazy" decoding="async" />
      </div>
    )
  }
  return (
    <div className={'entry-sample' + (still.width < still.height ? ' vertical' : '')} aria-hidden="true">
      <img loading="lazy" decoding="async" src={href('art/media/' + id + '/' + still.file)} alt="" />
      {film && <span className="preview-length">▶ {timecode(film.duration)}</span>}
    </div>
  )
}

function Film({ id, href, lang, active, ready }) {
  const ko = lang === 'ko'
  const clip = films[id]
  const name = projectName(id, lang)
  const file = (name) => href('art/media/' + id + '/' + name)
  const title = name + (ko ? ' 시연 영상' : ' demo')
  const dialog = useRef(null)
  const player = useRef(null)
  const frames = useRef(null)
  const [failed, setFailed] = useState(false)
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
  function watch(event) {
    if (
      event.button ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      !dialog.current?.showModal
    )
      return
    event.preventDefault()
    dialog.current.showModal()
    if (failed) player.current.load()
    player.current.play().catch(() => {
      /* Native controls remain available. */
    })
  }
  return (
    <article className={'projection' + (clip.portrait ? ' is-portrait' : '')}
      id={'film-' + id} data-film={id} inert={ready && !active}>
      <a
        className="film-poster"
        href={file('demo.mp4')}
        onClick={watch}
        onPointerMove={clip.comparisons?.length ? scrub : undefined}
        onPointerLeave={(event) => event.currentTarget.removeAttribute('data-scrub')}
        aria-label={ko ? title + ' 재생' : 'Play ' + title}
        aria-haspopup="dialog"
      >
        <div className="film-frame" ref={frames}>
          {clip.comparisons?.map((side) => (
            <img className="film-side" key={side.file} loading="lazy" alt="" src={file(side.file)} />
          ))}
          <img className="film-still" loading="lazy" alt="" src={file('poster.webp')} />
        </div>
        {clip.comparisons?.length > 0 && <span className="film-scrub" aria-hidden="true">
          {Array.from({ length: clip.comparisons.length + 1 }, (_, index) => <i key={index} />)}
        </span>}
        <span className="film-shutter" aria-hidden="true" />
        <span className="film-play" aria-hidden="true">
          <svg viewBox="0 0 28 28" width="28" height="28">
            <path d="M8 4 24 14 8 24Z" fill="currentColor" />
          </svg>
        </span>
        <span className="film-length">{timecode(clip.duration)}</span>
      </a>
      <h3>
        <a id={'featured-' + id} href={href('projects/' + id + '/', { from: 'featured' })}>
          {name} <Arrow />
        </a>
      </h3>
      <p>{clip[lang]}</p>
      <dialog
        className="film-theatre"
        aria-label={title}
        ref={dialog}
        onClose={() => player.current.pause()}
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
          <video
            controls
            playsInline
            preload="none"
            ref={player}
            poster={file('poster.webp')}
            onError={() => setFailed(true)}
            onPlaying={() => setFailed(false)}
            src={file('demo.mp4')}
            aria-label={title}
          >
            <Captions id={id} lang={lang} />
          </video>
          {failed && <p className="film-error" role="status">
            {ko ? '영상을 열 수 없습니다. 아래 링크에서 실제 화면과 장면별 설명을 볼 수 있습니다.' : 'Video unavailable. Open the project below for stills and scene notes.'}
          </p>}
          <a className="ink-link" href={href('projects/' + id + '/', { from: 'featured' })}>
            {ko ? name + ' 장면별 재생과 담당 역할' : 'View scenes and my role'} <Arrow />
          </a>
        </div>
      </dialog>
    </article>
  )
}

export default function Screenings({ lang, href, ready }) {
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
      gsap.timeline()
        .set(outgoing, { autoAlpha: 1 }, 0)
        .set(incoming, { autoAlpha: 0, xPercent: 2.2, clipPath: 'inset(0 0 0 9%)' }, 0)
        .to(outgoing, { autoAlpha: 0, xPercent: -1.6, duration: .16, ease: 'power2.in',
          clearProps: 'opacity,visibility,transform' }, 0)
        .to(incoming, { autoAlpha: 1, xPercent: 0, clipPath: 'inset(0 0 0 0)', duration: .29,
          ease: 'power3.out', clearProps: 'opacity,visibility,transform,clipPath' }, .16)
        .fromTo(shutter, { opacity: 1 }, { opacity: 0, duration: .16, immediateRender: false }, .18)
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
    window.addEventListener('hashchange', selectFilmForHash)
    return () => window.removeEventListener('hashchange', selectFilmForHash)
  }, [])
  return (
    <section className="screenings wrap" id="featured" aria-labelledby="film-title" ref={section}>
      <div className="index-header">
        <h2 id="film-title">{lang === 'ko' ? '시연 녹화본' : 'Recorded demos'}</h2>
        <a className="ink-link" href="#projects">
          {lang === 'ko' ? '프로젝트 전체 보기' : 'All projects'} <Arrow />
        </a>
      </div>
      <fieldset className="film-select">
        <legend className="sr-only">{lang === 'ko' ? '시연 영상 선택' : 'Choose a demo'}</legend>
        {featured.map((id, index) => (
          <label key={id}>
            <input className="sr-only" type="radio" name="portfolio-film" id={'select-film-' + id}
              autoComplete="off" defaultChecked={index === 0} aria-controls={'film-' + id}
              onChange={() => setActive(id)} />
            <span><b aria-hidden="true">{number(index + 1)}</b> {projectName(id, lang)}</span>
          </label>
        ))}
      </fieldset>
      <div className="film-row">
        {featured.map((id) => (
          <Film key={id} id={id} lang={lang} href={href} ready={ready} active={active === id} />
        ))}
      </div>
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
  } else {
    timeline
      .fromTo(visual.querySelectorAll('.instruction-strike'), { scaleX: 0 },
        { scaleX: 1, duration: .18, stagger: .18, ease: 'power2.inOut' }, 0)
      .fromTo(visual.querySelector('.instruction-wipe'), { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0)', duration: .24, ease: 'power2.out' }, .36)
      .fromTo(visual.querySelector('.instruction-latest'), { opacity: 0, scale: 1.24, y: -4 },
        { opacity: 1, scale: 1, y: 0, duration: .19, ease: 'power4.in' }, .39)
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
        <h2 id="showcase-title">{ko ? '대표 사례' : 'Featured cases'}</h2>
        <p>{ko ? '상품 데이터 검수와 AI 추천 비교에 어떤 기준을 썼는지, 농작업 지시가 바뀌면 무엇을 다시 확인하는지 보여드립니다.' : 'Explore how I checked a review count, counted recommendations and handled a revised instruction.'}</p>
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
        <div className="showcase-copy"><p>{ko ? '원문을 읽지 못하면 빈칸을 보존합니다. 0건이 명시돼 있으면 정정 후보를 만들고 다음 검사로 넘깁니다.' : 'If the source cannot be read, the field stays blank. An explicit zero becomes a correction candidate and moves to the next check.'}</p><a id="showcase-review" href={href('projects/review/', { from: 'showcase' }, 'review-demo')}>{ko ? '검수 과정 보기' : 'Explore the review'} <Arrow /></a></div>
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
        <div className="showcase-copy"><p>{ko ? '가상 응답에서 첫 추천은 모두 M1입니다. 네 번씩 비교하면 집에서는 네 번, 출퇴근길에는 한 번만 M1을 추천합니다.' : 'Both sample scenarios start with M1. Across four answers, M1 appears four times for home use and once for commuting.'}</p><a id="showcase-recommendations" href={href('projects/recommendations/', { from: 'showcase' })}>{ko ? '응답 비교 보기' : 'Explore the comparison'} <Arrow /></a></div>
      </article>
      <article className="showcase-row" aria-labelledby="showcase-batmeori-title">
        <h3 id="showcase-batmeori-title">{ko ? '바뀐 지시는 다시 확인합니다' : 'Confirm a changed instruction'}</h3>
        <div className="showcase-visual showcase-instruction" data-tilt-surface="">
          <TiltLight />
          <div className="showcase-plate" role="img" aria-label={ko ? '가상 수정 지시: 20망에서 15망, 최신 10망으로 변경' : 'Sample instruction revised from 20 to 15 to 10 bags'}>
            <div className="showcase-paper-head"><span>{ko ? '수정 지시서' : 'INSTRUCTION'}</span><span>{ko ? '가상 예시' : 'SAMPLE'}</span></div>
            <div className="instruction-history">
              <span>20 <small>{ko ? '망' : 'bags'}</small><i className="instruction-strike" /></span>
              <span>15 <small>{ko ? '망' : 'bags'}</small><i className="instruction-strike" /></span>
              <strong className="instruction-latest">
                <i className="instruction-wipe" />10 <small>{ko ? '망 · 최신 지시' : 'bags · latest'}</small>
              </strong>
            </div>
            <p>{ko ? '수량이 바뀌면 다시 확인합니다.' : 'A changed quantity needs confirmation again.'}</p>
          </div>
          {replay}
        </div>
        <div className="showcase-copy"><p>{ko ? '15망을 확인한 뒤 지시가 10망으로 바뀌면, 이전 확인은 이력에 남기고 새 수량을 다시 보여 줍니다.' : 'The latest quantity is kept separate from earlier instructions, so confirmation does not carry over.'}</p><a id="showcase-batmeori" href={href('projects/batmeori/', { from: 'showcase' }, 'farm-history')}>{ko ? '변경 이력 보기' : 'Explore the history'} <Arrow /></a></div>
      </article>
    </section>
  )
}
