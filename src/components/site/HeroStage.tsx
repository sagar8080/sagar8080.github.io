'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react'
import ProductIcon from './ProductIcon'
import { products } from '@/lib/products'
import { profile } from '@/lib/content'
import { useMotionPreference } from './SiteBackdrop'
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion'
import PipelineFlow from '@/components/motion/PipelineFlow'

const scenes = ['data pipelines', 'AI agents', 'apps']
const ease = [0.22, 1, 0.36, 1] as const

export default function HeroStage() {
  const hero = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const { paused, toggle } = useMotionPreference()
  const reduced = usePrefersReducedMotion()
  const still = paused || reduced
  const visible = useInView(hero)
  const [active, setActive] = useState(true)
  const [exploring, setExploring] = useState(false)
  const playing = !still && visible && active && !exploring
  const select = (next: number) => {
    setExploring(false)
    setIndex((next + scenes.length) % scenes.length)
  }

  useEffect(() => {
    const update = () => setActive(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  return (
    <section
      className="home-hero"
      ref={hero}
      aria-labelledby="hero-title"
      data-scene={index}
      data-playing={playing}
    >
      <div className="container home-hero-grid">
        <div className="home-hero-copy">
          {profile.status.available && <p className="home-availability">Available for work</p>}
          <div className="hero-heading">
            <h1 id="hero-title">
              <span className="visually-hidden">I build data pipelines, AI agents and apps.</span>
              <span aria-hidden="true" className="hero-opening">I build</span>
              <span className="hero-phrase" aria-hidden="true">
                <AnimatePresence initial={false}>
                  <motion.span
                    key={index}
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-95%', opacity: 0 }}
                    transition={{ duration: still ? 0 : .48, ease }}
                  >
                    {scenes[index]}.
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>
            {index === 2 && (
              <div className="hero-apps" role="group" aria-label="Apps"
                onMouseEnter={() => setExploring(true)}
                onMouseLeave={e => setExploring(e.currentTarget.contains(document.activeElement))}
                onFocus={() => setExploring(true)}
                onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setExploring(false) }}>
                {products.map(({ slug, title, productHref }) => (
                  <Link href={productHref} key={slug} aria-label={title} title={title}>
                    <ProductIcon slug={slug} />
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="home-hero-actions rise-load">
            <Link className="btn" href="/products">Explore products <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link className="btn btn--line" href="/resume">View résumé <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <div role="group" aria-label="What I build" className="scene-controls">
            {scenes.map((name, i) => (
              <button type="button" key={name} aria-pressed={index === i} aria-label={`Show ${name}`}
                title={name} onClick={() => select(i)}
                onKeyDown={event => {
                  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
                  event.preventDefault()
                  const next = (i + (event.key === 'ArrowLeft' ? -1 : 1) + scenes.length) % scenes.length
                  select(next)
                  event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus()
                }}>
                <span>
                  {index === i && <i onAnimationEnd={() => playing && select(i + 1)} />}
                </span>
              </button>
            ))}
            {!reduced && (
              <button type="button" className="hero-pause" onClick={toggle}
                aria-label={paused ? 'Play motion' : 'Pause motion'} title={paused ? 'Play motion' : 'Pause motion'}>
                {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
              </button>
            )}
          </div>
        </div>
        <PipelineFlow showAgent={index === 1} />
      </div>
    </section>
  )
}
