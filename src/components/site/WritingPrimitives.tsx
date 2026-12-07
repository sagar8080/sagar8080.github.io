// Inline visual primitives for MDX writing posts. Drop one of these into a
// post to break up dense prose. Server-component-friendly. Styles live in
// globals.css under .pullquote, .sidenote, .stat-block, .aside-block.

import Image from 'next/image'
import type { ReactNode } from 'react'

export function PullQuote({ children, attribution }: { children: ReactNode; attribution?: string }) {
  return (
    <aside className="pullquote">
      {children}
      {attribution && (
        <footer className="mt-3 font-sans text-sm not-italic text-ink-3">
          {attribution}
        </footer>
      )}
    </aside>
  )
}

export function Sidenote({ children }: { children: ReactNode }) {
  return <aside className="sidenote">{children}</aside>
}

export function Stat({
  value,
  label,
  caption,
}: {
  value: string
  label: string
  caption?: string
}) {
  return (
    <div className="stat-block">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {caption && <span className="text-sm text-ink-3">{caption}</span>}
    </div>
  )
}

export function Figure({
  src,
  alt,
  caption,
  width = 1200,
  height = 800,
}: {
  src: string
  alt: string
  caption?: string
  width?: number
  height?: number
}) {
  return (
    <figure className="my-9 space-y-3">
      <div className="surface-raised overflow-hidden p-2">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className="print-photo"
        />
      </div>
      {caption && (
        <figcaption className="text-sm text-ink-3">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

export function Aside({ glyph, children }: { glyph?: string; children: ReactNode }) {
  return (
    <div className="aside-block">
      {glyph && (
        <span className="aside-glyph" aria-hidden>
          {glyph}
        </span>
      )}
      <p className="aside-body">{children}</p>
    </div>
  )
}
