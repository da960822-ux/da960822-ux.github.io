import React, { useEffect, useRef, useState } from 'react'
import './site.css'
import Archive, { ArchiveTransition } from './Archive.jsx'
import Workshop from './Workshop.jsx'
import Engineering from './Engineering.jsx'
import Screenings, { Preview, Showcase } from './Screenings.jsx'
import { gsap, useGSAP, Flip, ScrollTrigger, motionQuery, countTo } from './motion.js'
import { Pointer, TiltLight, useMastMotion } from './Motion.jsx'
import { runCurtain } from './curtain.js'
import './print.css'
import { selections, suffix, links } from './routes.mjs'
import data from './data/portfolio.json' with { type: 'json' }
import background from './data/background.json' with { type: 'json' }
import { Mark, Arrow, External, number, projectMap, projectName } from './shared.jsx'

const { profile, career, groups, projects, awards, degree } = data

function Header({ lang, href, page, id, anchor, query }) {
  const header = useRef(null)
  useMastMotion(header, page)
  const ko = lang === 'ko'
  const name = ko ? profile.name : 'Yeonseok Jeong'
  const next = ko ? 'en' : 'ko'
  const nextPage = page === 'workshop' ? 'workshop/' : id ? 'projects/' + id + '/' : ''
  const swap = href(nextPage, query, anchor, next)
  const jump = (target) => (page === 'home' ? '#' + target : href('', {}, target))
  const [current, setCurrent] = useState('')
  useEffect(() => {
    if (page !== 'home') return
    const sections = Array.from(document.querySelectorAll('main > section[id]'))
    function watch() {
      const active = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.3).at(-1)
      setCurrent(
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2 ? 'contact' : active?.id,
      )
    }
    watch()
    window.addEventListener('scroll', watch, { passive: true })
    return () => window.removeEventListener('scroll', watch)
  }, [page])
  const language = (code) =>
    code === lang ? (
      <span aria-current="true">{code.toUpperCase()}</span>
    ) : (
      <a
        className="ink-link"
        data-magnetic=""
        href={swap}
        hrefLang={next}
        lang={next}
        aria-label={ko ? 'View in English' : '한국어로 보기'}
      >
        <span>{code.toUpperCase()}</span>
      </a>
    )
  return (
    <header id="top" className="mast wrap" ref={header}>
      <div className="mast-progress" aria-hidden="true"><i /></div>
      <a
        className="brand"
        href={page === 'home' ? '#top' : href('')}
        aria-label={ko ? `${name} 홈으로` : `${name} · Home`}
      >
        <svg className="mark" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#29330b" />
          <g className="mark-corners" fill="none" stroke="#ecebe7" strokeOpacity=".36" strokeWidth="1.5">
            <path d="M6 13V9a3 3 0 0 1 3-3h4m22 0h4a3 3 0 0 1 3 3v4m0 22v4a3 3 0 0 1-3 3h-4m-22 0H9a3 3 0 0 1-3-3v-4" />
          </g>
          <path className="mark-signal" fill="none" stroke="#ecebe7" strokeWidth="5.2" strokeLinejoin="round"
            d="m8.5 12 7.5 12 5-8c1.8-2.9 4-3.5 7-3.5H31M16 24v13.6M21.5 35h10.3a5.5 5.5 0 0 0 0-11h-2.6a5.75 5.75 0 0 1 0-11.5" />
          <circle className="mark-node" cx="37" cy="12.5" r="3.25" fill="#ffb68a" />
        </svg>
        <span className="brand-copy">
          <span>{name}</span>
          <small>{profile.header[lang]}</small>
        </span>
      </a>
      <nav aria-label={ko ? '주요 메뉴' : 'Main navigation'}>
        <a
          className="ink-link"
          data-magnetic=""
          aria-current={current === 'featured' ? 'location' : undefined}
          href={jump('featured')}
        >
          <span>{ko ? '시연 영상' : 'Demos'}</span>
        </a>
        <a className="ink-link" data-magnetic="" href={jump('engineering')}
          aria-current={current === 'engineering' ? 'location' : undefined}>
          <span>{ko ? '구현' : 'Code'}</span>
        </a>
        <a
          className="ink-link"
          data-magnetic=""
          aria-current={current === 'projects' ? 'location' : undefined}
          href={jump('projects')}
        >
          <span>{ko ? '프로젝트' : 'Projects'}<span className="nav-count"> 16</span></span>
        </a>
        <a
          className="ink-link"
          data-magnetic=""
          aria-current={current === 'career' ? 'location' : undefined}
          href={jump('career')}
        >
          <span>{ko ? '연혁' : 'Career'}</span>
        </a>
        <External url={profile.github} lang={lang}>
          GitHub
        </External>
      </nav>
      <div className="language" aria-label={ko ? '언어 선택' : 'Language'}>
        {language('ko')}
        <span aria-hidden="true">/</span>
        {language('en')}
      </div>
    </header>
  )
}

