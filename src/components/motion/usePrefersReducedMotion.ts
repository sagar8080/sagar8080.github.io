'use client'

// The reduced-motion preference, safe to render from. Motion's own
// useReducedMotion reads the media query during the first client render, which
// the server cannot do, so any markup built from it differs between the two and
// React throws the tree away. This hook answers false on the server and while
// hydrating, then the real value straight after, and follows later changes.

import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
