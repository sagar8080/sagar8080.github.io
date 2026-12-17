'use client'

// Kivi drawn as what it does: one example task taken through its five stages.
// The rail marks the current stage in lime (the current step in a run), each
// finished stage leaves its evidence in the task's record with who produced
// it, and the limits panel shows the budget filling during the run, what the
// model may see, and writes held until you approve. It sits inside the card's
// link, so it is decoration: no controls of its own.
//
// Motion: the stages advance on a timer while the card is on screen; the rail
// line follows on a spring, the budget eases in over the run, and the current
// node pulses in CSS. Under reduced motion, the site pause and without
// scripting, the still frame is the run stage, three stages done. A phone gets
// a compact drawing: the task, the rail and the current stage.

import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion'
import { usePreviewIndex } from './ProductSurface'
import { useMotionPreference } from '@/components/site/SiteBackdrop'

const TASK = 'Find out why a pipeline got expensive'

const STAGES = [
  { name: 'Goal', status: 'Writing the goal', entry: 'Goal and budget', who: 'You', budget: 0 },
  { name: 'Investigate', status: 'The agent is investigating', entry: 'Diagnosis and proposed diff', who: 'Agent', budget: 0.12 },
  { name: 'Approve', status: 'Waiting for your approval', entry: 'Your approval of this diff', who: 'You', budget: 0.12 },
  { name: 'Run', status: 'Running within your limits', entry: 'Run log', who: 'Kivi', budget: 0.38 },
  { name: 'Check', status: 'Checking the result', entry: 'Test results', who: 'Kivi', budget: 0.41 },
] as const
const DONE = STAGES.length
const DONE_STATUS = 'Done, the checks passed'
// How long each stage holds, then the finished task, in milliseconds.
const HOLD = [1800, 2600, 2400, 3000, 2000, 2800]
const RUN = 3
const STILL_STAGE = RUN

const stateOf = (i: number, stage: number) => (i < stage ? 'done' : i === stage ? 'now' : 'later')

// Labels and hairlines keep their screen size whatever the drawing's scale.
function useFit(ref: RefObject<SVGSVGElement | null>, w: number, h: number) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const box = el.getBoundingClientRect()
      if (!box.width || !box.height) return
      el.style.setProperty('--kp-k', (1 / Math.min(box.width / w, box.height / h)).toFixed(3))
    }
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    fit()
    return () => ro.disconnect()
  }, [ref, w, h])
}

function Node({ x, y, size, state, label }: { x: number; y: number; size: number; state: string; label?: string }) {
  const r = size / 2
  return (
    <g className="kp-node" data-state={state}>
      <rect x={x - r - 3} y={y - r - 3} width={size + 6} height={size + 6} rx={6} className="kp-pulse" />
      <rect x={x - r} y={y - r} width={size} height={size} rx={4} className="kp-node-box" />
      <path d={`M${x - r * 0.42} ${y} l${r * 0.3} ${r * 0.3} l${r * 0.55} ${-r * 0.62}`} className="kp-node-check" />
      <circle cx={x} cy={y} r={size * 0.12} className="kp-node-dot" />
      {label && (
        <text x={x} y={y + r + 18} className="kp-stage-label">
          {label}
        </text>
      )}
    </g>
  )
}

