import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { contactLinks } from '@/lib/content'
import { buntiniHomeLook } from '@/lib/buntini'
import BuntiniCat from '@/components/buntini/Cat'
import PhotoStrip from '@/components/site/PhotoStrip'
import Credentials from '@/components/site/Credentials'
import CopyButton from '@/components/site/CopyButton'
import PipelineFlow from '@/components/motion/PipelineFlow'
import KiviPlate from '@/components/motion/KiviPlate'
import SplitText from '@/components/motion/SplitText'
import Reveal from '@/components/motion/Reveal'
import Ticker from '@/components/motion/Ticker'
import { HoverGroup, HoverItem } from '@/components/motion/HoverMark'
import './portfolio.css'

export type HomePostPreview = {
  slug: string
  title: string
  date: string
  status: 'draft' | 'published'
}

const email = contactLinks.find((link) => link.id === 'email')!

const featured = [
  {
    id: 'kivi',
    title: 'Kivi',
    material: 'Mac app, in development',
    description: 'Hand data work to an agent, approve its changes, and see what actually ran.',
  },
  {
    id: 'buntini',
    title: 'Buntini',
    material: 'Mac app, out now',
    description: 'A cat that lives on your desktop and helps with reminders, timers and Mail drafts.',
  },
] as const

const otherWork = [
  { id: 'atrium', title: 'Atrium', description: 'Answers from company documents, with sources and permissions', status: 'In development' },
  { id: 'relay', title: 'Relay', description: 'Code review for teams that write code with AI tools', status: 'In development' },
]

// Each figure stays with the role it came from (src/lib/content.ts, experience).
const record = [
  {
    company: 'Quantiphi',
    role: 'Senior data engineer, since 2026',
    figures: [],
    note: 'Data for a healthcare search product, and agents that log what they do and wait for human approval.',
  },
  {
    company: 'Wells Fargo, via Capgemini',
    role: 'Data engineer, 2025 to 2026',
    figures: [
      { value: '65%', caption: 'better freshness on email data' },
      { value: '43', caption: 'guardrails for PII, legal and finance records' },
    ],
  },
  {
    company: 'University of Maryland',
    role: 'Data specialist, 2023 to 2025',
    figures: [
      { value: '20M+', caption: 'events a day streamed into BigQuery' },
      { value: '100K+', caption: 'survey responses in a RAG prototype' },
    ],
  },
  {
    company: 'Tiger Analytics',
    role: 'Senior software engineer, 2021 to 2023',
    figures: [
      { value: '4 days', caption: 'down to hours to onboard a new data source' },
    ],
  },
]

