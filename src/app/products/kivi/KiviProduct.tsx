import Link from 'next/link'
import { Download } from 'lucide-react'
import SplitText from '@/components/motion/SplitText'
import Reveal from '@/components/motion/Reveal'
import { kiviDownload } from '@/lib/products'
import KiviTour from './KiviTour'
import './kivi.css'

const workflows = [
  ['Pipelines', 'Start with a file, database or cloud connection. In the taxi example, two SQL steps filter January pickups and group them by day. Split view shows the SQL beside the graph, with row counts and timings for each step.'],
  ['Analytics', 'Ask a question about a table and save the answer with its source. Open a notebook to work through the calculation, or save a chart to a dashboard and schedule a report.'],
  ['Data quality', 'Check a metric against a known value. If a rule fails, open the incident to see the offending table, the run that triggered it and how earlier failures were resolved.'],
  ['Machine learning', 'Train a model, compare versions and score a table in batches. Carry the order ID through prediction so you can join each score back to its order in SQL.'],
  ['AI evaluations', 'The taxi field guide cites the passage that explains why cash tips are missing. In a 14-question test, it cited sources for ten answers and declined four questions the guide couldn’t answer.'],
  ['Infrastructure and ops', 'Draw an AWS or Google Cloud setup and inspect the Terraform files Kivi generates locally. Check the target, cost and plan before applying changes. Open a run to compare logs and outputs.'],
]

export default function KiviProductPage() {
  return (
    <div className="container kivi">
      <nav className="product-crumb" aria-label="Breadcrumb">
        <Link href="/products">Products</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Kivi</span>
      </nav>

      <div className="kivi-hero">
        <header>
          <SplitText as="h1" trigger="load">Kivi</SplitText>
          <div className="rise-load">
            <p className="lead">A Mac workspace for data engineering, analytics, machine learning and AI.
              Build pipelines on a canvas or in SQL, check the results against your data and review changes before they run.</p>
            <div className="kivi-actions">
              <a className="btn" href={kiviDownload.href}>
                <Download size={17} aria-hidden /> Download Kivi for Mac
              </a>
              <Link className="btn--text-inline" href="/projects/kivi">Case study</Link>
            </div>
            <p className="kivi-note">Version {kiviDownload.version} · Apple silicon · ZIP</p>
          </div>
        </header>
        <KiviTour />
      </div>

      <section className="kivi-section" aria-labelledby="workflows">
        <SplitText id="workflows">Inside the workspace</SplitText>
        <Reveal as="ul" className="kivi-workflows" stagger amount={0.1}>
          {workflows.map(([title, detail]) => (
            <li key={title} data-reveal-item><h3>{title}</h3><p>{detail}</p></li>
          ))}
        </Reveal>
      </section>

      <section className="kivi-section kivi-example" aria-labelledby="sample">
        <div>
          <SplitText id="sample">Chart six orders</SplitText>
          <p>Try the regional breakdown from the tour with a local CSV. You can do this offline.</p>
          <ol>
            <li>Create a project folder. In Data → Connections, add a local file and select <code>orders.csv</code>.</li>
            <li>Name the connection <code>sales</code> and add the <code>orders</code> table.</li>
            <li>In Explore data, choose <code>sales.orders</code> and Bar chart. Set the X axis to <code>region</code>, count rows and select Run.</li>
          </ol>
          <a className="btn btn--line" href="/kivi/orders.csv" download><Download size={16} aria-hidden /> Download sample CSV</a>
        </div>
        <figure className="kivi-chart">
          <figcaption>Orders by region</figcaption>
          <div className="kivi-bars">
            {Object.entries({ East: 3, South: 1, West: 2 }).map(([region, count]) => (
              <div key={region}>
                <span>{count}</span><i style={{ height: count * 44 }} aria-hidden />
                <span>{region}</span>
              </div>
            ))}
          </div>
        </figure>
      </section>

      <section id="contact" className="kivi-section kivi-actions">
        <a className="btn" href={kiviDownload.href}><Download size={17} aria-hidden /> Download Kivi for Mac</a>
        <a className="btn--text-inline" href="mailto:sagardas.work@gmail.com?subject=Kivi">Email me about Kivi</a>
      </section>
    </div>
  )
}
