import type { Metadata } from 'next'
import BuntiniProduct from './BuntiniProduct'

export const metadata: Metadata = {
  title: 'Buntini, a desktop cat for your Mac',
  description: 'Buntini is a desktop cat for the Mac. Chat with it, have it help with small tasks, and pick which AI model it uses. For Apple silicon Macs with macOS 13 or later.',
  openGraph: {
    title: 'Buntini, a desktop cat for your Mac',
    description: 'A desktop cat for the Mac that helps with small tasks, using the AI model you pick.',
    images: [{ url: '/buntini/icon.svg', alt: 'Snowbell, Buntini’s white desktop cat' }],
  },
}

export default function Page() {
  return <BuntiniProduct />
}
