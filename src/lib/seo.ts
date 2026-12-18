import type { Metadata } from 'next'
import { getAllPosts, type Post } from './writing'

export const origin = 'https://sagardas.info'

export const person = {
  '@type': 'Person',
  '@id': origin + '/#sagar-das',
  name: 'Sagar Das',
  url: origin + '/',
  jobTitle: 'Senior Data Engineer',
  worksFor: { '@type': 'Organization', name: 'Quantiphi' },
  sameAs: ['https://github.com/sagar8080', 'https://www.linkedin.com/in/sagardas08/', 'https://medium.com/@sgx08'],
}

type Page = { path: string; title: string; description: string; date?: string }

function page(path: string, title: string, description: string): Page {
  return { path, title, description }
}

export const pages = {
  '/': page('/',
    "Sagar Das | Senior Data Engineer · BigQuery, Spark & AI",
    "Sagar Das is a senior data engineer at Quantiphi. Explore his BigQuery and Spark pipelines, healthcare search work, AI agents and apps."),
  '/contact/': page('/contact/',
    "Contact Sagar Das | Senior Data Engineer",
    "Email, LinkedIn and GitHub for Sagar Das, and the kinds of data and AI work he can usually help with."),
  '/products/': page('/products/',
    "Kivi, Buntini and Stashed | Apps by Sagar Das",
    "Build a pipeline with Kivi, meet Buntini the desktop cat and explore personal finance with Stashed. Watch demos and download the apps."),
  '/products/buntini/': page('/products/buntini/',
    "Buntini | Desktop Cat and AI Assistant for Mac",
    "Buntini is a desktop cat for the Mac. Chat with it, have it help with small tasks, and pick which AI model it uses. For Apple silicon Macs with macOS 13 or later."),
  '/products/kivi/': page('/products/kivi/',
    "Kivi | Data Engineering, Analytics, ML and AI for macOS",
    "Build pipelines in SQL or on a canvas, check metrics and evaluate AI answers. Watch the 41-second tour, try a sample CSV or download Kivi for Apple silicon."),
  '/products/stashed/': page('/products/stashed/',
    "Stashed | Open Source Personal Finance App for Mac",
    "See which purchases changed your spending and try out a savings plan. Stashed is open source and keeps your ledger encrypted on your Mac."),
  '/projects/': page('/projects/',
    "Data Engineering & AI Case Studies | Sagar Das",
    "Explore Google Cloud and AWS data pipelines, RAG with document permissions and AI agent controls. Read architecture notes and inspect the code on GitHub."),
  '/projects/atrium/': page('/projects/atrium/',
    "Designing RAG With Document Permissions | Sagar Das",
    "How I’m designing Atrium, a tool that answers questions from company documents with citations, follows document permissions, and says when it doesn’t know."),
  '/projects/buntini/': page('/projects/buntini/',
    "Building a Desktop Assistant With Rust and React | Sagar Das",
    "How I built Buntini, a desktop cat for the Mac that helps with small tasks, lets you pick the AI model, and asks before it acts."),
  '/projects/kivi/': page('/projects/kivi/',
    "Building Kivi’s Data Workspace for macOS | Sagar Das",
    "How Sagar Das built Kivi’s pipeline editor, connected predictions to source records and tested a taxi field guide with 14 questions."),
  '/projects/relay/': page('/projects/relay/',
    "Designing a Review Workflow for AI-Written Code | Sagar Das",
    "How I’m designing Relay, a review and context tool for engineering teams that write code with AI tools."),
  '/writing/': page('/writing/',
    "Data Engineering and AI Agent Articles | Sagar Das",
    "Essays on AI agents, data systems and architecture. Search the archive or browse it by year and month."),
}

