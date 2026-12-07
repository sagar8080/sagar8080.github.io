'use client'

// Motion's split-text mask reveal: each word rises out of its own clipped line.
// The words are real text in the server HTML. The hidden start state lives in
// motion.css behind html.js, so the text is visible with scripting off, and
// under reduced motion or a paused site it never hides at all.

import { animate, inView, stagger } from 'framer-motion'
import { Fragment, useEffect, useRef, type ElementType } from 'react'

export function motionAllowed() {
  if (typeof window === 'undefined') return false
  if (document.documentElement.dataset.motion === 'paused') return false
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function SplitText({
  as = 'h2',
  children,
  className = '',
  id,
  trigger = 'view',
  delay = 0,
}: {
  as?: ElementType
  children: string
  className?: string
  id?: string
  trigger?: 'load' | 'view'
  delay?: number
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const done = () => { el.dataset.split = 'done' }
    if (!motionAllowed()) return done()

    const run = () => {
      const words = el.querySelectorAll<HTMLElement>('.split-i')
      const controls = animate(
        words,
        { y: ['110%', '0%'], opacity: [0, 1] },
        { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: stagger(0.055, { startDelay: delay }) }
      )
      controls.then(done)
      return controls
    }

    // The load reveal is pure CSS (motion.css), so it runs at first paint, not after hydration.
    if (trigger === 'load') return
    const stop = inView(el, () => { run(); stop() }, { amount: 0.5 })
    return stop
  }, [delay, trigger])

  const words = children.split(' ')
  const Tag = as
  return (
    <Tag ref={ref} id={id} className={`split ${trigger === 'load' ? 'split-load' : ''} ${className}`.replace(/\s+/g, ' ').trim()}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="split-w">
            <span className="split-i" style={trigger === 'load' ? ({ '--i': i } as React.CSSProperties) : undefined}>{word}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  )
}
