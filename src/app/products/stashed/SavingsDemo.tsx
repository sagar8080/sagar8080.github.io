'use client'

import { useState } from 'react'

const remaining = 2400
const baseline = 250
const originalMonths = Math.ceil(remaining / baseline)

export default function SavingsDemo() {
  const [extra, setExtra] = useState(150)
  const monthly = baseline + extra
  const months = Math.ceil(remaining / monthly)
  const saved = originalMonths - months

  return (
    <div className="savings-demo">
      <label htmlFor="extra-savings">Extra savings per month <strong>${extra}</strong></label>
      <input id="extra-savings" type="range" min={0} max={150} step={10} value={extra}
        aria-valuetext={`$${extra} per month`} onChange={event => setExtra(event.currentTarget.valueAsNumber)} />
      <div className="savings-months" aria-hidden="true">
        {Array.from({ length: originalMonths }, (_, i) => <span key={i} data-active={i < months} />)}
      </div>
      <output htmlFor="extra-savings">
        <strong>{months} months</strong> at ${monthly} per month
        {saved > 0 && <span>{saved} {saved === 1 ? 'month' : 'months'} sooner</span>}
      </output>
    </div>
  )
}
