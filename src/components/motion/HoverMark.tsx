'use client'

// One highlight per list that slides to whichever row the pointer or focus is
// on (Motion's shared layout animation through layoutId). Rows stay ordinary
// list items with ordinary links inside; the mark is decoration only.

import { LayoutGroup, motion } from 'framer-motion'
import { createContext, createElement, useContext, useId, useState, type ElementType, type ReactNode } from 'react'

const HoverContext = createContext<{ hovered: string | null; set: (key: string | null) => void; id: string }>({
  hovered: null,
  set: () => {},
  id: 'hover',
})

export function HoverGroup({
  as = 'ul',
  className = '',
  children,
  ...rest
}: {
  as?: ElementType
  className?: string
  children: ReactNode
  [key: string]: unknown
}) {
  const [hovered, set] = useState<string | null>(null)
  const id = useId()
  return (
    <HoverContext.Provider value={{ hovered, set, id }}>
      <LayoutGroup id={id}>
        {createElement(as, { className, onMouseLeave: () => set(null), ...rest }, children)}
      </LayoutGroup>
    </HoverContext.Provider>
  )
}

export function HoverItem({
  as = 'li',
  itemKey,
  className = '',
  children,
  ...rest
}: {
  as?: ElementType
  itemKey: string
  className?: string
  children: ReactNode
  [key: string]: unknown
}) {
  const { hovered, set, id } = useContext(HoverContext)
  return createElement(
    as,
    {
      className: `hover-item ${className}`.trim(),
      onMouseEnter: () => set(itemKey),
      onFocus: () => set(itemKey),
      onBlur: () => set(null),
      ...rest,
    },
    <>
      {hovered === itemKey && (
        <motion.span
          layoutId={`${id}-mark`}
          className="hover-mark"
          aria-hidden="true"
          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        />
      )}
      {children}
    </>
  )
}
