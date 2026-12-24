import { gsap, motionQuery } from './motion.js'
import { projectMap } from './shared.jsx'

const handoff = 'portfolio-curtain'
let timeline, timer, path

function layers() {
  return document.querySelectorAll('.route-curtain i')
}

function reset() {
  clearTimeout(timer)
  timeline?.kill()
  document.querySelector('.route-curtain')?.setAttribute('hidden', '')
  gsap.set(layers(), { clearProps: 'transform' })
}

function reveal() {
  const panels = layers()
  if (!panels.length || !matchMedia(motionQuery).matches) return reset()
  const [paper, olive] = panels
  timeline?.kill()
  gsap.set(panels, { xPercent: 0 })
  paper.parentElement.hidden = false
  timeline = gsap.timeline({ defaults: { duration: .26, ease: 'power3.inOut' }, onComplete: reset })
    .to(olive, { xPercent: 102 })
    .to(paper, { xPercent: 102 }, .07)
}

export function runCurtain(commit, sameDocument = false) {
  reset()
  const [paper, olive] = layers()
  if (!paper || !matchMedia(motionQuery).matches) return commit()
  gsap.set([paper, olive], { xPercent: -102 })
  paper.parentElement.hidden = false
  timeline = gsap.timeline({
    defaults: { duration: .24, ease: 'power3.inOut' },
    onComplete: () => {
      if (sameDocument) {
        commit()
        path = location.pathname
        requestAnimationFrame(reveal)
      } else {
        timer = setTimeout(reset, 1200)
        commit()
      }
    },
  })
    .to(paper, { xPercent: 0 }, 0)
    .to(olive, { xPercent: 0 }, .06)
}

export function installCurtain(container) {
  const base = new URL(container.dataset.root, location.href)
  function route(url) {
    if (url.protocol !== base.protocol || url.host !== base.host ||
        !url.pathname.startsWith(base.pathname)) return null
    const path = url.pathname.slice(base.pathname.length).replace(/(?:^|\/)index\.html$/, '').replace(/\/$/, '')
    if (!path) return 'ko'
    const match = /^(ko|en)(?:\/(workshop|projects\/([a-z0-9-]+)))?$/.exec(path)
    return match && (!match[3] || Object.hasOwn(projectMap, match[3])) ? path : null
  }
  function click(event) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !matchMedia(motionQuery).matches) return
    const link = event.target.closest('a[href]')
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download') ||
        link.getAttribute('href').startsWith('#')) return
    const destination = new URL(link.href)
    const target = route(destination)
    if (!target || target === route(new URL(location.href))) return
    event.preventDefault()
    runCurtain(() => {
      try { sessionStorage.setItem(handoff, JSON.stringify({ url: destination.href, at: Date.now() })) }
      catch { /* A native document navigation also works without storage. */ }
      location.assign(destination.href)
    })
  }
  function arrived() {
    const navigation = performance.getEntriesByType('navigation')[0]?.type
    if (navigation === 'back_forward') return reveal()
    if (navigation !== 'navigate') return
    let entry
    try {
      entry = JSON.parse(sessionStorage.getItem(handoff))
      sessionStorage.removeItem(handoff)
    } catch { /* Referrer may still identify the navigation. */ }
    const source = document.referrer && route(new URL(document.referrer))
    if ((entry?.url === location.href && Date.now() - entry.at < 5000) ||
        (source && source !== route(new URL(location.href)))) reveal()
  }
  window.addEventListener('click', click)
  window.addEventListener('pagehide', reset)
  window.addEventListener('pageshow', (event) => { if (event.persisted) reveal() })
  path = location.pathname
  window.addEventListener('popstate', () => {
    if (path !== location.pathname) reveal()
    path = location.pathname
  })
  window.addEventListener('beforeprint', reset)
  matchMedia(motionQuery).addEventListener('change', (event) => {
    if (!event.matches) {
      // Finish an accepted navigation even if the visitor enables reduced motion mid-wipe.
      timeline?.progress(1)
      reset()
    }
  })
  arrived()
}
