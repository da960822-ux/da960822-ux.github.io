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

function useFirstView(selector) {
  const section = useRef(null)
  useEffect(() => {
    const visibleShare = 0.24
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!window.IntersectionObserver || reduced.matches) return
    const observer = new IntersectionObserver((entries) => {
      for (const { intersectionRatio, target } of entries) {
        if (intersectionRatio < visibleShare) continue
        if (!reduced.matches) target.classList.add('first-view')
        observer.unobserve(target)
      }
    }, { threshold: visibleShare })
    section.current.querySelectorAll(selector).forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [selector])
  return section
}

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
  const [failed, setFailed] = useState(false)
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
        aria-label={ko ? title + ' 재생' : 'Play ' + title}
        aria-haspopup="dialog"
      >
        <div className="film-frame">
          {clip.comparisons?.map((side) => (
            <img className="film-side" key={side.file} loading="lazy" alt="" src={file(side.file)} />
          ))}
          <img className="film-still" loading="lazy" alt="" src={file('poster.webp')} />
        </div>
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
      gsap.set(outgoing, { visibility: 'visible' })
      gsap.fromTo(incoming, { opacity: 0 }, {
        opacity: 1, duration: .38, ease: 'power2.inOut', onComplete: () => {
          gsap.set(outgoing, { clearProps: 'visibility' })
        },
      })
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


// The values are illustrative and deliberately contain no operational data.
export function Showcase({ lang, href }) {
  const ko = lang === 'ko'
  const section = useFirstView('.showcase-visual')
  return (
    <section className="showcase wrap" id="showcase" aria-labelledby="showcase-title" ref={section}>
      <div className="showcase-intro">
        <h2 id="showcase-title">{ko ? '대표 사례' : 'Featured cases'}</h2>
        <p>{ko ? '상품 데이터 검수와 AI 추천 비교에 어떤 기준을 썼는지, 농작업 지시가 바뀌면 무엇을 다시 확인하는지 보여드립니다.' : 'Explore how I checked a review count, counted recommendations and handled a revised instruction.'}</p>
      </div>
      <article className="showcase-row" data-tilt="" aria-labelledby="showcase-review-title">
        <h3 id="showcase-review-title">{ko ? '빈칸과 0건은 다릅니다' : 'A blank is not zero'}</h3>
        <div className="showcase-visual showcase-review" data-tilt-surface="" role="img" aria-label={ko ? '가상 검수표: 원문 미확인은 보류, 명시적 0건은 정정' : 'Sample review: unverified source is held, explicit zero is corrected'}>
          <TiltLight />
          <div className="showcase-paper-head"><span>{ko ? '검수표' : 'REVIEW SHEET'}</span><span>{ko ? '가상 예시' : 'SAMPLE'}</span></div>
          <div className="showcase-table">
            <span>{ko ? '원문 상태' : 'SOURCE'}</span><span>{ko ? '판단' : 'DECISION'}</span>
            <b>{ko ? '확인할 수 없음' : 'Unavailable'}</b><strong><span className="review-stamp">{ko ? '보류' : 'Hold'}</span></strong>
            <b>{ko ? '0건으로 명시' : 'Explicit zero'}</b><strong><span className="review-stamp">{ko ? '정정' : 'Correct'}</span></strong>
          </div>
        </div>
        <div className="showcase-copy"><p>{ko ? '원문을 확인할 수 없으면 보류하고, 0건이 명시된 경우에만 정정합니다.' : 'I leave the count blank until the source explicitly reports zero.'}</p><a id="showcase-review" href={href('projects/review/', { from: 'showcase' })}>{ko ? '검수 과정 보기' : 'Explore the review'} <Arrow /></a></div>
      </article>
      <article className="showcase-row" data-tilt="" aria-labelledby="showcase-recommendations-title">
        <h3 id="showcase-recommendations-title">{ko ? '첫 답변만 보면 놓치는 차이' : 'What the first answer misses'}</h3>
        <div className="showcase-visual showcase-response" data-tilt-surface="" role="img" aria-label={ko ? '가상 응답 기록. 집 4회 중 4회, 출퇴근 4회 중 1회' : 'Sample responses. Four of four at home, one of four on the commute'}>
          <TiltLight />
          <div className="showcase-paper-head"><span>{ko ? '반복 응답 기록' : 'RESPONSE LOG'}</span><span>{ko ? '가상 예시' : 'SAMPLE'}</span></div>
          <div className="response-line"><span>{ko ? '집에서 · M1' : 'Home · M1'}</span><strong>4 <small>/ 4</small></strong><div className="response-dots"><i/><i/><i/><i/></div></div>
          <div className="response-line"><span>{ko ? '출퇴근길 · M1' : 'Commute · M1'}</span><strong>1 <small>/ 4</small></strong><div className="response-dots"><i/><i className="omitted"/><i className="omitted"/><i className="omitted"/></div></div>
        </div>
        <div className="showcase-copy"><p>{ko ? '가상 응답에서 첫 추천은 모두 M1입니다. 네 번씩 비교하면 집에서는 네 번, 출퇴근길에는 한 번만 M1을 추천합니다.' : 'Both sample scenarios start with M1. Across four answers, M1 appears four times for home use and once for commuting.'}</p><a id="showcase-recommendations" href={href('projects/recommendations/', { from: 'showcase' })}>{ko ? '응답 비교 보기' : 'Explore the comparison'} <Arrow /></a></div>
      </article>
      <article className="showcase-row" data-tilt="" aria-labelledby="showcase-batmeori-title">
        <h3 id="showcase-batmeori-title">{ko ? '바뀐 지시는 다시 확인합니다' : 'Confirm a changed instruction'}</h3>
        <div className="showcase-visual showcase-instruction" data-tilt-surface="" role="img" aria-label={ko ? '가상 수정 지시: 20망에서 15망, 최신 10망으로 변경' : 'Sample instruction revised from 20 to 15 to 10 bags'}>
          <TiltLight />
          <div className="showcase-paper-head"><span>{ko ? '수정 지시서' : 'INSTRUCTION'}</span><span>{ko ? '가상 예시' : 'SAMPLE'}</span></div>
          <div className="instruction-history"><span>20 <small>{ko ? '망' : 'bags'}</small></span><span>15 <small>{ko ? '망' : 'bags'}</small></span><strong>10 <small>{ko ? '망 · 최신 지시' : 'bags · latest'}</small></strong></div>
          <p>{ko ? '수량이 바뀌면 다시 확인합니다.' : 'A changed quantity needs confirmation again.'}</p>
        </div>
        <div className="showcase-copy"><p>{ko ? '15망을 확인한 뒤 지시가 10망으로 바뀌면, 이전 확인은 이력에 남기고 새 수량을 다시 보여 줍니다.' : 'The latest quantity is kept separate from earlier instructions, so confirmation does not carry over.'}</p><a id="showcase-batmeori" href={href('projects/batmeori/', { from: 'showcase' }, 'farm-history')}>{ko ? '변경 이력 보기' : 'Explore the history'} <Arrow /></a></div>
      </article>
    </section>
  )
}
