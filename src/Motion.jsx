import React, { useRef } from 'react'
import { gsap, useGSAP, ScrollTrigger, motionQuery } from './motion.js'

const fineMotion = motionQuery + ' and (hover: hover) and (pointer: fine)'
const clamp = gsap.utils.clamp

export function useMastMotion(header, page) {
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(motionQuery, () => {
      const bar = header.current.querySelector('.mast-progress i')
      const setBar = gsap.quickSetter(bar, 'scaleX')
      const progress = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onRefresh: (self) => setBar(self.progress),
        onUpdate: (self) => setBar(self.progress),
      })
      const resize = page === 'project' && new ResizeObserver(() => progress.refresh())
      if (resize) resize.observe(document.body)
      return () => {
        if (resize) resize.disconnect()
        bar.style.removeProperty('transform')
      }
    }, header)
    media.add(fineMotion, () => {
      const brand = header.current.querySelector('.brand')
      const corners = brand.querySelector('.mark-corners')
      const signal = brand.querySelector('.mark-signal')
      const node = brand.querySelector('.mark-node')
      const ease = { duration: .38, ease: 'power3.out' }
      gsap.set(corners, { svgOrigin: '24 24' })
      gsap.set(node, { svgOrigin: '37 12.5' })
      function scaleTo(element) {
        const scaleX = gsap.quickTo(element, 'scaleX', ease)
        const scaleY = gsap.quickTo(element, 'scaleY', ease)
        return (scale) => { scaleX(scale); scaleY(scale) }
      }
      const tighten = scaleTo(corners)
      const signalX = gsap.quickTo(signal, 'x', ease)
      const signalY = gsap.quickTo(signal, 'y', ease)
      const nodeX = gsap.quickTo(node, 'x', ease)
      const nodeY = gsap.quickTo(node, 'y', ease)
      const nodeScale = scaleTo(node)
      const abort = new AbortController()
      const options = { passive: true, signal: abort.signal }
      function move(event) {
        if (event.pointerType !== 'mouse') return
        const { left, top, width, height } = brand.getBoundingClientRect()
        const x = clamp(-1, 1, (event.clientX - left) / width * 2 - 1)
        const y = clamp(-1, 1, (event.clientY - top) / height * 2 - 1)
        tighten(.92 + Math.max(Math.abs(x), Math.abs(y)) * .04)
        signalX(x * .7)
        signalY(y * .6)
        nodeX(x * 1.05)
        nodeY(y * .85)
        nodeScale(1.14 - Math.abs(y) * .05)
      }
      brand.addEventListener('pointerenter', move, options)
      brand.addEventListener('pointermove', move, options)
      brand.addEventListener('pointerleave', () => {
        tighten(1)
        signalX(0)
        signalY(0)
        nodeX(0)
        nodeY(0)
        nodeScale(1)
      }, options)
      return () => abort.abort()
    }, header)
    return () => media.revert()
  }, { scope: header, dependencies: [page], revertOnUpdate: true })
}

