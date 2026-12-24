import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'

if (typeof window !== 'undefined') gsap.registerPlugin(useGSAP, ScrollTrigger, Flip)

export { gsap, useGSAP, ScrollTrigger, Flip }
export const motionQuery = 'screen and (prefers-reduced-motion: no-preference)'

export function countTo(timeline, node, at = 0) {
  const final = node.textContent
  const end = Number(final)
  const count = { value: Number(node.dataset.countFrom || 0) }
  const restore = () => { node.textContent = final }
  timeline.to(count, {
    value: end,
    duration: 0.54,
    ease: 'power2.out',
    snap: 'value',
    onUpdate: () => { node.textContent = count.value },
    onComplete: restore,
    onInterrupt: restore,
  }, at)
  return restore
}
