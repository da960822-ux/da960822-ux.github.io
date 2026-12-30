import React, { useEffect, useRef, useState } from 'react'
import './site.css'
import Archive, { ArchiveTransition } from './Archive.jsx'
import Workshop from './Workshop.jsx'
import Engineering from './Engineering.jsx'
import Screenings, { Preview, Showcase } from './Screenings.jsx'
import { gsap, useGSAP, Flip, ScrollTrigger, motionQuery, countTo } from './motion.js'
import { Pointer, useMastMotion } from './Motion.jsx'
import './print.css'
import { selections, suffix, links, inGroup, workshopAnchorModule, hasLegacyWorkshopChoice } from './routes.mjs'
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
  const jump = (target) => (page === 'home' ? '#' + target : href('', {}, target))
  const [current, setCurrent] = useState('')
  const swap = href(nextPage, query, page === 'project' ? current : anchor, next)
  useEffect(() => {
    if (page !== 'home' && page !== 'project') {
      setCurrent('')
      return
    }
    const sections = Array.from(document.querySelectorAll(
      page === 'project' ? 'main [id][tabindex="-1"]' : 'main > section[id]',
    ))
    function watch() {
      // On short screens, demo anchors can land 110px below the sticky mast.
      const guide = page === 'project' ? Math.max(innerHeight * .3, header.current.offsetHeight + 112) : innerHeight * .3
      const active = sections.filter((s) => s.getBoundingClientRect().top <= guide).at(-1)
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
        const last = page === 'project' && location.hash !== '#contact' ? sections.at(-1)?.id : 'contact'
        setCurrent(last)
      } else setCurrent(active?.id)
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
    <header className="mast" ref={header}>
      <div className="mast-progress" aria-hidden="true"><i /></div>
      <a
        className="brand"
        href={page === 'home' ? '#top' : href('')}
        aria-label={ko ? `${name} 홈으로` : `${name} · Home`}
      >
        <Mark />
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
        <a className="ink-link" data-magnetic="" href={href('workshop/')}
          aria-current={page === 'workshop' ? 'page' : undefined}>
          <span>{ko ? '작업실' : 'Workshop'}</span>
        </a>
        <a className="ink-link" data-magnetic="" href="#contact"
          aria-current={current === 'contact' ? 'location' : undefined}>
          <span>{ko ? '연락처' : 'Contact'}</span>
        </a>
        <External url={profile.github} lang={lang} magnetic>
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
                : href('workshop/', { from: 'questions', module: 'retry', scenario: 'recheck' })
            }
          >
            <span>{copy[lang]}</span>
            <Arrow />
          </a>
        ))}
      </div>
      <div className="bio">
        <figure className="bio-card">
          <figcaption lang="en">ARCHIVE ID · YS</figcaption>
          <img
            className="bio-portrait"
            src={href('art/brand/yeonseok-full-body.webp')}
            alt={lang === 'ko' ? '정연석 캐릭터 전신' : 'Full-body illustration of Yeonseok Jeong’s character'}
            width="192"
            height="384"
            loading="lazy"
            decoding="async"
          />
        </figure>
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
  const kinds = {
    work: ['실무 경력', 'Work'],
    project: ['수상 프로젝트', 'Awarded'],
    release: ['출시', 'Shipped'],
    training: ['교육', 'Training'],
  }
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      chapter.current.querySelectorAll('.year-row').forEach((row) => {
        gsap.fromTo(row.querySelector('.career-rule'), { scaleX: .16 }, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: row, start: 'clamp(top 96%)', end: 'clamp(top 61%)', scrub: .32 },
        })
      })
    }, chapter)
    return () => media.revert()
  }, { scope: chapter })
  return (
    <section id="career" className="chapter wrap" ref={chapter}>
      <h2>{ko ? '연혁' : 'Career'}</h2>
      {career.map(({ period, kind, title, copy, projectIds }) => (
        <article key={period} className="year-row">
          <i className="career-rule" aria-hidden="true" />
          <div className="date">
            {period}
            {period.endsWith('–') && (ko ? '현재' : 'Present')}
            <span className="career-kind">{kinds[kind][ko ? 0 : 1]}</span>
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
  const count = projects.filter((p) => inGroup(p, group)).length
  const coreCount = projects.filter((p) => p.tier === 'core').length
  const awardMap = new Map(awards.map(({ projectId, award }) => [projectId, award]))
  const filters = {
    '': ko ? '전체' : 'All',
    core: ko ? '핵심 구현 ' + coreCount : 'Core ' + coreCount,
    ...Object.fromEntries(Object.entries(groups).map(([id, labels]) => [id, labels[lang]])),
  }
  const entries = useRef(null)
  const previous = useRef(null)
  const counter = useRef(null)
  const initialCount = useRef(count)
  const lastCount = useRef(count)
  function filter(next) {
    if (matchMedia(motionQuery).matches) {
      // Finish the previous layout before Flip snapshots temporary row dimensions.
      Flip.killFlipsOf(entries.current.children)
      previous.current = Flip.getState(entries.current.children)
    }
    update({ group: next })
  }
  useGSAP(() => {
    const state = previous.current
    previous.current = null
    const fromCount = lastCount.current
    lastCount.current = count
    counter.current.textContent = count
    if (state || fromCount !== count) {
      const media = gsap.matchMedia()
      media.add(motionQuery, () => {
        if (state) Flip.from(state, {
          duration: .43,
          stagger: .022,
          ease: 'power3.inOut',
          absoluteOnLeave: true,
          prune: true,
          onEnter: (nodes) => gsap.fromTo(nodes, { opacity: 0 }, { opacity: 1, duration: .28 }),
          onLeave: (nodes) => gsap.to(nodes, { opacity: 0, duration: .18 }),
        })
        if (fromCount !== count) {
          const node = counter.current
          node.dataset.countFrom = fromCount
          const finish = countTo(gsap.timeline(), node)
          node.textContent = fromCount
          return finish
        }
      }, entries)
      ScrollTrigger.refresh(true)
      return () => media.revert()
    }
    if (ready) ScrollTrigger.refresh(true)
  }, { dependencies: [group, count, ready], revertOnUpdate: true, scope: entries })
  const total = ko ? count + '개' : count + ' projects'
  return (
    <section className="chapter wrap" id="projects">
      <div className="index-header">
        <h2>{ko ? '프로젝트' : 'Projects'}</h2>
        <span>
          <span className="sr-only" role="status" aria-atomic="true">{filters[group]} · {total}</span>
          <span aria-hidden="true"><span className="index-count" ref={counter}>{initialCount.current}</span>{ko ? '개' : ' projects'}</span>
        </span>
      </div>
      {ready && (
        <fieldset className="filters">
          <legend className="sr-only">{ko ? '분야 선택' : 'Filter by field'}</legend>
          {Object.entries(filters).map(([k, label]) => (
            <label key={k}>
              <input
                type="radio"
                name="group"
                value={k}
                onChange={() => filter(k)}
                checked={group === k}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="entries" ref={entries}>
        {projects.map((p, i) => (
          <div key={p.id} className={'entry-slot' + (inGroup(p, group) ? '' : ' filtered')}
            data-flip-id={p.id} inert={!inGroup(p, group)}>
            <article className="entry" data-group={p.group}>
              <span className="serial">{number(i + 1)}</span>
              <Preview id={p.id} root={root} href={href} />
              <div className="entry-name">
                <div className="entry-badges">
                  <span className={`project-tier ${p.tier}`}>
                    {p.tier === 'core' ? (ko ? '핵심 구현' : 'Core') : (ko ? '기획·분석 아카이브' : 'Archive')}
                  </span>
                  {['review', 'recommendations'].includes(p.id) && <span className="project-tier prod">{ko ? '실무 구축' : 'Production'}</span>}
                  {awardMap.has(p.id) && <span className="project-tier award">{awardMap.get(p.id)[lang]}</span>}
                </div>
                <h3>
                  <a
                    id={'work-' + p.id}
                    href={href('projects/' + p.id + '/', { from: 'projects', group })}
                  >
                    <span className="entry-title">{p.title[lang]} <Arrow /></span>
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
                href={href('projects/' + id + '/', { from: 'skills' }, id === 'review' ? 'execution-scope' : undefined)}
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

function ContactEmail({ ko }) {
  const email = 'dusehfl011@naver.com'
  const [status, setStatus] = useState('')
  const [available, setAvailable] = useState(false)
  const timer = useRef()
  const latest = useRef(0)
  useEffect(() => {
    setAvailable(!!navigator.clipboard?.writeText)
    return () => {
      latest.current++
      clearTimeout(timer.current)
    }
  }, [])
  async function copy() {
    const request = ++latest.current
    clearTimeout(timer.current)
    let result
    try {
      await navigator.clipboard.writeText(email)
      result = ko ? '복사 완료' : 'Copied'
    } catch {
      result = ko ? '주소를 직접 복사해 주세요' : 'Select the address to copy'
    }
    if (request !== latest.current) return
    setStatus(result)
    timer.current = setTimeout(() => setStatus(''), 2600)
  }
  return <span className="contact-email">
    <a className="ink-link" href={'mailto:' + email}>{email}</a>
    {available && <button type="button" onClick={copy} aria-label={ko ? '이메일 주소 복사' : 'Copy email address'}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="7" y="6" width="10" height="12" rx="2" /><path d="M4 14H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1" />
      </svg>
    </button>}
    <span role="status">{status}</span>
  </span>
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
          <ContactEmail ko={ko} />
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
    const raw = Object.fromEntries(new URLSearchParams(localSearch ?? location.search))
    const workshopModule = page === 'workshop' ? workshopAnchorModule(hash) : undefined
    const context = { page, project }
    const query = selections(context, raw)
    if (workshopModule && !query.module) Object.assign(query, selections(context, { ...raw, module: workshopModule }))
    const anchor = workshopModule ? 'work-' + query.module : document.getElementById(hash) ? hash : ''
    if (anchor.startsWith('work-') && query.group && !inGroup(projectMap[anchor.slice(5)], query.group))
      delete query.group
    const migrated = hasLegacyWorkshopChoice(raw, query)
    if (migrated || (project?.id === 'review' && raw.lab && query.labCase))
      replaceLocation(query, anchor)
    // Unpublished builds use explicit files, including on a running static preview
    // whose directory index may predate the newest project pages.
    const online = location.protocol !== 'file:' && !!document.querySelector('meta[property="og:url"]')
    setState({ ready: true, query, anchor, online, legacyWorkshop: page === 'workshop' && migrated })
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
    let previousHash = location.hash
    let focusFrame
    function onPop() {
      if (initialPage === 'home') {
        // Native fragment navigation creates a history entry without the folder state.
        const destination = history.state?.portfolioPage ??
          (location.pathname.endsWith('/workshop/') || location.pathname.endsWith('/workshop/index.html') ? 'workshop' : 'home')
        restoring.current = destination !== page
        setFlight(null)
        setPage(destination)
      }
      if (page === 'project') {
        const from = previousHash
        previousHash = location.hash
        cancelAnimationFrame(focusFrame)
        focusFrame = requestAnimationFrame(() => {
          // History restores the viewport, but can leave keyboard focus in the previous section.
          const visible = node => {
            const rect = node.getBoundingClientRect()
            return rect.bottom > 0 && rect.top < innerHeight
          }
          if (document.activeElement !== document.body && visible(document.activeElement)) return
          const source = Array.from(document.querySelectorAll('main a[href^="#"]'))
            .find(link => link.hash === from && visible(link))
          const target = document.querySelector(':target')
          let destination = source || target
          if (destination && !visible(destination)) {
            const controls = destination.closest('section')?.querySelectorAll('a, button, input, summary')
            destination = Array.from(controls || []).find(visible)
          }
          destination?.focus({ preventScroll: true })
        })
      }
      readLocation()
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', readLocation)
    window.addEventListener('pageshow', restoreFocus)
    return () => {
      cancelAnimationFrame(focusFrame)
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
  function replaceLocation(next, hash) {
    try {
      history.replaceState(history.state, '', location.pathname + suffix(next, hash))
    } catch (e) {
      if (location.protocol !== 'file:') throw e
      history.replaceState(history.state, '', '#' + hash + (suffix(next) || '?'))
    }
  }
  function update(changes, destination) {
    const next = selections({ page, project }, { ...query, ...changes })
    if (changes.condition === 'unknown') delete next.condition
    let hash = destination ?? anchor
    if ('group' in changes && anchor.startsWith('work-')) hash = 'projects'
    if ('engine' in changes && anchor.startsWith('engine-') && anchor !== 'engine-review') hash = 'engineering'
    if (page === 'workshop' && workshopAnchorModule(hash) && next.module) hash = 'work-' + next.module
    replaceLocation(next, hash)
    setState({ ...state, query: next, anchor: hash, legacyWorkshop: false })
  }
  function openWorkshop(event, box) {
    const link = event.currentTarget
    // Chromium prevents history.pushState from changing the path of a file URL.
    if (location.protocol === 'file:') {
      if (!matchMedia(motionQuery).matches) return
      try {
        sessionStorage.setItem('portfolio-cover', JSON.stringify({
          ...box, to: link.href, screen: innerWidth, time: Date.now()
        }))
      } catch { /* Follow the regular file link. */ }
      return
    }
    event.preventDefault()
    const url = link.href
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
    window.scrollTo(0, 0)
    const query = selections({ page: 'workshop' }, Object.fromEntries(new URL(url).searchParams))
    setState({ ...state, ready: true, query, anchor: '' })
    setFlight(matchMedia(motionQuery).matches ? box : null)
    setPage('workshop')
  }
  const props = { lang, root, href, query, update, ready }
  return (
    <>
      <div id="top" aria-hidden="true" />
      <a className="skip" href="#main">
        {lang === 'ko' ? '본문으로 건너뛰기' : 'Skip to content'}
      </a>
      <Header {...{ lang, href, page, id, anchor, query }} />
      <main tabIndex={-1} id="main">
        {page === 'home' && (
          <>
            <Archive {...props} openWorkshop={openWorkshop} />
            <Screenings {...props} />
            <Questions {...props} />
            <Index {...props} />
            <Engineering {...props} />
            <Showcase {...props} />
            <Career {...props} />
            <Credentials {...props} />
          </>
        )}
        {page === 'workshop' && (
          <>
            <Workshop {...props} legacyWorkshop={state.legacyWorkshop} />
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
    </>
  )
}
