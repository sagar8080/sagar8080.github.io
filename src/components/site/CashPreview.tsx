'use client'

import { usePreviewIndex } from '@/components/motion/ProductSurface'

const months = [['Jul', 55], ['Aug', 64], ['Sep', 50], ['Oct', 59], ['Nov', 51], ['Dec', 52]] as const

export default function CashPreview() {
  const selected = usePreviewIndex()
  const month = selected === null ? null : months[selected]
  return (
    <div className="cash-preview">
      <div aria-live="polite" aria-atomic="true">
        <span>{month ? `${month[0]} spending` : 'Cash flow'}</span>
        <strong>{month ? <>{month[1]}% <small>of income</small></> : '+$2,854'}</strong>
      </div>
      <div className="cash-chart" aria-hidden="true">
        {months.map(([name, spending], index) => (
          <div key={name} data-active={selected === index} style={{ animationDelay: `${index * 100}ms` }}>
            <i /><i style={{ height: `${spending}%` }} />
            <span>{name}</span>
          </div>
        ))}
      </div>
      <div className="cash-key"><span>Income</span><span>Spending</span></div>
    </div>
  )
}