function Questions({ lang, href }) {
  return (
    <section className="about wrap" id="questions">
      <div className="prompts">
        {profile.examples.map(({ id, copy }) => (
          <a
            key={id}
            id={'question-' + id}
            href={
              id === 'airnote'
                ? href('projects/airnote/', { from: 'questions' })
                : href('workshop/', { from: 'questions', module: 'retry' })
            }
          >
            <span>{copy[lang]}</span>
            <Arrow />
          </a>
        ))}
      </div>
      <div className="bio">
        <img
          className="bio-portrait"
          src={href('art/brand/yeonseok-full-body.webp')}
          alt={lang === 'ko' ? '정연석 캐릭터 전신' : 'Full-body illustration of Yeonseok Jeong’s character'}
          width="192"
          height="384"
          loading="lazy"
          decoding="async"
        />
        <p>
          {profile.bio[lang]} <strong>{profile.roleProof[lang]}</strong>
        </p>
      </div>
    </section>
  )
}

function Career({ lang, href }) {
  const ko = lang === 'ko'
  const chapter = useRef(null)
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      const rows = [...chapter.current.querySelectorAll('.year-row')]
      const restore = rows.map((row) => {
        gsap.fromTo(row.querySelector('.career-rule'), { scaleX: .16 }, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: row, start: 'clamp(top 96%)', end: 'clamp(top 61%)', scrub: .32 },
        })
        const number = gsap.timeline({
          scrollTrigger: { trigger: row, start: 'clamp(top 88%)', once: true },
        })
        return countTo(number, row.querySelector('[data-count-from]'))
      })
      return () => restore.forEach((finish) => finish())
    }, chapter)
    return () => media.revert()
  }, { scope: chapter })
  return (
    <section id="career" className="chapter wrap" ref={chapter}>
      <h2>{ko ? '연혁' : 'Career'}</h2>
      {career.map(({ period, title, copy, projectIds }) => (
        <article key={period} className="year-row">
          <i className="career-rule" aria-hidden="true" />
          <div className="date">
            <span className="sr-only">{period.slice(0, 4)}</span>
            <span aria-hidden="true" data-count-from={Number(period.slice(0, 4)) - 4}>{period.slice(0, 4)}</span>{period.slice(4)}
            {period.endsWith('–') && (ko ? '현재' : 'Present')}
          </div>
          <div>
            <h3>{title[lang]}</h3>
            <p>{copy[lang]}</p>
          </div>
          <div className="quick">
            {projectIds.map((id) => (
              <a
                className="ink-link"
                key={id}
                id={'career-' + id}
                href={href('projects/' + id + '/', { from: 'career' })}
              >
                {projectName(id, lang)}
                <Arrow />
              </a>
            ))}
          </div>
        </article>
      ))}
      <p className="degree">{degree[lang]}</p>
    </section>
  )
}

