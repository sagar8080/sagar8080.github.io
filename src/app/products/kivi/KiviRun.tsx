'use client'

// One delegated job, played through Kivi's five stages. The run advances on
// its own while it is on screen; a click or an arrow key hands it to the
// reader. Every stage and every evidence entry is in the server HTML, so the
// whole run reads with scripting off; motion only moves the marker and the log.

import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useMotionPreference } from '@/components/site/SiteBackdrop'

const stages = [
  {
    name: 'Goal',
    title: 'Write down the goal',
    body: 'The goal, what counts as done, and the budget are written down before anything runs.',
    evidence: 'Goal and budget',
  },
  {
    name: 'Investigate',
    title: 'Find the cause and suggest a fix',
    body: 'The agent’s diagnosis and the diff it proposes are saved with the task.',
    evidence: 'Diagnosis and proposed diff',
  },
  {
    name: 'Approve',
    title: 'You approve the change',
    body: 'Nothing ships until you approve it, and the approval only covers this exact diff.',
    evidence: 'Your approval of this diff',
  },
  {
    name: 'Run',
    title: 'Run it within your limits',
    body: 'The run is held to the permissions and cost limit you set. If a step’s result is unclear, Kivi checks before retrying it.',
    evidence: 'Run log',
  },
  {
    name: 'Check',
    title: 'Check the result',
    body: 'The result is tested against what counts as done before the task is closed.',
    evidence: 'Test results',
  },
] as const

const STEP_MS = 3400

export default function KiviRun() {
  const root = useRef<HTMLDivElement>(null)
  const visible = useInView(root, { amount: 0.4 })
  const reduced = useReducedMotion()
  const { paused } = useMotionPreference()
  const [active, setActive] = useState(0)
  const [driven, setDriven] = useState(false)
  const [hovering, setHovering] = useState(false)

  const autoplay = visible && !reduced && !paused && !driven && !hovering

  useEffect(() => {
    if (!autoplay) return
    const timer = window.setTimeout(() => setActive((step) => (step + 1) % stages.length), STEP_MS)
    return () => window.clearTimeout(timer)
  }, [autoplay, active])

  function choose(index: number) {
    setDriven(true)
    setActive(index)
  }

  function onKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = (active + (event.key === 'ArrowRight' ? 1 : -1) + stages.length) % stages.length
    choose(next)
    root.current?.querySelectorAll<HTMLButtonElement>('.run-step')[next]?.focus()
  }

  const stage = stages[active]

  return (
    <div
      ref={root}
      className="kivi-run ticks"
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
    >
      <div className="run-head">
        <p className="run-label">Example task</p>
        <p className="run-objective">Find out why a pipeline got expensive</p>
        <p className="run-ask">
          “This pipeline costs a lot more than it used to. Find out why, suggest a fix, test it, and get it ready to ship.”
        </p>
      </div>

      <div className="run-rail" role="group" aria-label="Stages of the run">
        <motion.span
          className="run-progress"
          aria-hidden="true"
          initial={false}
          animate={{ scaleX: active / (stages.length - 1) }}
          transition={{ type: 'spring', stiffness: 140, damping: 24 }}
        />
        {stages.map((item, index) => (
          <button
            key={item.name}
            type="button"
            className="run-step"
            aria-current={index === active ? 'step' : undefined}
            data-done={index < active || undefined}
            onClick={() => choose(index)}
            onKeyDown={onKey}
          >
            {index === active && (
              <motion.span layoutId="kivi-run-marker" className="run-marker" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span className="run-step-name">{item.name}</span>
          </button>
        ))}
      </div>

      <div className="run-detail" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stage.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="run-detail-title">{stage.title}</p>
            <p className="run-detail-body">{stage.body}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="run-log">
        <p className="run-label">Saved with the task</p>
        <ol>
          {stages.map((item, index) => (
            <li key={item.name} data-state={index < active ? 'kept' : index === active ? 'now' : 'later'}>
              <span className="run-log-mark" aria-hidden="true" />
              <span>{item.evidence}</span>
              <span className="visually-hidden">
                {index < active ? ', saved' : index === active ? ', in progress' : ', not yet'}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <p className="run-note">An example run. Kivi is still in development.</p>
    </div>
  )
}
