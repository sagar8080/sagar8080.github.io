import { pageMetadata, pages } from '@/lib/seo'
import Link from 'next/link'
import SplitText from '@/components/motion/SplitText'
import Reveal from '@/components/motion/Reveal'
import { PageHeader, Tag, StatusPill } from '@/components/site/Atoms'
import { projects as otherProjects } from '@/lib/content'
import { caseStudies } from '@/lib/products'
import './projects.css'

export const metadata = pageMetadata(pages['/projects/'])

// Filter out projects already covered as featured case studies.
const featuredIds = new Set(['semantic-search'])
const others = otherProjects.filter((p) => !featuredIds.has(p.id))

function sourceLabel(href: string) {
  return href.includes('kaggle.com') ? 'Notebook on Kaggle' : 'Source on GitHub'
}

export default function ProjectsIndexPage() {
  return (
    <div className="theme-page theme-work">
      <div className="theme-content work-index">
        <PageHeader title="Projects" />

        <section className="work-group" aria-labelledby="case-studies">
          <SplitText id="case-studies">Case studies</SplitText>
          <Reveal as="ul" className="work-featured" stagger amount={0.1}>
            {caseStudies.map((p) => (
              <li key={p.slug} className={`work-project work-project-${p.slug}`} data-reveal-item>
                <div>
                  <h3>
                    <Link href={`/projects/${p.slug}`}>{p.title}</Link>
                  </h3>
                  <p className="work-project-summary">{p.oneLine}</p>
                  <ul className="work-project-tags" aria-label="Topics">
                    {p.tags.map((t) => (
                      <li key={t}>
                        <Tag>{t}</Tag>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="work-project-side">
                  <StatusPill kind={p.status}>{p.statusLabel}</StatusPill>
                  <ul>
                    <li>
                      <Link href={`/projects/${p.slug}`} className="btn--text-inline">
                        Read the case study<span className="visually-hidden"> on {p.title}</span>
                      </Link>
                    </li>
                    {p.productHref && (
                      <li>
                        <Link href={p.productHref} className="btn--text-inline">
                          Product page<span className="visually-hidden"> for {p.title}</span>
                        </Link>
                      </li>
                    )}
                    {p.githubHref && (
                      <li>
                        <a href={p.githubHref} target="_blank" rel="noopener noreferrer" className="btn--text-inline">
                          {p.githubLabel ?? 'GitHub'}
                          <span className="visually-hidden"> (opens in a new tab)</span>
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              </li>
            ))}
          </Reveal>
        </section>

        <section className="work-group" aria-labelledby="other-work">
          <SplitText id="other-work">Other work</SplitText>
          <p className="work-group-lede">
            Start with the <Link className="btn--text-inline" href="/writing/nyc-vehicle-crashes/">NYC pipeline architecture</Link> to see why we chose batch processing. The projects below link to the code.
          </p>

          <Reveal as="ul" className="work-others" stagger amount={0.1}>
            {others.map((p) => (
              <li key={p.id} className="work-other" data-reveal-item>
                <a href={p.github} target="_blank" rel="noopener noreferrer">
                  <span className="work-other-kind">{p.categoryLabel}</span>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <span className="work-other-foot">
                    <span className="work-other-tech">{p.technologies.slice(0, 4).join(', ')}</span>
                    <span className="work-other-source">
                      {sourceLabel(p.github)}
                      <span className="visually-hidden"> (opens in a new tab)</span>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </Reveal>
        </section>
      </div>
    </div>
  )
}