export default function Portfolio({
  recentPosts,
  essayCount,
}: {
  recentPosts: HomePostPreview[]
  essayCount: number
}) {
  return (
    <div className="portfolio">
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="container home-hero-grid">
          <div className="home-hero-copy">
            <SplitText as="h1" id="hero-title" trigger="load">
              I build data pipelines and AI agents.
            </SplitText>
            <div className="home-hero-rest rise-load">
              <div className="home-hero-actions">
                <a className="btn" href={email.href}>Email me</a>
                <Link className="btn btn--line" href="/resume">Read the résumé</Link>
              </div>
              <dl className="home-figures ticks">
                <div>
                  <dt>Engineer since</dt>
                  <dd className="num"><Ticker value="2019" /></dd>
                </div>
                <div>
                  <dt>Products</dt>
                  <dd className="num"><Ticker value="4" /></dd>
                </div>
                <div>
                  <dt>Essays</dt>
                  <dd className="num"><Ticker value={String(essayCount)} /></dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="home-hero-stage">
            <PipelineFlow />
          </div>
        </div>
      </section>

      <section id="selected-work" className="home-section home-work" aria-labelledby="work-title">
        <div className="container">
          <div className="home-head">
            <SplitText id="work-title">What I’m building</SplitText>
            <p className="home-head-line">Buntini is out now for the Mac. The other three are still in development.</p>
            <Link className="btn--text-inline home-head-link" href="/projects">All projects</Link>
          </div>

          <Reveal className="work-panels" stagger>
            {featured.map((project) => (
              <article key={project.id} className={`work-piece work-piece-${project.id}`} data-reveal-item>
                <Link href={`/products/${project.id}`} className="work-card ticks" aria-label={`${project.title} product page`}>
                  {project.id === 'kivi' ? <KiviPlate /> : (
                    <div className="work-card-buntini" aria-hidden="true">
                      <span className="buntini-type">pspsps!</span>
                      <div className="buntini-cat">
                        <BuntiniCat id="homebuntini" alive={false} look={buntiniHomeLook} />
                      </div>
                    </div>
                  )}
                </Link>
                <div className="work-label">
                  <h3>{project.title}</h3>
                  <p className="work-material">{project.material}</p>
                  <p className="work-description">{project.description}</p>
                  <p className="work-links">
                    <Link href={`/products/${project.id}`}>Product page</Link>
                    <Link href={`/projects/${project.id}`} aria-label={`Read the ${project.title} case study`}>Case study</Link>
                  </p>
                </div>
              </article>
            ))}
          </Reveal>

          <HoverGroup className="ledger work-index" aria-label="In development">
            {otherWork.map((project) => (
              <HoverItem key={project.id} itemKey={project.id}>
                <Link href={`/projects/${project.id}`} className="ledger-row">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <span className="ledger-meta">{project.status}</span>
                </Link>
              </HoverItem>
            ))}
          </HoverGroup>
        </div>
      </section>

      <section id="impact" className="home-section home-record" aria-labelledby="record-title">
        <div className="container">
          <div className="home-head">
            <SplitText id="record-title">Work history</SplitText>
            <p className="home-head-line">Where I’ve worked, with a few numbers from each job.</p>
            <Link className="btn--text-inline home-head-link" href="/resume">Full résumé</Link>
          </div>

          <Reveal as="ol" className="record-table" stagger>
            {record.map((row) => (
              <li key={row.company} className="record-row" data-reveal-item>
                <div className="record-who">
                  <h3>{row.company}</h3>
                  <p>{row.role}</p>
                </div>
                {row.figures.length > 0 ? (
                  <dl className="record-figures">
                    {row.figures.map((figure) => (
                      <div key={figure.caption}>
                        <dt className="visually-hidden">{figure.caption}</dt>
                        <dd>
                          <span className="record-value num"><Ticker value={figure.value} /></span>
                          <span className="record-caption">{figure.caption}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="record-note">{row.note}</p>
                )}
              </li>
            ))}
          </Reveal>

          <div className="home-credentials">
            <Credentials compact />
          </div>
        </div>
      </section>

      {recentPosts.length > 0 && (
        <section className="home-section home-writing" aria-labelledby="notes-title">
          <div className="container home-writing-grid">
            <div className="home-head">
              <SplitText id="notes-title">Writing</SplitText>
              <p className="home-head-line">Mostly about AI agents and the data systems they run on.</p>
              <Link className="btn--text-inline home-head-link" href="/writing">All writing</Link>
            </div>
            <HoverGroup className="ledger writing-rows">
              {recentPosts.map((post) => (
                <HoverItem key={post.slug} itemKey={post.slug}>
                  <Link className="ledger-row writing-row" href={`/writing/${post.slug}`}>
                    <span className="ledger-meta writing-date">
                      {post.status === 'draft' ? 'In progress' : new Date(post.date).toLocaleDateString('en-US', {
                        month: 'long', year: 'numeric', timeZone: 'UTC',
                      })}
                    </span>
                    <h3>{post.title}</h3>
                  </Link>
                </HoverItem>
              ))}
            </HoverGroup>
          </div>
        </section>
      )}

      <section id="photographs" className="home-photos" aria-labelledby="photos-title">
        <div className="container home-head">
          <SplitText id="photos-title">Photos</SplitText>
          <p className="home-head-line">Taken on an Olympus E-M10, and sometimes my phone.</p>
        </div>
        <PhotoStrip />
      </section>

      <section className="home-contact" aria-labelledby="contact-title">
        <div className="container home-contact-grid">
          <div className="home-contact-copy">
            <SplitText id="contact-title">Get in touch</SplitText>
            <p className="home-contact-line">
              I’m open to full-time roles, consulting and collaborations. Email is the quickest
              way to reach me, and I try to reply within a working day.
            </p>
            <Link className="btn--text-inline home-contact-more" href="/contact">What I can help with</Link>
          </div>

          <HoverGroup className="contact-rows" aria-label="Ways to reach me">
            {contactLinks.map((link) => {
              const external = link.id !== 'email'
              return (
                <HoverItem key={link.id} itemKey={link.id} className="contact-row">
                  <a
                    className={`contact-row-link${external ? '' : ' has-action'}`}
                    href={link.href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <span className="contact-row-label">{link.label}</span>
                    <span className="contact-row-address">
                      {/* A narrow screen breaks the email after the @, never mid-word. */}
                      {link.display.includes('@') ? (
                        <>{link.display.split('@')[0]}@<wbr />{link.display.split('@')[1]}</>
                      ) : link.display}
                    </span>
                    {external && (
                      <>
                        <ArrowUpRight className="contact-row-icon" size={18} strokeWidth={1.5} aria-hidden="true" />
                        <span className="visually-hidden"> (opens in a new tab)</span>
                      </>
                    )}
                  </a>
                  {!external && <CopyButton value={link.display} what="email address" />}
                </HoverItem>
              )
            })}
          </HoverGroup>
        </div>
      </section>
    </div>
  )
}
