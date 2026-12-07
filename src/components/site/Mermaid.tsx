'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Expand, X } from 'lucide-react'
import { tokenRgbString as tokenRgb, tokenValue } from '@/lib/tokens'

export default function Mermaid({ chart }: { chart: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '_')
  const [svg, setSvg] = useState<string | null>(null)
  const [error, setError] = useState(false)
  const [large, setLarge] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const svgIds = new Set(Array.from((svg ?? '').matchAll(/\bid="([^"]+)"/g), match => match[1]))
  const expandedSvg = svg?.replace(/(id="|url\(#|href="#|#)([A-Za-z_][\w:-]*)/g, (match, prefix, name) => svgIds.has(name) ? `${prefix}${name}_expanded` : match)

  useEffect(() => {
    let cancelled = false
    setSvg(null)
    setError(false)
    ;(async () => {
      try {
        const { default: mermaid } = await import('mermaid')
        // Mermaid parses only hex or rgb, so the tokens are resolved to rgb through a 1px canvas.
        const [paper, paper2, paper3, ink, muted, rule, accent] = [
          '--color-paper', '--color-paper-2', '--color-paper-3', '--color-ink', '--color-muted', '--color-rule', '--color-accent',
        ].map(tokenRgb)
        mermaid.initialize({
          startOnLoad: false,
          theme: 'base',
          securityLevel: 'strict',
          htmlLabels: false,
          fontFamily: tokenValue('--font-body') || 'sans-serif',
          themeVariables: {
            background: paper2, primaryColor: paper, primaryTextColor: ink,
            primaryBorderColor: rule, lineColor: muted, textColor: ink,
            edgeLabelBackground: paper2, secondaryColor: paper3, tertiaryColor: paper2,
            fontSize: '13px', clusterBkg: paper2, clusterBorder: rule,
            actorBkg: paper, actorBorder: accent, actorTextColor: ink,
            signalColor: muted, signalTextColor: ink,
            noteBkgColor: paper3, noteTextColor: ink, noteBorderColor: accent,
          },
          flowchart: { htmlLabels: false, curve: 'basis', padding: 18, nodeSpacing: 35, rankSpacing: 48, useMaxWidth: true, wrappingWidth: 190 },
          sequence: { useMaxWidth: true, actorMargin: 40, messageMargin: 30 },
        })
        const result = await mermaid.render(`diagram_${id}`, chart)
        if (!cancelled) setSvg(result.svg)
      } catch {
        if (!cancelled) setError(true)
      }
    })()
    return () => { cancelled = true }
  }, [chart, id])

  return (
    <figure className="mermaid-block not-prose">
      <figcaption className="diagram-toolbar"><span>Diagram</span><button type="button" disabled={!svg} onClick={() => { setLarge(false); dialog.current?.showModal() }} aria-label="Expand diagram"><Expand size={13} aria-hidden="true" /> Expand</button></figcaption>
      <div className="diagram-scroll" tabIndex={0} role="region" aria-label="Architecture diagram, scroll horizontally to explore">
        {svg ? <div className="mermaid-rendered" dangerouslySetInnerHTML={{ __html: svg }} /> : error ? <div className="diagram-fallback"><p>Diagram preview unavailable. The definition is available below.</p><details><summary>View diagram source</summary><pre>{chart}</pre></details></div> : <p className="diagram-loading" role="status">Drawing the diagram…</p>}
      </div>
      <dialog ref={dialog} className="diagram-dialog" aria-label="Expanded architecture diagram">
        <div className="diagram-dialog-head"><span>Architecture diagram</span><div className="diagram-dialog-actions"><button type="button" aria-pressed={!large} onClick={() => setLarge(false)}>Fit</button><button type="button" aria-pressed={large} onClick={() => setLarge(true)}>Larger</button><button type="button" onClick={() => dialog.current?.close()} aria-label="Close diagram"><X size={20} /></button></div></div>
        {expandedSvg && <div className={`diagram-dialog-content${large ? ' diagram-dialog-large' : ''}`} dangerouslySetInnerHTML={{ __html: expandedSvg }} />}
      </dialog>
    </figure>
  )
}
