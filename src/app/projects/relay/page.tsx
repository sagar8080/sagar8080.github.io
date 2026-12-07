import type { Metadata } from 'next'
import { CaseStudy, CaseStudyData } from '@/components/site/CaseStudy'

export const metadata: Metadata = {
  title: 'Relay, a case study by Sagar Das',
  description: 'How I’m designing Relay, a review and context tool for engineering teams that write code with AI tools.',
}

const data: CaseStudyData = {
  title: 'Relay. Code review for teams that write code with AI tools.',
  status: 'In development',
  oneLine:
    'A tool for engineering teams that write a lot of their code with AI. It keeps the context with each change and shows reviewers which checks actually ran.',
  tags: ['AI engineering', 'Team context', 'Review'],

  problem:
    'In the teams I’ve seen adopt AI coding tools, writing code soon stops being the slow part. Checking it becomes the slow part: who wrote it, with what context, and whether anyone tested it. Decisions end up in DMs and reviews get thinner. Relay is about that review and coordination work, not about generating more code.',

  constraints: [
    'People and agents share context without anyone writing status updates.',
    'You can see that a check ran instead of taking someone’s word for it.',
    'Code, decisions and discussions stay inside the team.',
    'It works with the AI coding tools a team already uses.',
  ],

  overview: [
    'Each change carries its context with it: the task, the decisions made along the way, and the checks that ran. Reviewers can see what was tested without re-running everything.',
    'It’s for teams that already move faster with AI tools and are starting to struggle to review all of it.',
  ],

  decisions: [
    {
      decision: 'Show what was tested',
      why:
        'AI tools produce a lot of code that looks right. Reviewers need to see quickly what was actually tested and what was only claimed. Most of the interface is built around that.',
    },
    {
      decision: 'Keep context with the change',
      why:
        'The more tools a team uses, the more decisions get lost in chat threads. Relay keeps the context attached to the change as it moves between tools, agents and people.',
    },
    {
      decision: 'Write the review rules down',
      why:
        'Unwritten habits fall apart during an incident. Relay stores the team’s review rules, so they don’t depend on who happens to be reviewing that week.',
    },
  ],

  outcome: [
    'In development. I’m talking with teams that use several AI coding tools at once.',
  ],

  current:
    'In development. If your team is producing more AI-written code than it can review, I’d like to hear from you.',

  links: [
    {
      label: 'Email about early access',
      href: 'mailto:sagardas.work@gmail.com?subject=Relay%20early%20access',
      accent: true,
    },
  ],
}

export default function Page() {
  return <CaseStudy data={data} />
}
