'use client'

import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { Database, Filter, Table2, ChartColumn } from 'lucide-react'
import { useMotionPreference } from '@/components/site/SiteBackdrop'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'
import { usePreviewIndex } from './ProductSurface'

// Row counts from the January pickups example in the Kivi tour.
const stages = [
  { name: 'Source', icon: Database, rows: '3,475,226', detail: 'NYC taxi records' },
  { name: 'Filter', icon: Filter, rows: '3,475,204', detail: 'January trips' },
  { name: 'Group', icon: ChartColumn, rows: '31', detail: 'Daily totals' },
  { name: 'Publish', icon: Table2, rows: '31', detail: 'Rows published' },
]

export default function KiviPlate() {
  const root = useRef<HTMLDivElement>(null)
  const visible = useInView(root, { amount: 0.3 })
  const { paused } = useMotionPreference()
  const reduced = usePrefersReducedMotion()
  const selected = usePreviewIndex()
  const [stage, setStage] = useState(0)
  const active = selected ?? (paused || reduced ? 0 : stage)
  const step = stages[active]

  useEffect(() => {
    if (paused || reduced || !visible || selected !== null) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setStage(i => (i + 1) % stages.length)
    }, 2100)
    return () => window.clearInterval(timer)
  }, [paused, reduced, visible, selected])

  return (
    <div className="kivi-plate-wrap" ref={root}>
      <span className="visually-hidden" aria-live="polite">{selected !== null ? `${step.name}, ${step.rows} ${step.detail}` : ''}</span>
      <div className="kivi-count" aria-hidden="true">
        <span>January pickups</span>
        <div><strong>{step.rows}</strong> {step.detail}</div>
      </div>
      <div className="kivi-stages" aria-hidden="true">
        {stages.map(({ name, icon: Icon }, i) => (
          <div key={name} data-state={i === active ? 'active' : i < active ? 'done' : 'next'}>
            <span><Icon size={16} /></span>{name}
          </div>
        ))}
      </div>
    </div>
  )
}
