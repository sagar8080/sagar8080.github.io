'use client'

// Motion's scroll-linked progress bar: the article's scroll progress drives
// scaleX through a spring, so the bar follows the reader without jitter.

import { motion, useScroll, useSpring } from 'framer-motion'
import { useLayoutEffect, useRef } from 'react'

export default function ReadingProgress() {
  const article = useRef<HTMLElement | null>(null)
  useLayoutEffect(() => {
    article.current = document.querySelector('article')
  }, [])
  const { scrollYProgress } = useScroll({ target: article, offset: ['start start', 'end end'] })
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 30, restDelta: 0.001 })

  return <motion.div className="reading-progress" style={{ scaleX }} aria-hidden="true" />
}
