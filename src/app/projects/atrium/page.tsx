import type { Metadata } from 'next'
import { CaseStudy, CaseStudyData } from '@/components/site/CaseStudy'

export const metadata: Metadata = {
  title: 'Atrium, a case study by Sagar Das',
  description: 'How I’m designing Atrium, a tool that answers questions from company documents with citations, follows document permissions, and says when it doesn’t know.',
}

const data: CaseStudyData = {
  title: 'Atrium. Answers from your company’s documents, with sources.',
  status: 'In development',
  oneLine:
    'A tool that answers questions from a team’s own documents, links each answer to the passage it came from, only uses documents the person is allowed to read, and says so when it can’t find an answer.',
  tags: ['Enterprise knowledge', 'Citations', 'Access control'],

  problem:
    'Most companies keep what they know in documents scattered across drives, wikis and inboxes. Search either gives you a list of keyword matches or an AI answer you can’t check. I think an answer you can’t check is worse than no answer, so Atrium is built around sources.',

  constraints: [
    'Every citation opens the paragraph it came from.',
    'Permissions apply to answers as well as search results. If you can’t open a document, it can’t be used in your answer.',
    'If the documents don’t answer the question, Atrium says so.',
    'A team should get a useful answer within minutes of connecting its documents.',
  ],

  overview: [
    'Teams connect the documents they already have and ask questions. Each answer comes with citations and only uses what the reader can access. If there isn’t enough in the documents, Atrium says it doesn’t know instead of guessing.',
    'It’s for teams where a wrong answer is expensive: legal, finance, security and customer success.',
  ],

  decisions: [
    {
      decision: 'Let it say “I don’t know”',
      why:
        'People stop trusting a tool after one confident wrong answer. Declining when the sources are thin is what makes the rest of its answers usable.',
    },
    {
      decision: 'Check permissions while answering',
      why:
        'Security teams shut down search tools that ignore document permissions. Atrium checks access while it builds each answer, instead of filtering the results afterwards.',
    },
    {
      decision: 'Link every claim to its source',
      why:
        'People only trust answers they can check. Linking each claim to the exact passage also gives the team an easy way to judge whether Atrium is any good.',
    },
  ],

  outcome: [
    'In development. I’m in early conversations with teams about being design partners.',
  ],

  current:
    'In development. If your team’s documents or permissions don’t work well with general AI search tools and you’d like to be a design partner, email me.',

  links: [
    {
      label: 'Email about becoming a design partner',
      href: 'mailto:sagardas.work@gmail.com?subject=Atrium%20design%20partner',
      accent: true,
    },
    { label: 'Other projects', href: '/projects' },
  ],
}

export default function Page() {
  return <CaseStudy data={data} />
}
