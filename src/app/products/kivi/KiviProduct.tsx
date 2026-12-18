import Link from 'next/link'
import { Download } from 'lucide-react'
import { StatusPill } from '@/components/site/Atoms'
import SplitText from '@/components/motion/SplitText'
import Reveal from '@/components/motion/Reveal'
import { featuredProject } from '@/lib/content'
import { kiviDownload } from '@/lib/products'
import KiviRun from './KiviRun'
import './kivi.css'

const principles = [
  {
    title: 'Start with the goal',
    body: 'Before you hand anything off, you write down what you want, how you’ll know it’s done, and what the agent is allowed to touch.',
  },
  {
    title: 'One record per task',
    body: 'Plans, approvals and run logs stay with the task, even if you switch models, close the chat or come back a week later.',
  },
  {
    title: 'Limits are enforced',
    body: 'Permissions, what data a model can see, and spending caps are checked when the work runs. Risky actions need your approval.',
  },
  {
    title: 'Data, ML and ops in one place',
    body: 'Analysis, pipelines, ML models and operations work live in the same project and go through the same review.',
  },
  {
    title: 'Check before closing',
    body: 'A task isn’t done until the result passes the checks you set at the start, and those results are saved.',
  },
  {
    title: 'Pick up where it stopped',
    body: 'If work stops halfway, Kivi keeps what was done and checks any unclear step before retrying it, so you don’t start over.',
  },
]

const useCases = [
  {
    title: 'Figuring out why a number changed',
    body: 'Dig into a metric that moved, with the queries and data you looked at saved next to the answer.',
  },
  {
    title: 'Pipeline and model changes',
    body: 'Have the agent propose a change, review the diff, test it, and get it ready to release.',
  },
  {
    title: 'ML experiments',
    body: 'Keep feature work, training runs and evaluations tied to one goal, with results you can open later.',
  },
  {
    title: 'Failed runs and cost spikes',
    body: 'Take an incident or a failed job from diagnosis to a tested fix, with approvals along the way.',
  },
]

function DownloadKivi() {
  return (
    <a className="btn" href={kiviDownload.href}>
      <Download size={17} aria-hidden="true" /> Download Kivi for Mac
    </a>
  )
}

export default function KiviProductPage() {
  return (
    <div className="kivi">
      <section className="kivi-hero" aria-labelledby="kivi-title">
        <div className="container kivi-hero-grid">
          <div className="kivi-hero-copy">
            <nav className="product-crumb" aria-label="Breadcrumb">
              <Link href="/products">Products</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Kivi</span>
            </nav>
            <SplitText as="h1" id="kivi-title" trigger="load">
              Delegate data work and check what ran.
            </SplitText>
            <div className="kivi-hero-rest rise-load">
              <p className="lead">
                Kivi is a Mac app I’m building. You give an agent a data or ML task, approve its
                changes, and keep a record of what it actually ran.
              </p>
              <div className="kivi-actions">
                <DownloadKivi />
                <Link className="btn btn--line" href="/projects/kivi">Read the case study</Link>
              </div>
              <StatusPill kind="in-development">Kivi {kiviDownload.version} · Apple silicon · ZIP</StatusPill>
            </div>
          </div>
          <div id="demo" className="kivi-hero-stage rise-load">
            <KiviRun />
          </div>
        </div>
      </section>

      <section className="kivi-section kivi-statement" aria-label="Why I’m building Kivi">
        <div className="container">
          <SplitText as="p" className="kivi-statement-line">
            When AI does data work across chats and tools, it’s hard to tell what actually ran.
          </SplitText>
        </div>
      </section>

      <section className="kivi-section" aria-labelledby="principles-title">
        <div className="container">
          <div className="kivi-head">
            <SplitText id="principles-title">How it works</SplitText>
            <p>The ideas the app is built on, from handing off a task to checking the result.</p>
          </div>
          <Reveal as="ol" className="ledger kivi-ledger" stagger amount={0.15}>
            {principles.map((item) => (
              <li key={item.title} className="ledger-row kivi-ledger-row" data-reveal-item>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="use-cases" className="kivi-section" aria-labelledby="uses-title">
        <div className="container">
          <div className="kivi-head">
            <SplitText id="uses-title">What you could use it for</SplitText>
            <p>Data and ML jobs that end in a change someone has to review and run.</p>
          </div>
          <Reveal as="ul" className="kivi-uses" stagger>
            {useCases.map((item) => (
              <li key={item.title} data-reveal-item>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="contact" className="kivi-section kivi-close" aria-labelledby="close-title">
        <div className="container kivi-close-grid">
          <div className="kivi-close-copy">
            <SplitText id="close-title">Try Kivi on your Mac.</SplitText>
            <p>Version {kiviDownload.version} is available for Macs with Apple silicon.</p>
            <div className="kivi-actions">
              <DownloadKivi />
              <a className="btn--text-inline" href="mailto:sagardas.work@gmail.com?subject=Kivi">Email me about Kivi</a>
            </div>
          </div>
          <div className="kivi-focus">
            <p className="kivi-focus-label">What I’m working on now</p>
            <Reveal as="ol" stagger>
              {featuredProject.highlights.map((highlight) => (
                <li key={highlight} data-reveal-item>{highlight}</li>
              ))}
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}
