import React, { useEffect, useRef, useState } from 'react'
import './site.css'
import Archive, { ArchiveTransition } from './Archive.jsx'
import Engineering from './Engineering.jsx'
import { trials } from './Trials.jsx'
import Screenings, { Preview, Showcase } from './Screenings.jsx'
import { gsap, useGSAP, Flip, ScrollTrigger, motionQuery, countTo } from './motion.js'
import { Pointer, useMastMotion } from './Motion.jsx'
import './print.css'
import { selections, suffix, links, inGroup, workshopAnchorModule, hasLegacyWorkshopChoice } from './routes.mjs'
import data from './data/portfolio.json' with { type: 'json' }
import background from './data/background.json' with { type: 'json' }
import { Mark, Arrow, External, number, projectMap, projectName, ReviewResults } from './shared.jsx'

const { profile, career, groups, projects, awards, degree } = data

function Header({ lang, href, page, id, anchor, query }) {
  const header = useRef(null)
  useMastMotion(header, page)
  const ko = lang === 'ko'
  const name = ko ? profile.name : 'Yeonseok Jeong'
  const next = ko ? 'en' : 'ko'
  const trial = page === 'project' && trials.find(item => item.id === id)
  const nextPage = id ? 'projects/' + id + '/' : ''
  const jump = (target) => (page === 'home' ? '#' + target : href('', {}, target))
  const [current, setCurrent] = useState('')
  const hash = page === 'project' ? current : anchor
  const swap = href(nextPage, query, hash, next)
  useEffect(() => {
    if (page !== 'home' && page !== 'project') {
      setCurrent('')
      return
    }
    const sections = Array.from(document.querySelectorAll(
      page === 'project' ? 'main [id][tabindex="-1"]' : 'main > section[id], .career-overview > section[id]',
    ))
    function watch() {
      // On short screens, demo anchors can land 110px below the sticky mast.
      const guide = page === 'project' ? Math.max(innerHeight * .3, header.current.offsetHeight + 112) : innerHeight * .3
      const visible = id === 'review' ? sections.filter(s => s.isConnected && s.getClientRects().length) : sections
      const active = visible.filter(s => s.getBoundingClientRect().top <=
        (s.classList.contains('ws-demo') ? Math.max(guide, 330) : guide)).at(-1)
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
        const last = page === 'project' && location.hash !== '#contact' ? visible.at(-1)?.id : 'contact'
        setCurrent(last)
      } else setCurrent(active?.id)
    }
    watch()
    window.addEventListener('scroll', watch, { passive: true })
    return () => window.removeEventListener('scroll', watch)
  }, [page, id, query.module, anchor])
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
          aria-current={['career', 'awards'].includes(current) ? 'location' : undefined}
          href={jump('career')}
        >
          <span>{ko ? '경력·수상' : 'Career'}</span>
        </a>
        <a
          className="ink-link"
          data-magnetic=""
          aria-current={current === 'projects' ? 'location' : undefined}
          href={page === 'home' && query.group && query.group !== 'highlights' ? href('', {}, 'projects') : jump('projects')}
        >
          <span>{ko ? '대표 프로젝트 4개' : 'Top 4 projects'}</span>
        </a>
        <a
          className="ink-link"
          data-magnetic=""
          aria-current={current === 'featured' ? 'location' : undefined}
          href={jump('featured')}
        >
          <span>{ko ? '시연 영상' : 'Demos'}</span>
        </a>
        <a className="ink-link" data-magnetic="" href={trial ? '#' + trial.target : jump('engineering')}
          aria-current={current === (trial?.target || 'engineering') ? 'location' : undefined}>
          <span>{trial ? (ko ? '개별 체험' : 'Try this') : (ko ? '기술 체험' : 'Try it')}</span>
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
                : href('projects/review/', { from: 'questions', module: 'retry', scenario: 'recheck' }, 'work-retry')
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
      const link = chapter.current.querySelector('.impact-link')
      gsap.from(link, {
        scaleX: 0, duration: .65, ease: 'power3.out',
        scrollTrigger: { trigger: link, start: 'top 94%', once: true },
      })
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
    <section id="career" className="chapter" ref={chapter}>
      <h2>{ko ? '경력과 활동' : 'Experience'}</h2>
      {career.map(({ period, kind, title, copy, projectIds, roles }) => (
        <article key={period} className="year-row">
          <i className="career-rule" aria-hidden="true" />
          <div className="date">
            {period}
            {period.endsWith('–') && (ko ? '현재' : 'Present')}
            <span className="career-kind">{kinds[kind][ko ? 0 : 1]}</span>
          </div>
          <div>
            <h3>{title[lang]}</h3>
            {roles ? roles.map(({ id, role, ...description }) => (
              <div className="career-role" key={id}>
                <a className="ink-link" id={'career-' + id} href={href('projects/' + id + '/', { from: 'career' })}>
                  {projectName(id, lang)} <Arrow />
                </a>
                <b>{role}</b>
                <p>{description[lang]}</p>
              </div>
            )) : <p>{copy[lang]}</p>}
            {kind === 'work' && <ReviewResults lang={lang} featured />}
          </div>
          {!roles && <div className="quick">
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
          </div>}
        </article>
      ))}
    </section>
  )
}

