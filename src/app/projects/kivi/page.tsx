import { pageMetadata, pages } from '@/lib/seo'
import { kiviDownload } from '@/lib/products'
import { CaseStudy, type CaseStudyData } from '@/components/site/CaseStudy'

export const metadata = pageMetadata(pages['/projects/kivi/'])

const data: CaseStudyData = {
  title: 'Kivi. From a source table to a result you can check.',
  status: 'Shipped',
  oneLine: 'I built Kivi for macOS so I could inspect a pipeline, query its output and test the result in the same project.',
  tags: ['Rust', 'TypeScript', 'SQL', 'Data engineering', 'ML and AI'],

  problem:
    'A chart of January taxi pickups needs just 31 numbers. To trust those numbers, I want to see which trips were included, where the filter ran and how many rows made it through each step. I wanted the path back to the source to stay visible while I worked.',

  constraints: [
    'Keep the graph and the SQL side by side so a reviewer can follow each transformation.',
    'Let someone try a local CSV without configuring a cloud account or a model.',
    'Preserve identifiers across batch predictions so each score can be checked against its input.',
    'Show proposed changes and their target before applying them.',
  ],

  overview: [
    'Each project has a single host, kivid. The desktop app, agents and automation use the same operations through a typed client. A project folder keeps the connections, work and run history together.',
    'In the January example, the pipeline reads 3,475,226 NYC taxi records. The date filter keeps 3,475,204 trips. A second SQL step groups those pickups by day, and the final step publishes 31 rows. Select any step to sample its output or rerun the pipeline from there.',
  ],

  decisions: [
    {
      decision: 'Put row counts on the canvas',
      why: 'The filter removed 22 records. A single output count would hide that detail. Each step shows its own row count and duration, and Split view puts the SQL next to the graph.',
    },
    {
      decision: 'Keep predictions queryable',
      why: 'In a separate order example, I carried order_id through batch prediction. A SQL query against numeric_check.scores shows which order received each score. Counting rows, distinct IDs and populated predictions gives three checks against the original six orders.',
    },
    {
      decision: 'Test the questions the guide should decline',
      why: 'The taxi field guide can explain why cash tips are missing and cite the passage in tips.md. It has no information about returning a lost umbrella. Both questions belong in the evaluation set.',
    },
    {
      decision: 'Separate cloud design from deployment',
      why: 'Connecting Cloud Storage to BigQuery on the canvas generated Terraform locally. I could inspect the bucket’s public access settings before committing to any infrastructure. The example deployed no cloud resources.',
    },
  ],

  outcome: [
    'The January pipeline produced one total per day. In the separate document test, revision 2 of the field guide passed all 14 cases. Ten answers cited a passage and the guide declined the other four requests.',
    'The desktop tour shows these examples alongside a failed data quality rule, a metric check and the run history.',
  ],

  current: `Kivi ${kiviDownload.version} is available for Apple silicon Macs. The sample chart runs locally. Cloud operations require a configured account and permissions.`,

  links: [
    { label: 'Download Kivi for Mac (Apple silicon)', href: kiviDownload.href, external: true, accent: true },
    { label: 'Watch the 41-second tour', href: '/products/kivi/#demo' },
    { label: 'Chart the sample orders', href: '/products/kivi/#sample' },
    { label: 'Email about Kivi', href: 'mailto:sagardas.work@gmail.com?subject=Kivi' },
  ],
}

export default function Page() {
  return <CaseStudy data={data} />
}
