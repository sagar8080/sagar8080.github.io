import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { contactLinks } from '@/lib/content'
import { products } from '@/lib/products'
import ProductCard from '@/components/site/ProductCard'
import PhotoStrip from '@/components/site/PhotoStrip'
import Credentials from '@/components/site/Credentials'
import CopyButton from '@/components/site/CopyButton'
import HeroStage from '@/components/site/HeroStage'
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
      <HeroStage />

      <section id="selected-work" className="home-work" aria-labelledby="work-title">
        <div className="container">
          <div className="featured-heading">
            <h2 id="work-title">Featured products</h2>
            <Link href="/products">View all products <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className="product-grid">
            {products.map(product => (
              <ProductCard key={product.slug} product={product} heading="h3" />
            ))}
          </div>
        </div>
      </section>

      <section id="impact" className="home-section home-record" aria-labelledby="record-title">
        <div className="container">
          <div className="home-head">
            <SplitText id="record-title">Work history</SplitText>
            <Link className="btn--text-inline home-head-link" href="/resume">Full résumé</Link>
          </div>

          <ol className="record-table">
            {record.map((row) => (
              <Reveal as="li" key={row.company} className="record-row" amount={0.16}>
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
              </Reveal>
            ))}
          </ol>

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
              <Link className="btn--text-inline home-head-link" href="/writing">All writing ({essayCount})</Link>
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
