'use client'

import { motion, useInView, useMotionTemplate, useSpring, useTransform, type MotionStyle } from 'framer-motion'
import { createContext, useContext, useRef, useState, type ReactNode } from 'react'
import { useMotionPreference } from '@/components/site/SiteBackdrop'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

// A horizontal sweep previews a Kivi step or a month in Stashed.
const PreviewIndex = createContext<number | null>(null)
export const usePreviewIndex = () => useContext(PreviewIndex)

// Keep the link targets stationary. Only the illustrated preview tips
// toward the pointer, with its reflection on the outer surface.
export default function ProductSurface({ children, className, steps = 0 }: {
  children: ReactNode
  className: string
  steps?: number
}) {
  const [index, setIndex] = useState<number | null>(null)
  const root = useRef<HTMLElement>(null)
  const visible = useInView(root, { margin: '40px' })
  const { paused } = useMotionPreference()
  const reduced = usePrefersReducedMotion()
  const still = reduced || paused
  const x = useSpring(0, { stiffness: 155, damping: 21 })
  const y = useSpring(0, { stiffness: 155, damping: 21 })
  const rx = useTransform(y, [-1, 1], [6, -6])
  const ry = useTransform(x, [-1, 1], [-8, 8])
  const gazeX = useTransform(x, [-1, 1], ['-4px', '4px'])
  const gazeY = useTransform(y, [-1, 1], ['-3px', '3px'])
  const left = useTransform(x, [-1, 1], [0, 100])
  const top = useTransform(y, [-1, 1], [0, 100])
  // Release the 3D layer when the preview settles so labels render at native resolution.
  const tilt = useTransform(() => {
    const pitch = rx.get()
    const yaw = ry.get()
    return pitch || yaw ? `perspective(850px) rotateX(${pitch}deg) rotateY(${yaw}deg)` : 'none'
  })
  const light = useMotionTemplate`radial-gradient(320px circle at ${left}% ${top}%, var(--tint), transparent)`
  return (
    <motion.article
      ref={root}
      className={className}
      data-visible={visible}
      data-step={index ?? undefined}
      onKeyDown={event => {
        if (!steps || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
        if (!(event.target as Element).closest('.product-name')) return
        event.preventDefault()
        const direction = event.key === 'ArrowLeft' ? -1 : 1
        setIndex(i => i === null ? (direction === 1 ? 0 : steps - 1) : (i + direction + steps) % steps)
      }}
      onBlur={() => setIndex(null)}
      layout={still ? false : 'position'}
      transition={{ layout: { type: 'spring', stiffness: 220, damping: 28 } }}
      style={still ? undefined : { '--preview-tilt': tilt, '--reflection': light, '--gaze-x': gazeX, '--gaze-y': gazeY } as MotionStyle}
      onPointerMove={(event) => {
        const preview = event.currentTarget.querySelector('.product-preview')
        if (!preview) return
        const box = preview.getBoundingClientRect()
        const u = (event.clientX - box.left) / box.width
        const v = (event.clientY - box.top) / box.height
        if (steps) {
          const step = Math.floor((u - .1) / .8 * steps)
          setIndex(v < 0 || v > 1 ? null : Math.max(0, Math.min(step, steps - 1)))
        }
        if (still || event.pointerType !== 'mouse') return
        x.set(u * 2 - 1)
        y.set(Math.min(1, v * 2 - 1))
      }}
      onPointerLeave={() => { x.set(0); y.set(0); setIndex(null) }}
    >
      <PreviewIndex.Provider value={index}>{children}</PreviewIndex.Provider>
    </motion.article>
  )
}