function Index({ lang, root, href, query, update, ready }) {
  const ko = lang === 'ko'
  const group = query.group || ''
  const count = projects.filter((p) => !group || p.group === group).length
  const label = group ? groups[group][lang] : ko ? '전체' : 'All'
  const entries = useRef(null)
  const previous = useRef(null)
  function filter(next) {
    if (matchMedia(motionQuery).matches) {
      previous.current = Flip.getState(entries.current.children)
    }
    update({ group: next })
  }
  useGSAP(() => {
    const state = previous.current
    previous.current = null
    if (state) {
      const media = gsap.matchMedia()
      media.add(motionQuery, () => {
        Flip.from(state, {
          duration: .43,
          ease: 'power3.inOut',
          absoluteOnLeave: true,
          onEnter: (nodes) => gsap.fromTo(nodes, { opacity: 0 }, { opacity: 1, duration: .28 }),
          onLeave: (nodes) => gsap.to(nodes, { opacity: 0, duration: .18 }),
        })
      }, entries)
      ScrollTrigger.refresh(true)
      return () => media.revert()
    }
    if (ready) ScrollTrigger.refresh(true)
  }, { dependencies: [group, ready], revertOnUpdate: true, scope: entries })
  return (
    <section className="chapter wrap" id="projects">
      <div className="index-header">
        <h2>{ko ? '프로젝트' : 'Projects'}</h2>
        <span aria-live="polite" aria-atomic="true">
          <span className="sr-only">{label} </span>
          {ko ? count + '개' : count + ' projects'}
        </span>
      </div>
      {ready && (
        <fieldset className="filters">
          <legend className="sr-only">{ko ? '분야 선택' : 'Filter by field'}</legend>
          {['', ...Object.keys(groups)].map((k) => (
            <label key={k}>
              <input
                type="radio"
                name="group"
                value={k}
                onChange={() => filter(k)}
                checked={group === k}
              />
              <span>{k ? groups[k][lang] : ko ? '전체' : 'All'}</span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="entries" ref={entries}>
        {projects.map((p, i) => (
          <div key={p.id} className={'entry-slot' + (group && group !== p.group ? ' filtered' : '')}
            data-flip-id={p.id} data-tilt="" inert={!!group && group !== p.group}>
            <article className="entry" data-group={p.group} data-tilt-surface="">
              <TiltLight />
              <span className="serial">{number(i + 1)}</span>
              <Preview id={p.id} root={root} href={href} />
              <div className="entry-name">
                {['facefit', 'airnote', 'ai-office', 'batmeori', 'goat', 'review', 'recommendations'].includes(p.id)
                  ? <span className="project-tier core">{ko ? '핵심 구현' : 'Core'}</span>
                  : ['jariso', 'market', 'districts', 'finance', 'electricity'].includes(p.id) &&
                    <span className="project-tier planning">{ko ? '기획·분석 아카이브' : 'Planning & Analysis'}</span>}
                <h3>
                  <a
                    id={'work-' + p.id}
                    href={href('projects/' + p.id + '/', { from: 'projects', group })}
                  >
                    {p.title[lang]}
                    <Arrow />
                  </a>
                </h3>
                <p>{p.teaser[lang]}</p>
              </div>
              <p className="role">{p.role[lang]}<span className="method">{p.method[lang]}</span></p>
              <span className="date">{p.period}</span>
            </article>
          </div>
        ))}
      </div>
    </section>
  )
}

function Credentials({ lang, href }) {
  const ko = lang === 'ko'
  const tools = new Map()
  for (const skill of background.skills) {
    if (!tools.has(skill.projectId)) tools.set(skill.projectId, [])
    tools.get(skill.projectId).push(skill)
  }
  return (
    <section className="chapter wrap" id="awards">
      <h2>{ko ? '수상과 기술' : 'Awards & skills'}</h2>
      <div className="records">
        <h3>{ko ? '프로젝트 수상' : 'Project awards'}</h3>
        <div>
          {awards.map(({ year, projectId: id, award, event }) => (
            <div className="award" key={id}>
              <span className="date">{year}</span>
              <div>
                <b>{award[lang]}</b>
                <p>{event[lang]}</p>
              </div>
              <a
                className="ink-link"
                id={'awards-' + id}
                href={href('projects/' + id + '/', { from: 'awards' })}
              >
                {projectName(id, lang)}
                <Arrow />
              </a>
            </div>
          ))}
        </div>
      </div>
      <div className="records">
        <h3>{ko ? '표창과 기타 수상' : 'Other honors'}</h3>
        <div>
          {background.honours.map((x) => (
            <p className="record" key={x.year}>
              <span className="date">{x.year}</span>
              {x[lang]}
            </p>
          ))}
        </div>
      </div>
      <div className="records" id="skills">
        <h3>{ko ? '기술과 활용 사례' : 'Tools in use'}</h3>
        <div>
          {Array.from(tools, ([id, skills]) => (
            <div className="tool" key={id}>
              <p>
                {skills.map((s) => s[lang]).join(' · ')}
                {id === 'electricity' && (ko ? ' (팀 모델 비교·발표)' : ' (team model comparison)')}
              </p>
              <a
                id={'skills-' + id}
                className="ink-link"
                href={href('projects/' + id + '/', { from: 'skills' })}
              >
                {projectName(id, lang)}
                <Arrow />
              </a>
            </div>
          ))}
        </div>
      </div>
      <details className="courses">
        <summary>{ko ? '교육과 자격' : 'Courses & credentials'}</summary>
        {background.courses.map((c) => (
          <p className="record" key={c.period}>
            <span className="date">{c.period}</span>
            {c[lang]}
          </p>
        ))}
        <p className="record">
          <span>{ko ? '자격' : 'Credentials'}</span>
          {background.certificates.map((c) => c[lang]).join(' · ')}
        </p>
      </details>
    </section>
  )
}

function Footer({ lang, href, page }) {
  const ko = lang === 'ko'
  return (
    <footer id="contact">
      <div className="wrap">
        <a className="foot-brand" href={page === 'home' ? '#top' : href('')}>
          <Mark />
          {ko ? profile.name : 'Yeonseok Jeong'}
        </a>
        <div className="foot-links">
          <External url={profile.github} lang={lang}>
            {ko ? 'GitHub 프로필 보기' : 'View GitHub profile'}
          </External>
          <a className="ink-link" href="mailto:dusehfl011@naver.com">dusehfl011@naver.com</a>
          <External url="https://www.linkedin.com/in/%EC%97%B0%EC%84%9D-%EC%A0%95-358842393/" lang={lang}>LinkedIn</External>
          <a className="ink-link" href="#top">
            {ko ? '맨 위로' : 'Back to top'}
            <Arrow up />
          </a>
        </div>
      </div>
    </footer>
  )
}

export default function App({ Project, page: initialPage, id, lang, root: initialRoot }) {
  const [page, setPage] = useState(initialPage)
  const [flight, setFlight] = useState(null)
  const rootUrl = useRef(null)
  const restoring = useRef(false)
  const root = page === initialPage ? initialRoot : rootUrl.current
  const project = projectMap[id]
  const [state, setState] = useState({ ready: false, query: {}, anchor: '', online: false })
  const { query, ready, anchor, online } = state
  const href = links({ root, lang, page }, online)
  useEffect(() => {
    if (initialPage !== 'workshop' || location.protocol !== 'file:') return
    try {
      const key = 'portfolio-cover'
      const box = JSON.parse(sessionStorage.getItem(key))
      sessionStorage.removeItem(key)
      if (box?.to === location.href && box.screen === innerWidth && Date.now() - box.time < 5000 &&
          performance.getEntriesByType('navigation')[0]?.type === 'navigate' &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches) setFlight(box)
    } catch { /* Static files can be opened with storage disabled. */ }
  }, [initialPage])
  function readLocation() {
    const [hash, localSearch] = location.hash.slice(1).split('?')
    const query = selections(
      { page, project },
      Object.fromEntries(new URLSearchParams(localSearch ?? location.search)),
    )
    const anchor = document.getElementById(hash) ? hash : ''
    if (anchor.startsWith('work-') && query.group && projectMap[anchor.slice(5)]?.group !== query.group)
      delete query.group
    // Unpublished builds use explicit files, including on a running static preview
    // whose directory index may predate the newest project pages.
    const online = location.protocol !== 'file:' && !!document.querySelector('meta[property="og:url"]')
    setState({ ready: true, query, anchor, online })
  }
  useEffect(() => {
    readLocation()
    function remember(event) {
      const link = event.target.closest('a[id]')
      if (link && !event.defaultPrevented && !event.button && !event.metaKey &&
          !event.ctrlKey && !event.altKey && !event.shiftKey)
        history.replaceState({ ...history.state, focus: link.id, scrollY: window.scrollY }, '')
    }
    function restoreFocus(event) {
      if (event.persisted && history.state?.focus)
        document.getElementById(history.state.focus)?.focus({ preventScroll: true })
    }
    document.addEventListener('click', remember)
    function onPop() {
      if (initialPage === 'home') {
        restoring.current = (history.state?.portfolioPage || 'home') !== page
        setFlight(null)
        setPage(history.state?.portfolioPage === 'workshop' ? 'workshop' : 'home')
      }
      readLocation()
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', readLocation)
    window.addEventListener('pageshow', restoreFocus)
    return () => {
      document.removeEventListener('click', remember)
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('hashchange', readLocation)
      window.removeEventListener('pageshow', restoreFocus)
    }
  }, [page])
  useEffect(() => {
    if (initialPage !== 'home') return
    document.body.dataset.page = page
    document.title = page === 'workshop'
      ? (lang === 'ko' ? '자동화 작업실' : 'Automation workshop') + ' — ' + (lang === 'ko' ? profile.name : 'Yeonseok Jeong')
      : (lang === 'ko' ? profile.name : 'Yeonseok Jeong') + ' — ' + profile.header[lang]
  }, [page, lang, initialPage])
  useEffect(() => {
    if (!ready) return
    if (restoring.current) {
      const frame = requestAnimationFrame(() => {
        restoring.current = false
        if (page === 'home' && history.state?.focus) {
          window.scrollTo(0, history.state.scrollY || 0)
          document.getElementById(history.state.focus)?.focus({ preventScroll: true })
        } else if (page === 'workshop') {
          document.querySelector('main h1')?.focus({ preventScroll: true })
        }
      })
      return () => cancelAnimationFrame(frame)
    }
    if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
      if (document.activeElement === document.body) {
        const saved = history.state?.focus && document.getElementById(history.state.focus)
        const heading = page !== 'home' && query.from ? document.querySelector('main h1') : null
        const destination = saved ?? heading
        destination?.focus({ preventScroll: true })
      }
      return
    }
    const target = document.getElementById(anchor)
    if (!target) {
      if (page !== 'home' && query.from && document.activeElement === document.body)
        document.querySelector('main h1')?.focus({ preventScroll: true })
      return
    }
    const place = () => {
      if (document.activeElement !== document.body && document.activeElement !== target) return
      target.scrollIntoView({ block: anchor.startsWith('cover-') ? 'center' : 'start' })
      target.focus({ preventScroll: true })
    }
    const frame = requestAnimationFrame(place)
    return () => cancelAnimationFrame(frame)
  }, [ready, anchor, page, query.from])
  function update(changes) {
    const next = selections({ page, project }, { ...query, ...changes })
    if (changes.condition === 'unknown') delete next.condition
    let hash = anchor
    if ('group' in changes && anchor.startsWith('work-')) hash = 'projects'
    if ('engine' in changes && anchor.startsWith('engine-')) hash = 'engineering'
    const url = location.pathname + suffix(next, hash)
    try {
      history.replaceState(history.state, '', url)
    } catch (e) {
      if (location.protocol !== 'file:') throw e
      history.replaceState(history.state, '', '#' + hash + suffix(next))
    }
    setState({ ...state, query: next, anchor: hash })
  }
  function openWorkshop(event, box) {
    const link = event.currentTarget
    // Chromium prevents history.pushState from changing the path of a file URL.
    if (location.protocol === 'file:') {
      try {
        sessionStorage.setItem('portfolio-cover', JSON.stringify({
          ...box, to: link.href, screen: innerWidth, time: Date.now()
        }))
      } catch { /* Follow the regular file link. */ }
      return
    }
    event.preventDefault()
    const url = link.href
    runCurtain(() => {
      try {
        rootUrl.current = new URL(initialRoot, location.href).href
        // A stale section fragment would scroll the restored page past the focused cover.
        history.replaceState(
          { ...history.state, portfolioPage: 'home', focus: link.id, scrollY: window.scrollY },
          '',
          location.pathname + location.search,
        )
        history.pushState({ portfolioPage: 'workshop' }, '', url)
      } catch {
        location.assign(url)
        return
      }
      setFlight(matchMedia(motionQuery).matches ? box : null)
      setPage('workshop')
      window.scrollTo(0, 0)
    }, true)
  }
  const props = { lang, root, href, query, update, ready }
  return (
    <>
      <a className="skip" href="#main">
        {lang === 'ko' ? '본문으로 건너뛰기' : 'Skip to content'}
      </a>
      <Header {...{ lang, href, page, id, anchor, query }} />
      <main tabIndex={-1} id="main">
        {page === 'home' && (
          <>
            <Archive {...props} openWorkshop={openWorkshop} />
            <Screenings {...props} />
            <Engineering {...props} />
            <Questions {...props} />
            <Showcase {...props} />
            <Index {...props} />
            <Career {...props} />
            <Credentials {...props} />
          </>
        )}
        {page === 'workshop' && (
          <>
            <Workshop {...props} />
            <ArchiveTransition href={href} from={flight} onDone={() => setFlight(null)} />
          </>
        )}
        {page === 'project' && <Project {...props} project={project} />}
        {page === 'error' && (
          <section className="missing wrap">
            <span className="date">404</span>
            <h1>이 주소에서 프로젝트를 찾을 수 없습니다.</h1>
            <p lang="en">We couldn’t find that project.</p>
            <a className="text-action" href={href('', {}, 'projects')}>
              프로젝트 목록으로
              <Arrow />
            </a>
            <a className="text-action" href={href('', {}, 'projects', 'en')} lang="en">
              View all projects
              <Arrow />
            </a>
          </section>
        )}
      </main>
      <Footer {...{ lang, href, page }} />
      <Pointer page={page} />
      <div className="route-curtain" aria-hidden="true" hidden><i /><i /></div>
    </>
  )
}
