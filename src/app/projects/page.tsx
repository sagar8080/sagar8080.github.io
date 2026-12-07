import Link from 'next/link'
import SplitText from '@/components/motion/SplitText'
import Reveal from '@/components/motion/Reveal'
import { PageHeader, Tag, StatusPill } from '@/components/site/Atoms'
import { projects as otherProjects } from '@/lib/content'
import './projects.css'

type FeaturedProject = {
  slug: string
  title: string
  status: 'live' | 'shipped' | 'in-development'
  statusLabel: string
  oneLine: string
  tags: string[]
  productHref?: string
  githubHref?: string
  githubLabel?: string
}

// Headline systems. Each has a full case-study page.
const featured: FeaturedProject[] = [
  {
    slug: 'kivi',
    title: 'Kivi',
    status: 'in-development',
    statusLabel: 'In development, macOS first',
    oneLine:
      'A Mac app for handing data and ML tasks to an agent. Each task keeps its goal, its limits and a log of what ran.',
    tags: ['Data, AI and ML', 'Delegated work', 'Local-first'],
    productHref: '/products/kivi',
  },
  {
    slug: 'buntini',
    title: 'Buntini',
    status: 'shipped',
    statusLabel: 'Available for macOS',
    oneLine: 'A desktop cat for the Mac that helps with small everyday tasks, using the AI model you choose.',
    tags: ['macOS', 'Personal AI', 'Local-first'],
    productHref: '/products/buntini',
    githubHref: 'https://github.com/sagar8080/buntini',
    githubLabel: 'Source on GitHub',
  },
  {
    slug: 'atrium',
    title: 'Atrium',
    status: 'in-development',
    statusLabel: 'In development, phase 2',
    oneLine:
      'Answers questions from company documents, cites its sources, follows document permissions, and says when it doesn’t know.',
    tags: ['Enterprise knowledge', 'Citations', 'Access control'],
  },
  {
    slug: 'relay',
    title: 'Relay',
    status: 'in-development',
    statusLabel: 'In development',
    oneLine:
      'Helps engineering teams review AI-written code by keeping the context and test results with each change.',
    tags: ['AI engineering', 'Team context', 'Review'],
    githubHref: 'https://github.com/sagar8080',
    githubLabel: 'GitHub profile',
  },
]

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
        <PageHeader
          title="Projects"
          lede="Four things I’m building, each with a write-up on what it is and why I made the choices I did. Older projects are further down, with links to the code."
        />

        <section className="work-group" aria-labelledby="case-studies">
          <SplitText id="case-studies">Case studies</SplitText>
          <Reveal as="ul" className="work-featured" stagger amount={0.1}>
            {featured.map((p) => (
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
            Older projects and experiments. Work I did for employers is under NDA, so it isn’t
            here.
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