function Index({ lang, root, href, query, update, ready, watch }) {
  const ko = lang === 'ko'
  const group = query.group || (ready ? 'highlights' : 'all')
  const count = projects.filter((p) => inGroup(p, group)).length
  const coreCount = projects.filter((p) => p.tier === 'core').length
  const awardMap = new Map(awards.map(({ projectId, award }) => [projectId, award]))
  const filters = {
    highlights: ko ? '대표 4' : 'Featured 4',
    core: ko ? '주요 ' + coreCount : 'Selected ' + coreCount,
    all: ko ? '전체 ' + projects.length : 'All ' + projects.length,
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
              <Preview id={p.id} {...{ root, href, lang, group, watch }} />
              <div className="entry-name">
                <div className="entry-badges">
                  <span className={`project-tier ${p.tier}`}>
                    {i < 4 ? (ko ? '대표 프로젝트' : 'Featured') : p.tier === 'core' ? (ko ? '주요 프로젝트' : 'Selected') : (ko ? '기획·분석 아카이브' : 'Archive')}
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
              <div className="entry-end">
                <span className="date">{p.period}</span>
                {trials.find(item => item.id === p.id) && <a className="entry-try" id={'try-' + p.id}
                  href={href('projects/' + p.id + '/', { from: 'projects', group, via: 'trial' }, trials.find(item => item.id === p.id).target)}
                  aria-label={projectName(p.id, lang) + (ko ? ' 기술 체험' : ' interactive demo')}>
                  {ko ? '기술 체험' : 'Try it'} <Arrow />
                </a>}
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  )
}

