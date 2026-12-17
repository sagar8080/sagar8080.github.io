// Shared atoms for the portfolio and product pages, on the Vantage system
// (tokens.css). Props are kept stable so every page keeps compiling; the
// visuals come from tokens, never from literal colours.

import Link from 'next/link'
import type { ReactNode, HTMLAttributes } from 'react'
import SplitText from '@/components/motion/SplitText'

function NewTab() {
  return <span className="visually-hidden"> (opens in a new tab)</span>
}

// ─── Eyebrow ───────────────────────────────────────────────────────────────
// Kept for older markup. New sections open with their heading; a page that
// still passes an eyebrow gets a plain wall label, never tracked capitals.
export function Eyebrow({
  label,
  align = 'left',
}: {
  label: string
  withRule?: boolean
  align?: 'left' | 'center'
  accentColor?: string
}) {
  return <p className={`eyebrow ${align === 'center' ? 'justify-center' : ''}`}>{label}</p>
}

// ─── SectionHeader ─────────────────────────────────────────────────────────
export function SectionHeader({
  title,
  lede,
}: {
  eyebrow?: string
  title: ReactNode
  lede?: ReactNode
  accentColor?: string
}) {
  return (
    <div className="space-y-4">
      <h2 className="section-title">{title}</h2>
      {lede && <p className="section-lede">{lede}</p>}
    </div>
  )
}

// ─── PullQuote ─────────────────────────────────────────────────────────────
export function PullQuote({
  children,
  caption,
}: {
  children: ReactNode
  caption?: string
}) {
  return (
    <figure className="my-20 md:my-28">
      <div className="mx-auto max-w-4xl border-t border-ink pt-10">
        <blockquote className="font-display text-display-sm font-light text-ink text-balance">
          {children}
        </blockquote>
        {caption && <figcaption className="mt-6 text-sm text-ink-3">{caption}</figcaption>}
      </div>
    </figure>
  )
}

// ─── PageHeader ────────────────────────────────────────────────────────────
export function PageHeader({
  title,
  lede,
}: {
  eyebrow?: string
  title: ReactNode
  lede?: ReactNode
  engraving?: string
}) {
  return (
    <header className="folio-page-heading field-heading">
      {typeof title === 'string' ? <SplitText as="h1" trigger="load">{title}</SplitText> : <h1>{title}</h1>}
      {lede && <p className="section-lede rise-load">{lede}</p>}
    </header>
  )
}

// ─── Tag ───────────────────────────────────────────────────────────────────
export function Tag({ children }: { children: ReactNode }) {
  return <span className="chip">{children}</span>
}

// ─── StatusPill: a word in a hairline frame, never a dot. ──────────────────
type StatusKind = 'live' | 'shipped' | 'draft' | 'in-development'
export function StatusPill({ kind, children }: { kind: StatusKind; children?: ReactNode }) {
  const cls = kind === 'draft' ? 'pill-draft' : kind === 'live' || kind === 'shipped' ? 'pill-live' : ''
  const label =
    children ??
    (kind === 'live'
      ? 'Active'
      : kind === 'shipped'
        ? 'Shipped'
        : kind === 'in-development'
          ? 'In development'
          : 'Draft')
  return <span className={`pill ${cls}`}>{label}</span>
}

// ─── Buttons: a lime pill for the primary, a hairline pill, or a text link. ─
type ButtonProps = {
  href: string
  children: ReactNode
  external?: boolean
  className?: string
}

function ButtonLink({ href, children, external, className }: ButtonProps) {
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <NewTab />
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}

export function PrimaryButton({ className = '', ...props }: ButtonProps) {
  return <ButtonLink {...props} className={`btn btn--md btn--primary ${className}`} />
}

export function AccentButton({ className = '', ...props }: ButtonProps) {
  return <ButtonLink {...props} className={`btn btn--md btn--accent ${className}`} />
}

export function SecondaryButton({ className = '', ...props }: ButtonProps) {
  return <ButtonLink {...props} className={`btn btn--md btn--line ${className}`} />
}

export function GhostButton({ className = '', ...props }: ButtonProps) {
  return <ButtonLink {...props} className={`btn btn--md btn--text ${className}`} />
}

export function TextLink({
  href,
  children,
  external,
}: {
  href: string
  children: ReactNode
  external?: boolean
  accent?: boolean
}) {
  return <ButtonLink href={href} external={external} className="btn--text-inline">{children}</ButtonLink>
}

export function Section({
  id,
  children,
  className = '',
}: {
  id?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={`space-y-8 ${className}`}>
      {children}
    </section>
  )
}

// ─── BentoCard: a tile on cotton stock. ────────────────────────────────────
export function BentoCard({
  index,
  title,
  body,
  children,
  span = 1,
}: {
  index?: string
  title: string
  body?: ReactNode
  children?: ReactNode
  span?: 1 | 2 | 3
}) {
  const colSpan =
    span === 3 ? 'lg:col-span-3' : span === 2 ? 'lg:col-span-2' : 'lg:col-span-1'
  return (
    <div className={`surface-raised flex flex-col p-8 ${colSpan}`}>
      {index && <span className="text-sm text-ink-3 tabular-nums">{index}</span>}
      <h3 className="mt-3">{title}</h3>
      {body && <p className="mt-3 text-ink-2">{body}</p>}
      {children}
    </div>
  )
}

// ─── ProductPanel: the product's own screen, captioned, no fake window. ────
export function ProductPanel({
  chrome = 'Kivi workspace',
  children,
  accent = true,
  className = '',
}: {
  chrome?: string
  children: ReactNode
  accent?: boolean
  className?: string
}) {
  return (
    <figure className={`m-0 overflow-hidden ${accent ? 'panel-product' : 'surface-raised'} ${className}`}>
      <figcaption className="border-b border-line px-6 py-3 text-sm text-ink-3">{chrome}</figcaption>
      {children}
    </figure>
  )
}

// ─── CodeBlock ─────────────────────────────────────────────────────────────
export function CodeBlock({
  language,
  children,
}: {
  language?: string
  children: ReactNode
}) {
  return (
    <div className="code-surface overflow-hidden">
      {language && <div className="border-b border-line px-4 py-2 text-sm text-ink-3">{language}</div>}
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed text-ink-2">{children}</pre>
    </div>
  )
}

// ─── DiagramFlow: a real ordered list of stages. ───────────────────────────
export type FlowStage = {
  label: string
  body?: string
  accent?: boolean
}

export function DiagramFlow({ stages }: { stages: FlowStage[] }) {
  return (
    <ol className="diagram-flow">
      {stages.map((s) => (
        <li key={s.label} className={s.accent ? 'is-accent' : undefined}>
          <p className="diagram-flow-label">{s.label}</p>
          {s.body && <p className="diagram-flow-body">{s.body}</p>}
        </li>
      ))}
    </ol>
  )
}

// ─── HairlineDivider ───────────────────────────────────────────────────────
export function HairlineDivider({
  className = '',
}: HTMLAttributes<HTMLDivElement> & { className?: string }) {
  return <div className={`h-px w-full bg-line ${className}`} />
}
