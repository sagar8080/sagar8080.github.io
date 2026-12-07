import type { Metadata } from 'next'
import KiviProduct from './KiviProduct'

export const metadata: Metadata = {
  title: 'Kivi: hand data and ML work to an agent, and check what ran',
  description: 'Kivi is a Mac app in development for handing data, AI and ML tasks to an agent. You set the goal and the limits, approve its changes, and keep a log of what ran.',
}

export default function Page() {
  return <KiviProduct />
}
