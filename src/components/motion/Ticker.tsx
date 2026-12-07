'use client'

// Rolling digits, after Motion's counters: every digit is a column of 0–9 that
// rolls to its value when the figure enters the viewport. The server HTML
// already sits on the final value; html.js resets the columns to 0 so they can
// roll. Screen readers get the figure once, as text.

import { inView } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { motionAllowed } from './SplitText'

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

export default function Ticker({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!motionAllowed()) {
      el.dataset.shown = 'true'
      return
    }
    const stop = inView(el, () => { el.dataset.shown = 'true'; stop() }, { amount: 0.6 })
    return stop
  }, [])

  let digitIndex = 0
  return (
    <span ref={ref} className={`ticker ${className}`.trim()}>
      <span className="visually-hidden">{value}</span>
      <span className="ticker-face" aria-hidden="true">
        {Array.from(value).map((char, i) => {
          if (!/\d/.test(char)) return <span key={i} className="ticker-char">{char}</span>
          const order = digitIndex++
          return (
            <span key={i} className="ticker-cell">
              <span className="ticker-col" style={{ '--d': Number(char), '--i': order } as React.CSSProperties}>
                {DIGITS.map((d) => <span key={d}>{d}</span>)}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