function Awards({ lang, href }) {
  const ko = lang === 'ko'
  return (
    <section className="chapter" id="awards">
      <h2>{ko ? '수상 내역' : 'Awards'}</h2>
      <div className="records">
        <h3>{ko ? '프로젝트 수상 ' + awards.length + '건' : awards.length + ' project awards'}</h3>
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
    <section className="chapter wrap" id="credentials">
      <h2>{ko ? '기술과 교육' : 'Skills & education'}</h2>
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
      <p className="degree">{degree[lang]}</p>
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

export default function App({ Project, page, id, lang, root }) {
  const [examplesOpen, setExamplesOpen] = useState(false)
  const placed = useRef(false)
  const [flight, setFlight] = useState(null)
  const project = projectMap[id]
  const [state, setState] = useState({ ready: false, query: {}, anchor: '', online: false })
  const { query, ready, anchor, online } = state
  const href = links({ root, lang, page }, online)
  useEffect(() => {
    if (id !== 'review') return
    try {
      const key = 'portfolio-cover'
      const box = JSON.parse(sessionStorage.getItem(key))
      sessionStorage.removeItem(key)
      if (box?.to === location.href && box.screen === innerWidth && Date.now() - box.time < 5000 &&
          performance.getEntriesByType('navigation')[0]?.type === 'navigate' &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches) setFlight(box)
    } catch { /* Static files can be opened with storage disabled. */ }
  }, [id])
  function readLocation() {
    const [fragment, localSearch] = location.hash.slice(1).split('?')
    const aliases = {
      'review-workshop': 'system-atlas', 'review-improve': 'selector-repair',
      'related-review': 'lab', 'related-monitoring': 'monitoring',
    }
    const hash = id === 'review' && Object.hasOwn(aliases, fragment) ? aliases[fragment] : fragment
    const raw = Object.fromEntries(new URLSearchParams(localSearch ?? location.search))
    const workshopModule = id === 'review' ? workshopAnchorModule(hash) : undefined
    const context = { page, project }
    const query = selections(context, raw)
    if (workshopModule && !query.module) Object.assign(query, selections(context, { ...raw, module: workshopModule }))
    const anchor = workshopModule ? 'work-' + query.module
      : document.getElementById(hash) ? hash
      : id === 'review' && query.module ? 'work-' + query.module : ''
    if (page === 'home' && anchor.startsWith('engine-')) {
      Object.assign(query, selections(context, { engine: anchor.slice(7) }))
      if (anchor === 'engine-review') delete query.engine
    }
    if (page === 'home' && anchor.startsWith('work-')) {
      const target = projectMap[anchor.slice(5)]
      if (target && !inGroup(target, query.group || 'highlights'))
        query.group = target.tier === 'core' ? 'core' : 'all'
    }
    const migrated = hasLegacyWorkshopChoice(raw, query)
    if (migrated || (project?.id === 'review' && raw.lab && query.labCase))
      replaceLocation(query, anchor)
    // Unpublished builds use explicit files, including on a running static preview
    // whose directory index may predate the newest project pages.
    const online = location.protocol !== 'file:' && !!document.querySelector('meta[property="og:url"]')
    setState({ ready: true, query, anchor, online, legacyWorkshop: id === 'review' && migrated })
  }
  useEffect(() => {
    readLocation()
    function remember(event) {
      const link = event.target.closest('a[id]')
      if (link && !event.defaultPrevented && !event.button && !event.metaKey &&
          !event.ctrlKey && !event.altKey && !event.shiftKey) {
        const focus = link.dataset.return || link.id
        // A second trip from the archive must not restore the previous folder's hash.
        const origin = focus.startsWith('cover-') || focus === 'intro-workshop'
        history.replaceState({ ...history.state, focus, scrollY: window.scrollY }, '', origin ? '#' + focus : undefined)
      }
    }
    function restoreFocus(event) {
      if (event.persisted && history.state?.focus)
        document.getElementById(history.state.focus)?.focus({ preventScroll: true })
    }
    document.addEventListener('click', remember)
    let previousHash = location.hash
    let focusFrame
    function onPop() {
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
    if (!ready) return
    if (page === 'project') window.dispatchEvent(new Event('portfolio:route'))
    const restored = !placed.current && performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
    placed.current = true
    const target = document.getElementById(anchor)
    const chapter = target?.closest('details.review-chapter, details.more-examples, details.engineering-more')
    if (chapter && !chapter.open) chapter.open = true
    const prior = restored ? document.getElementById(history.state?.focus) : null
    if (prior?.closest('.entry') && Number.isFinite(history.state.scrollY)) {
      window.scrollTo({ top: history.state.scrollY, behavior: 'instant' })
      prior.focus({ preventScroll: true })
      prior.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      return
    }
    if (restored && !target) {
      if (document.activeElement === document.body) {
        const saved = history.state?.focus && document.getElementById(history.state.focus)
        const heading = page !== 'home' && query.from ? document.querySelector('main h1') : null
        const destination = saved ?? heading
        destination?.focus({ preventScroll: true })
      }
      return
    }
    if (!target) {
      if (page !== 'home' && query.from && document.activeElement === document.body)
        document.querySelector('main h1')?.focus({ preventScroll: true })
      return
    }
    const place = () => {
      const fromIntro = anchor.startsWith('featured-') && document.activeElement.matches('.ar-show')
      if (!chapter && !fromIntro && document.activeElement !== document.body && document.activeElement !== target) return
      if (anchor.startsWith('cover-') || anchor.startsWith('intro-')) {
        document.getElementById('archive').scrollIntoView({ block: 'start' })
      } else if (target.closest('.career-role')) {
        target.closest('.year-row').scrollIntoView({ block: 'start' })
      } else if (target.closest('.entry') && query.group === 'highlights') {
        const list = document.getElementById('projects')
        const fits = list.offsetHeight + document.querySelector('.mast').offsetHeight <= innerHeight
        if (fits) list.scrollIntoView({ block: 'start' })
        else target.closest('.entry').scrollIntoView({ block: 'center' })
      } else if (anchor.startsWith('engine-') && !chapter) {
        document.getElementById('engineering').scrollIntoView({ block: 'start' })
      } else {
        target.scrollIntoView({ block: 'start' })
      }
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
    if ('group' in changes && /^(work|try|preview)-/.test(anchor)) hash = 'projects'
    if ('engine' in changes && anchor.startsWith('engine-')) hash = 'engineering'
    if (id === 'review' && next.module && ('module' in changes || 'skill' in changes || 'scenario' in changes) && !destination)
      hash = 'work-' + next.module
    replaceLocation(next, hash)
    setState({ ...state, query: next, anchor: hash, legacyWorkshop: false })
  }
  function openWorkshop(event, box) {
    const link = event.currentTarget
    if (!matchMedia(motionQuery).matches) return
    try {
      sessionStorage.setItem('portfolio-cover', JSON.stringify({
        ...box, to: link.href, screen: innerWidth, time: Date.now()
      }))
    } catch { /* The link still works if storage is disabled. */ }
  }
  const [screening, setScreening] = useState(null)
  function watch(event, id, group, archive = false) {
    if (event.button || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey ||
        !window.HTMLDialogElement?.prototype.showModal) return
    event.preventDefault()
    setScreening({ id, group, archive })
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
            <Archive {...props} openWorkshop={openWorkshop} watch={watch} />
            <div className="career-overview wrap">
              <Career {...props} />
              <Awards {...props} />
            </div>
            <Index {...props} watch={watch} />
            <Screenings {...props} watch={watch} screening={screening} close={() => setScreening(null)} />
            <Engineering {...props} />
            <details className="more-examples" onToggle={event => {
              setExamplesOpen(event.currentTarget.open)
              ScrollTrigger.refresh(true)
            }}>
              <summary className="wrap">
                <span>{lang === 'ko' ? '세 가지 구현 사례 더 보기' : 'Three more implementation examples'}</span>
                <span>{lang === 'ko' ? '검수 기준 · AI 추천 비교 · 작업 영상 매칭' : 'Review rules · AI recommendations · Video matching'}</span>
                <b aria-hidden="true">+</b>
              </summary>
              <Showcase {...props} ready={ready && examplesOpen} />
            </details>
            <Questions {...props} />
            <Credentials {...props} />
          </>
        )}
        {page === 'project' && <Project {...props} project={project} legacyWorkshop={state.legacyWorkshop} />}
        {id === 'review' && <ArchiveTransition href={href} from={flight} onDone={() => setFlight(null)} />}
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