export default function KiviPlate() {
  const root = useRef<HTMLDivElement>(null)
  const full = useRef<SVGSVGElement>(null)
  const compact = useRef<SVGSVGElement>(null)
  const visible = useInView(root, { amount: 0.3 })
  const reduced = usePrefersReducedMotion()
  const { paused } = useMotionPreference()
  const still = paused || reduced
  const selected = usePreviewIndex()
  const [stage, setStage] = useState(STILL_STAGE)

  useFit(full, 560, 330)
  useFit(compact, 320, 146)

  useEffect(() => {
    if (still || !visible || selected !== null) return
    const timer = window.setTimeout(() => setStage((s) => (s + 1) % (DONE + 1)), HOLD[stage])
    return () => window.clearTimeout(timer)
  }, [still, visible, stage, selected])

  // Each stage's budget is what has been spent by its end. It eases in over
  // the run and settles back when a new task starts.
  const shown = selected ?? (still ? STILL_STAGE : stage)
  const target = STAGES[Math.min(shown, DONE - 1)].budget
  const budget = useMotionValue<number>(STAGES[STILL_STAGE].budget)
  const budgetText = useTransform(budget, (v) => `${Math.round(v * 100)}% used`)
  useEffect(() => {
    if (still) {
      budget.jump(target)
      return
    }
    const controls = animate(budget, target, { duration: shown === RUN ? 2.6 : 0.6, ease: shown === RUN ? 'linear' : [0.16, 1, 0.3, 1] })
    return () => controls.stop()
  }, [budget, target, shown, still])

  const live = !still && visible && shown < DONE
  const status = shown === DONE ? DONE_STATUS : STAGES[shown].status
  const spring = { type: 'spring', stiffness: 140, damping: 24 } as const
  const fullX = [48, 164, 280, 396, 512]
  const compactX = [24, 92, 160, 228, 296]
  const reach = Math.min(shown, DONE - 1)

  return (
    <div ref={root} className="kivi-plate-wrap">
      <span className="visually-hidden" aria-live="polite">{selected !== null ? status : ''}</span>
      <svg aria-hidden="true" ref={full} viewBox="0 0 560 330" className="kivi-plate kivi-plate--full" fill="none">
        <g className="kp-status" data-live={live ? '' : undefined}>
          <text x={8} y={12} className="kp-muted">
            Example task
          </text>
          <circle cx={552 - 4} cy={12} r={3.5} className="kp-status-dot" />
          <text x={552 - 14} y={12} className="kp-status-text">
            {status}
          </text>
        </g>
        <text x={8} y={42} className="kp-title">
          {TASK}
        </text>

        <line x1={fullX[0]} y1={96} x2={fullX[4]} y2={96} className="kp-rail" />
        <motion.line x1={fullX[0]} y1={96} y2={96} className="kp-progress" initial={false} animate={{ x2: fullX[reach] }} transition={still ? { duration: 0 } : spring} />
        {STAGES.map((s, i) => (
          <Node key={s.name} x={fullX[i]} y={96} size={22} state={stateOf(i, shown)} label={s.name} />
        ))}

        <line x1={8} y1={156} x2={552} y2={156} className="kp-rule" />

        <text x={8} y={180} className="kp-muted">
          Saved with the task
        </text>
        {STAGES.map((s, i) => {
          const y = 206 + i * 26
          return (
            <g key={s.entry} className="kp-entry" data-state={stateOf(i, shown)}>
              <rect x={9} y={y - 4} width={8} height={8} rx={2} className="kp-entry-mark" />
              <text x={28} y={y}>
                {s.entry}
              </text>
              <text x={318} y={y} className="kp-who">
                {s.who}
              </text>
            </g>
          )
        })}

        <line x1={340} y1={172} x2={340} y2={320} className="kp-rule" />

        <text x={360} y={180} className="kp-muted">
          Limits
        </text>
        <text x={360} y={206}>
          Budget
        </text>
        <motion.text x={552} y={206} className="kp-budget-text">
          {budgetText}
        </motion.text>
        <rect x={360} y={220} width={192} height={4} rx={2} className="kp-track" />
        <motion.rect x={360} y={220} width={192} height={4} rx={2} className="kp-fill" style={{ scaleX: budget, originX: 0 }} />
        <line x1={552} y1={214} x2={552} y2={230} className="kp-cap" />
        <text x={360} y={254} className="kp-muted">
          Model sees
        </text>
        <text x={360} y={272}>
          Schemas, not rows
        </text>
        <text x={360} y={298} className="kp-muted">
          Writes
        </text>
        <text x={360} y={316} className="kp-writes" data-open={shown > 2 ? '' : undefined}>
          {shown > 2 ? 'This diff only' : 'Locked until approved'}
        </text>
      </svg>

      <svg aria-hidden="true" ref={compact} viewBox="0 0 320 146" className="kivi-plate kivi-plate--compact" fill="none">
        <g className="kp-status" data-live={live ? '' : undefined}>
          <text x={8} y={10} className="kp-muted">
            Example task
          </text>
          <circle cx={312 - 4} cy={10} r={3.5} className="kp-status-dot" />
          <text x={312 - 14} y={10} className="kp-status-text">
            {shown === DONE ? 'Done' : `Step ${shown + 1} of ${DONE}`}
          </text>
        </g>
        <text x={8} y={36} className="kp-title">
          {TASK}
        </text>
        <line x1={compactX[0]} y1={78} x2={compactX[4]} y2={78} className="kp-rail" />
        <motion.line x1={compactX[0]} y1={78} y2={78} className="kp-progress" initial={false} animate={{ x2: compactX[reach] }} transition={still ? { duration: 0 } : spring} />
        {STAGES.map((s, i) => (
          <Node key={s.name} x={compactX[i]} y={78} size={18} state={stateOf(i, shown)} />
        ))}
        <text x={8} y={114} className="kp-current">
          {shown === DONE ? 'Check' : STAGES[shown].name}
        </text>
        <text x={8} y={134} className="kp-muted">
          {status}
        </text>
      </svg>
    </div>
  )
}
