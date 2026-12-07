'use client'

// Copies a value to the clipboard and says so for two seconds. The label swaps
// with a short slide; under reduced motion or the site pause, Motion makes it a
// plain fade. A hidden sizer holds the button at its widest label, so the row
// never shifts. On a phone the label is read but not shown.

import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

type State = 'idle' | 'copied' | 'failed'

const LABEL: Record<State, string> = { idle: 'Copy', copied: 'Copied', failed: 'Failed' }

export default function CopyButton({
  value,
  what,
  className = '',
}: {
  value: string
  /** What is being copied, for screen readers: "email address". */
  what: string
  className?: string
}) {
  const [state, setState] = useState<State>('idle')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    let next: State = 'copied'
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      next = 'failed'
    }
    setState(next)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 2000)
  }

  const Icon = state === 'copied' ? Check : Copy

  return (
    <>
      <button type="button" className={`copy-btn ${className}`.trim()} onClick={copy} data-state={state}>
        <span className="copy-btn-stack">
          <span className="copy-btn-sizer" aria-hidden="true">
            <Copy size={15} />
            <span className="copy-btn-label">{LABEL.copied}</span>
          </span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={state}
              className="copy-btn-face"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              <Icon size={15} aria-hidden="true" />
              <span className="copy-btn-label">{LABEL[state]}</span>
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="visually-hidden"> {what}</span>
      </button>
      {/* Outside the button, so the announcement never becomes part of its name. */}
      <span className="visually-hidden" aria-live="polite">
        {state === 'copied' ? `The ${what} is on your clipboard.` : state === 'failed' ? `Couldn’t copy the ${what}.` : ''}
      </span>
    </>
  )
}
