import type { Metadata } from 'next'
import { CaseStudy, type CaseStudyData } from '@/components/site/CaseStudy'
import { buntini } from '@/lib/buntini'

export const metadata: Metadata = {
  title: 'Buntini, a case study by Sagar Das',
  description: 'How I built Buntini, a desktop cat for the Mac that helps with small tasks, lets you pick the AI model, and asks before it acts.',
}

const data: CaseStudyData = {
  title: 'Buntini. A desktop cat for the Mac that helps with small tasks.',
  status: 'Shipped',
  oneLine: 'An animated cat that lives on your Mac desktop, chats with you, and helps with reminders, timers and drafts, using an on-device or cloud AI model you pick.',
  tags: ['macOS', 'Personal AI', 'Local-first', 'Rust + React'],
  problem: 'Most AI assistants live in a separate window, forget what you were doing, and ask for broad access to your apps. I wanted something friendlier: a character that sits on the desktop, helps with small tasks, and asks before it touches anything.',
  constraints: [
    'The cat should feel alive without getting in the way.',
    'People choose between Apple Intelligence, a local model and a cloud provider.',
    'Conversations and memories stay on the Mac, and API keys go in the macOS Keychain.',
    'Apps are allowed one at a time, and reminders, calendar events, notes and Mail drafts are shown for review before they’re created.',
    'Unfinished tasks keep their inputs and approvals, so they can resume without redoing something that may already have happened.',
  ],
  overview: [
    'Buntini is a cat you can dress up with different coats, eyes and accessories. It wanders around, naps on your windows, and opens a chat when you click it. You can ask it to play music, summarize a page, set a timer or a reminder, or answer questions about apps you’ve allowed.',
    'The interface and the animated cat are React, on top of a Rust desktop app. Small native helpers handle Apple Intelligence, speech and audio, and an MLX worker runs local models. Changing the model changes where the thinking happens; the privacy and permission controls are part of the app either way.',
  ],
  decisions: [
    { decision: 'Make the assistant a character', why: 'You talk to the app through the cat. You can change how it looks and it reacts to you, which makes the assistant easier to approach. The chat and task details are always a click away.' },
    { decision: 'Keep the cat the same when the model changes', why: 'You can use Apple Intelligence, a local Qwen or Gemma model, or a cloud provider. Switching doesn’t change the cat, and the app tells you what each option needs.' },
    { decision: 'Ask before acting', why: 'App access and what gets sent to cloud models are separate settings, and sharing local context with cloud models is off by default. Suggested actions show their details before they run. A clear, direct command runs as asked.' },
    { decision: 'Save tasks so they can resume', why: 'A multi-step request may stop to wait for approval or a missing detail. The saved task keeps its inputs, decisions and confirmed results, and it won’t automatically replay a write it isn’t sure about.' },
  ],
  outcome: [
    'An open-source Mac app, shipped as a Developer ID signed and notarized installer.',
    'It has timers that survive a restart, saved conversations, optional memories and morning briefs, and it works with Calendar, Reminders, Notes, Music and Mail. The demo on this site only shows the interaction; the app itself does the work.',
  ],
  current: 'Available for Apple silicon Macs with macOS 13 or later. Apple Intelligence needs macOS 26. I’m still testing more devices, permission flows and cloud providers, and what it can do depends on the model you pick and the access you give it.',
  links: [
    { label: 'Buntini product page', href: '/products/buntini', accent: true },
    { label: 'Download for macOS', href: buntini.downloadUrl },
    { label: 'Source on GitHub', href: buntini.repository, external: true },
    { label: 'Privacy policy', href: buntini.privacyUrl, external: true },
  ],
}

export default function Page() {
  return <CaseStudy data={data} />
}
