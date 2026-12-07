'use client'

// One fade-up per element, once, when it enters the viewport. Children marked
// data-reveal-item rise in a stagger. Visible by default: the start state is
// only applied under html.js, outside reduced motion and a paused site.

import { animate, inView, stagger } from 'framer-motion'
import { useEffect, useRef, type ElementType, type ReactNode } from 'react'
import { motionAllowed } from './SplitText'

export default function Reveal({
  as = 'div',
  children,
  className = '',
  stagger: staggerChildren = false,
  amount = 0.25,
  ...rest
}: {
  as?: ElementType
  children: ReactNode
  className?: string
  stagger?: boolean
  amount?: number
  [key: string]: unknown
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const done = () => { el.dataset.reveal = 'done' }
    if (!motionAllowed()) return done()

    const stop = inView(
      el,
      () => {
        stop()
        const targets = staggerChildren
          ? el.querySelectorAll<HTMLElement>('[data-reveal-item]')
          : [el]
        animate(
          targets,
          { opacity: [0, 1], y: [24, 0] },
          { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: staggerChildren ? stagger(0.07) : 0 }
        ).then(done)
      },
      { amount }
    )
    return stop
  }, [amount, staggerChildren])

  const Tag = as
  return (
    <Tag ref={ref} className={className} data-reveal={staggerChildren ? 'group' : 'self'} {...rest}>
      {children}
    </Tag>
  )
}
