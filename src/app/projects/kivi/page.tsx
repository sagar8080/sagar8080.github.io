import { pageMetadata, pages } from '@/lib/seo'
import { kiviDownload } from '@/lib/products'
import { CaseStudy, CaseStudyData } from '@/components/site/CaseStudy'

export const metadata = pageMetadata(pages['/projects/kivi/'])

const data: CaseStudyData = {
  title: 'Kivi. A desktop app for delegating data and ML work.',
  status: 'In development',
  oneLine:
    'A local-first app for handing data, AI and ML tasks to an agent while keeping the goal, the approvals and the record of what ran in one place.',
  tags: ['Data, AI and ML', 'Delegated work', 'Local-first'],

  problem:
    'Getting an answer from an AI model is usually the start of a data task, not the end. One investigation can involve queries, pipeline changes, model runs, approvals and remote jobs. When that is spread across chat windows and tools, you end up piecing together what was asked, what was approved and what actually ran. Kivi keeps all of that with the task from start to finish.',

  constraints: [
    'A task and its history can’t depend on one chat, one model or one window.',
    'People, agents and scripts get the same tools, under the same permissions and cost limits.',
    'Project files live on disk and in version control. Credentials stay out of the project.',
    'No data scans that nobody asked for, and no raw data sent to a model unless you allow it.',
    'Check whether the task actually worked, and find out what happened to an unclear step before retrying it.',
  ],

  overview: [
    'Kivi is a desktop app organized around projects. A project holds data connections, analysis, pipelines, ML work and AI tools. Each task starts with a goal and its limits, and the plan, the proposed changes, the run and the checks all attach to that goal.',
    'State lives in a project host, not in the chat. A small Rust core handles permissions, budgets, approvals and the task log. Separate services provide the data and ML tools, and the app gives you editors, review screens and the history of each task.',
  ],

  decisions: [
    {
      decision: 'The task is the main unit, not the chat',
      why:
        'A chat is just one way to work on a task. The task has to keep its definition of done, its plan revisions, its attempts and their results when the chat changes or the work pauses for approval.',
    },
    {
      decision: 'Check limits where the work runs',
      why:
        'Permissions, budgets and approvals are checked by the part of the system that runs the work, not by the model or the UI. Swapping the model or the interface doesn’t change the rules.',
    },
    {
      decision: 'Keep the work in files',
      why:
        'Pipelines, models, dashboards and rules are files you can read, diff and commit like code. Run history is stored separately, so the files stay clean and reusable.',
    },
    {
      decision: 'Checking and recovery are part of the task',
      why:
        'A tool call that returns without an error doesn’t mean the task worked. Checks are tied to the definition of done, and a step with an unclear result is looked into before it is retried, so nothing important runs twice.',
    },
  ],

  outcome: [
    'Kivi started as an analytics workspace and grew into a broader app for handing off data, AI and ML work, built around one shared project and one place where permissions are checked.',
    'Right now I’m working on picking up cleanly after an interruption, making changes easy to review, and keeping proof that a task actually worked.',
  ],

  current:
    'In development, Mac first. Long-running tasks, recovery after a crash, and the app itself are what I’m building and testing now.',

  links: [
    { label: 'Download Kivi for Mac (Apple silicon)', href: kiviDownload.href, external: true, accent: true },
    { label: 'Try the Kivi demo', href: '/products/kivi/#demo' },
    { label: 'How to model approvals', href: '/writing/approval-needs-a-data-model/' },
    { label: 'Email about Kivi', href: 'mailto:sagardas.work@gmail.com?subject=Kivi' },
  ],
}

export default function Page() {
  return <CaseStudy data={data} />
}