export function Pointer({ page }) {
  const cursor = useRef(null)
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(fineMotion, () => {
      const el = cursor.current
      const preview = el.querySelector('.pointer-preview')
      const ring = el.querySelector('.pointer-ring')
      const content = el.querySelector('.pointer-content')
      const play = el.querySelector('.pointer-play')
      const ringX = gsap.quickTo(ring, 'x', { duration: .13, ease: 'power3.out' })
      const ringY = gsap.quickTo(ring, 'y', { duration: .13, ease: 'power3.out' })
      const followX = gsap.quickTo(content, 'x', { duration: .27, ease: 'power3.out' })
      const followY = gsap.quickTo(content, 'y', { duration: .27, ease: 'power3.out' })
      const rotatePreview = gsap.quickTo(preview, 'rotation', { duration: .32, ease: 'power3.out' })
      const previewPosition = gsap.quickSetter(preview, 'css')
      const quick = new WeakMap()
      let magnetic, tilt, light, source, settle, previousX, magnetBox, tiltBox, visible = false
      function setters(target, properties) {
        if (!quick.has(target)) {
          const moves = properties.map((property) =>
            gsap.quickTo(target, property, { duration: .34, ease: 'power3.out' }))
          quick.set(target, moves)
        }
        return quick.get(target)
      }
      function reset() {
        quick.get(magnetic)?.forEach((move) => move(0))
        if (tilt) {
          quick.get(tilt)?.forEach((move) => move(0))
          tilt.removeAttribute('data-lit')
        }
        magnetic = tilt = light = magnetBox = tiltBox = null
      }
      function hide() {
        reset()
        el.removeAttribute('data-visible')
        el.removeAttribute('data-mode')
        visible = false
        previousX = undefined
      }
      function showContactSheet(entry, x, y) {
        if (!entry || innerWidth < 1041) return false
        const sample = entry.querySelector('.entry-sample')
        const image = sample.querySelector('img')
        const { left, top, right, bottom } = sample.getBoundingClientRect()
        if (x >= left && x <= right && y >= top && y <= bottom) return false
        const row = entry.getBoundingClientRect()
        const start = entry.querySelector('.role').getBoundingClientRect().left + 14
        const width = Math.min(224, row.right - start - 14)
        const height = Math.min(118, row.height - 32)
        const mastBottom = document.querySelector('.mast').getBoundingClientRect().bottom
        if (width < 154 || height < 72 || row.bottom - 16 < mastBottom + height ||
            row.top + height + 16 > innerHeight) return false
        const yMin = Math.max(row.top + 16, mastBottom + 4)
        const yMax = Math.min(row.bottom - height - 16, innerHeight - height - 4)
        if (yMin > yMax) return false
        const positionY = clamp(yMin, yMax, y - height / 2)
        if (source !== entry) {
          source = entry
          const meta = document.createElement('div')
          meta.className = 'pointer-preview-head'
          const label = document.createElement('span')
          const serial = entry.querySelector('.serial').textContent
          const period = entry.querySelector('.date').textContent
          label.textContent = `NO. ${serial} · ${period}`
          meta.append(label, entry.querySelector('.project-tier').cloneNode(true))
          const frame = document.createElement('div')
          frame.className = sample.className
          const still = image.cloneNode()
          still.loading = 'eager'
          frame.append(still)
          preview.replaceChildren(meta, frame)
        }
        previewPosition({ x: start, y: positionY, width, height })
        rotatePreview(clamp(-7, 7, (x - (previousX ?? x)) * .28))
        clearTimeout(settle)
        settle = setTimeout(() => rotatePreview(0), 85)
        return true
      }
      const move = (event) => {
        const target = event.target
        if (event.pointerType !== 'mouse' || !target.closest || target.closest('dialog, iframe') ||
            (target.matches('video') && (!target.paused || event.clientY > target.getBoundingClientRect().bottom - 50))) {
          hide()
          return
        }
        const { clientX: x, clientY: y } = event
        const magnet = target.closest('[data-magnetic]')
        const surface = target.closest('[data-tilt-surface]')
        if (magnetic !== magnet?.firstElementChild || tilt !== surface) {
          reset()
          magnetic = magnet?.firstElementChild
          tilt = surface
          magnetBox = magnet?.getBoundingClientRect()
          tiltBox = surface?.getBoundingClientRect()
          if (tilt) {
            if (!quick.has(tilt)) gsap.set(tilt, { transformPerspective: 1050 })
            light = tilt.querySelector('.tilt-light i')
            tilt.setAttribute('data-lit', '')
          }
        }
        ringX(x, visible ? undefined : x)
        ringY(y, visible ? undefined : y)
        followX(x, visible ? undefined : x)
        followY(y, visible ? undefined : y)
        if (!visible) {
          el.setAttribute('data-visible', '')
          visible = true
        }
        if (magnetic && magnetBox.width && magnetBox.height) {
          const [moveX, moveY] = setters(magnetic, ['x', 'y'])
          moveX(clamp(-15, 15, ((x - magnetBox.left) / magnetBox.width * 2 - 1) * 16))
          moveY(clamp(-14, 14, ((y - magnetBox.top) / magnetBox.height * 2 - 1) * 15))
        }
        if (tilt && tiltBox.width && tiltBox.height) {
          const localX = clamp(-1, 1, (x - tiltBox.left) / tiltBox.width * 2 - 1)
          const localY = clamp(-1, 1, (y - tiltBox.top) / tiltBox.height * 2 - 1)
          const [rotateX, rotateY] = setters(tilt, ['rotationX', 'rotationY'])
          rotateX(localY * -3.5)
          rotateY(localX * 3.5)
          if (light) {
            const [lightX, lightY] = setters(light, ['x', 'y'])
            lightX(localX * tiltBox.width / 2)
            lightY(localY * tiltBox.height / 2)
          }
        }
        if (target.closest('.film-poster, video')) {
          const mode = x > innerWidth - 118 ? 'left' : 'right'
          if (play.dataset.side !== mode) play.dataset.side = mode
          play.dataset.edge = y < 46 ? 'top' : y > innerHeight - 46 ? 'bottom' : ''
          el.dataset.mode = 'play'
        } else if (showContactSheet(target.closest('.entry'), x, y)) {
          el.dataset.mode = 'preview'
        } else {
          el.dataset.mode = target.closest('a, button, label, summary') ? 'link' : 'plain'
        }
        previousX = x
      }
      const scope = gsap.context(() => {})
      const abort = new AbortController()
      const options = { passive: true, signal: abort.signal }
      window.addEventListener('pointermove', scope.add(null, move), options)
      document.documentElement.addEventListener('pointerleave', hide, options)
      window.addEventListener('scroll', () => {
        if (magnetic || tilt) reset()
        if (el.dataset.mode === 'preview') el.dataset.mode = 'link'
      }, options)
      for (const name of ['resize', 'blur', 'pagehide', 'popstate', 'pointercancel', 'keydown']) {
        window.addEventListener(name, hide, options)
      }
      return () => {
        abort.abort()
        clearTimeout(settle)
        hide()
        scope.revert()
        preview.replaceChildren()
      }
    }, cursor)
    return () => media.revert()
  }, { dependencies: [page], revertOnUpdate: true, scope: cursor })
  return (
    <div className="portfolio-pointer" ref={cursor} aria-hidden="true">
      <i className="pointer-ring" />
      <div className="pointer-content">
        <span className="pointer-play">PLAY</span>
      </div>
      <div className="pointer-preview" />
    </div>
  )
}

export function TiltLight() {
  return <span className="tilt-light" aria-hidden="true"><i /></span>
}
