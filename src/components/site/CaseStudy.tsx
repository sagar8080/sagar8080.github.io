'use client'

import Link from 'next/link'
import SplitText from '@/components/motion/SplitText'
import { useEffect, useState } from 'react'
import { Tag, StatusPill, TextLink } from '@/components/site/Atoms'
import '@/app/projects/projects.css'

export type CaseStudySection = {
  heading: string
  body: string | string[]
}

export type CaseStudyDecision = {
  decision: string
  why: string
}

export type CaseStudyLink = {
  label: string
  href: string
  external?: boolean
  accent?: boolean
}

export type CaseStudyData = {
  /** Kept for older data; the page no longer prints an eyebrow. */
  eyebrow?: string
  /** "Name. Tagline." The name becomes the heading, the tagline the line beneath it. */
  title: string
  oneLine: string
  status: 'Active' | 'Shipped' | 'In development'
  tags: string[]
  problem: string
  constraints: string[]
  overview: string | string[]
  diagram?: string[]
  decisions: CaseStudyDecision[]
  outcome: string | string[]
  current: string
  links: CaseStudyLink[]
}

const TOC = [
  { id: 'problem', label: 'Problem' },
  { id: 'constraints', label: 'Requirements' },
  { id: 'overview', label: 'Product overview' },
  { id: 'decisions', label: 'Product choices' },
  { id: 'outcome', label: 'Outcome' },
  { id: 'current', label: 'Current status' },
  { id: 'links', label: 'Links' },
]

function statusKind(status: CaseStudyData['status']) {
  if (status === 'Active') return 'live' as const
  if (status === 'Shipped') return 'shipped' as const
  return 'in-development' as const
}

function splitTitle(title: string) {
  const [name, ...rest] = title.split('. ')
  return { name, tagline: rest.join('. ') }
}

export function CaseStudy({ data }: { data: CaseStudyData }) {
  const [active, setActive] = useState<string>('problem')
  const { name, tagline } = splitTitle(data.title)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
    )
    TOC.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <article className="theme-page theme-case-study">
      <div className="theme-content">
        <Link href="/projects" className="btn--text-inline case-back">
          All work
        </Link>

        <header className="case-head">
          <SplitText as="h1" trigger="load">{name}</SplitText>
          {tagline && <p className="case-tagline rise-load">{tagline}</p>}
          <p className="case-lede rise-load">{data.oneLine}</p>
          <div className="case-meta rise-load">
            <StatusPill kind={statusKind(data.status)}>{data.status}</StatusPill>
            <ul className="case-tags" aria-label="Topics">
              {data.tags.map((t) => (
                <li key={t}>
                  <Tag>{t}</Tag>
                </li>
              ))}
            </ul>
          </div>
        </header>

        <div className="case-body">
          <nav className="case-toc" aria-label="On this page">
            <p className="case-toc-label">On this page</p>
            <ul>
              {TOC.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={active === item.id ? 'location' : undefined}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="case-sections">
            <Section id="problem" heading="Problem">
              <Body content={data.problem} />
            </Section>

            <Section id="constraints" heading="Requirements">
              <ul className="case-list">
                {data.constraints.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </Section>

            <Section id="overview" heading="Product overview">
              <Body content={data.overview} />
              {data.diagram && (
                <ol className="case-stages">
                  {data.diagram.map((stage) => (
                    <li key={stage}>{stage}</li>
                  ))}
                </ol>
              )}
            </Section>

            <Section id="decisions" heading="Product choices">
              <ol className="case-decisions">
                {data.decisions.map((d) => (
                  <li key={d.decision}>
                    <h3>{d.decision}</h3>
                    <p>{d.why}</p>
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="outcome" heading="Outcome">
              <Body content={data.outcome} />
            </Section>

            <Section id="current" heading="Current status">
              <Body content={data.current} />
            </Section>

            <Section id="links" heading="Links">
              <ul className="case-links">
                {data.links.map((l) => (
                  <li key={l.href}>
                    <TextLink href={l.href} external={l.external} accent={l.accent}>
                      {l.label}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        </div>
      </div>
    </article>
  )
}

function Section({
  id,
  heading,
  children,
}: {
  id: string
  heading: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="case-section" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{heading}</h2>
      {children}
    </section>
  )
}

function Body({ content }: { content: string | string[] }) {
  const paragraphs = Array.isArray(content) ? content : [content]
  return (
    <div className="case-prose">
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  )
}
