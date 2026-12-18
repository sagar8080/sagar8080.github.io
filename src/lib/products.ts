import { buntini } from './buntini'

type CaseStudy = {
  slug: 'kivi' | 'buntini' | 'atrium' | 'relay'
  title: string
  status: 'shipped' | 'in-development'
  statusLabel: string
  oneLine: string
  tags: string[]
  productHref?: string
  githubHref?: string
  githubLabel?: string
}

const kiviVersion = '0.1.0'
export const kiviDownload = {
  version: kiviVersion,
  href: `https://pub-7907443de1264cea888256247dc47b41.r2.dev/macos/arm64/${kiviVersion}/Kivi-${kiviVersion}.zip`,
} as const

const kivi = {
  slug: 'kivi',
  title: 'Kivi',
  status: 'in-development',
  statusLabel: 'In development, macOS first',
  oneLine:
    'Delegate data and ML tasks to an AI agent on your Mac. Review changes and see exactly what ran.',
  tags: ['Data, AI and ML', 'Delegated work', 'Local-first'],
  productHref: '/products/kivi',
} as const satisfies CaseStudy

const buntiniProduct = {
  slug: 'buntini',
  title: 'Buntini',
  status: 'shipped',
  statusLabel: 'Available for macOS',
  oneLine: 'A desktop cat for macOS that helps with reminders, timers and email drafts using the AI model you choose.',
  tags: ['macOS', 'Personal AI', 'Local-first'],
  productHref: '/products/buntini',
  githubHref: buntini.repository,
  githubLabel: 'Source on GitHub',
} as const satisfies CaseStudy

export const stashed = {
  slug: 'stashed',
  title: 'Stashed',
  status: 'shipped',
  oneLine: 'Trace a change in spending back to individual purchases and see how a new habit could bring a savings goal closer.',
  productHref: '/products/stashed',
  trailerHref: '/products/stashed#video',
  walkthroughHref: '/products/stashed?video=walkthrough#video',
  githubHref: 'https://github.com/sagar8080/stashed',
} as const

export const products = [kivi, buntiniProduct, stashed]
export type Product = (typeof products)[number]

export const caseStudies: CaseStudy[] = [
  kivi,
  buntiniProduct,
  {
    slug: 'atrium',
    title: 'Atrium',
    status: 'in-development',
    statusLabel: 'In development, phase 2',
    oneLine:
      'Search company documents with AI. Each answer cites a passage you have permission to read.',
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