export const related = {
  kivi: ['/projects/kivi/', 'How Kivi connects data pipelines, predictions and AI evaluations'],
  atrium: ['/projects/atrium/', 'How Atrium checks access to source documents'],
  relay: ['/projects/relay/', 'How Relay tracks changes in AI-assisted code reviews'],
  buntini: ['/projects/buntini/', 'Inside Buntini’s desktop assistant'],
  nyc: ['https://github.com/sagar8080/data-fusion-engineering', 'Explore the NYC pipeline on GitHub'],
  aws: ['https://github.com/sagar8080/data-prep-for-fintech-loan-analytics', 'Explore the AWS Glue pipeline on GitHub'],
}

const articles: Record<string, [string, keyof typeof related]> = {
  'a-tool-receipt-is-not-a-completed-task': ["How to Verify That an AI Agent Finished a Task", 'kivi'],
  'agent-memory-as-infrastructure': ["How to Store Agent Memory Beyond Chat History", 'relay'],
  'agent-memory-has-to-remember-permissions': ["How AI Agent Memory Should Handle Permissions", 'atrium'],
  'approval-needs-a-data-model': ["How to Model Human Approval for AI Agent Actions", 'kivi'],
  'autonomy-needs-a-resource-model': ["Setting Resource Limits for Autonomous Agents", 'kivi'],
  'database-partitioning': ["Database Partitioning Strategies and Trade-offs", 'aws'],
  'evaluate-the-system-around-the-model': ["Testing Agent Harnesses and Tool Execution", 'kivi'],
  'local-first-semantic-layers': ["Why Build a Local-First Semantic Layer?", 'kivi'],
  'mcp-proxy-as-enforcement-primitive': ["Enforcing AI Tool Permissions With an MCP Proxy", 'kivi'],
  'multiple-agents-need-shared-rules-and-clear-ownership': ["Shared State and Ownership in Multi-Agent Systems", 'relay'],
  'nyc-vehicle-crashes': ["NYC Crash Data Pipeline With PySpark and BigQuery", 'nyc'],
  'refusal-is-the-feature': ["When a RAG System Should Refuse to Answer", 'atrium'],
  'shape-of-a-local-first-data-product': ["Designing a Local-First Data Product", 'kivi'],
  'stopping-an-agent-is-a-systems-problem': ["How to Cancel a Running AI Agent Safely", 'kivi'],
  'the-personal-assistant-test-is-an-ordinary-request': ["Where AI Assistants Need Deterministic Behavior", 'buntini'],
  'tool-selection-is-part-of-the-architecture': ["Designing Tool Contracts for AI Agents", 'kivi'],
  'trust-is-the-next-decades-problem': ["Tracking the Origins of AI-Assisted Engineering Work", 'relay'],
  'what-an-agent-harness-has-to-own': ["What an AI Agent Harness Needs to Manage", 'kivi'],
  'where-i-think-useful-ai-delegation-is-heading': ["Designing a Work Contract for AI Agents", 'kivi'],
  'why-agent-work-needs-a-life-outside-chat': ["Recovering AI Agent Tasks After a Failure", 'relay'],
  'why-metadata-not-raw-data': ["Using Metadata to Limit AI Access to Raw Data", 'kivi'],
}

export function articlePage(post: Post) {
  const [headline, project] = articles[post.slug] ?? [post.title]
  return {
    path: `/writing/${post.slug}/`,
    title: `${headline} | Sagar Das`,
    description: post.excerpt,
    date: post.date,
    link: project ? related[project] : undefined,
  }
}

export async function publicPages(): Promise<Page[]> {
  const posts = await getAllPosts()
  return [...Object.values(pages), ...posts.filter(post => post.status === 'published').map(articlePage)]
}

export function cardFile(path: string) {
  return (path.slice(1, -1).split('/').join('-') || 'home') + '.png'
}

export function preview(path: string) {
  return origin + '/social/' + cardFile(path)
}

export function pageMetadata({ path, title, description, date }: Page): Metadata {
  const url = origin + path
  const images = [{ url: preview(path), width: 1200, height: 630, alt: title }]
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: {
      title, description, url, images, siteName: 'Sagar Das', locale: 'en_US',
      ...(date ? { type: 'article', publishedTime: date, authors: [person.url] } : { type: 'website' }),
    },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
