'use client'

// Site-wide motion preference. The old WebGL backdrop is gone; this keeps its
// exports so every caller still compiles. Pausing sets data-motion="paused" on
// <html> (CSS stops loops) and tells Motion to skip animations (MotionConfig).

import { MotionConfig } from 'framer-motion'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const MotionPreference = createContext({ paused: false, toggle: () => {} })

export function useBackdropMotion() {
  return useContext(MotionPreference)
}

export const useMotionPreference = useBackdropMotion

export default function SiteBackdrop({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const saved = window.localStorage.getItem('motion') === 'paused'
    if (saved) setPaused(true)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (paused) root.dataset.motion = 'paused'
    else delete root.dataset.motion
  }, [paused])

  const toggle = () =>
    setPaused((value) => {
      const next = !value
      try {
        window.localStorage.setItem('motion', next ? 'paused' : 'on')
      } catch {}
      return next
    })

  return (
    <MotionPreference.Provider value={{ paused, toggle }}>
      <MotionConfig reducedMotion={paused ? 'always' : 'user'}>{children}</MotionConfig>
    </MotionPreference.Provider>
  )
}

export function BackdropControl() {
  const { paused, toggle } = useBackdropMotion()

  return (
    <button type="button" className="backdrop-control" onClick={toggle} aria-pressed={paused}>
      {paused ? 'Play motion' : 'Pause motion'}
    </button>
  )
}
