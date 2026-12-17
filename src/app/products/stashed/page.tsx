import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Download } from 'lucide-react'
import SplitText from '@/components/motion/SplitText'
import { stashed } from '@/lib/products'
import StashedPlayer from './StashedPlayer'
import SavingsDemo from './SavingsDemo'
import './stashed.css'

const title = 'Stashed, personal finance for Mac'
const description = 'See which purchases changed your spending and try out a savings plan. Stashed is open source and keeps your ledger encrypted on your Mac.'

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    images: [{ url: '/stashed/brag.jpg', alt: 'Stashed compares spending and cash flow across two months.' }],
  },
}

export default function StashedPage() {
  return (
    <div className="container stashed-page">
      <nav className="product-crumb" aria-label="Breadcrumb">
        <Link href="/products">Products</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Stashed</span>
      </nav>

      <div className="stashed-hero">
        <header>
          <div className="stashed-title">
            <Image src="/stashed/icon.png" alt="" width={96} height={96} />
            <SplitText as="h1" trigger="load">Stashed</SplitText>
          </div>
          <div className="rise-load">
            <p className="lead">An open source personal finance app for Mac. Find the purchases behind a change in spending and see how one habit could affect your savings.</p>
            <div className="stashed-actions">
              <a className="btn" href={`${stashed.githubHref}/releases/latest/download/Stashed.zip`}>
                <Download size={17} aria-hidden /> Get Stashed for Mac
              </a>
              <a className="btn btn--line" href={stashed.githubHref}>GitHub <ArrowUpRight size={17} aria-hidden /></a>
            </div>
            <p className="stashed-note">Requires Apple silicon, macOS 27 or later and Touch ID.</p>
          </div>
        </header>
        <StashedPlayer />
      </div>

      <section className="stashed-example" aria-labelledby="savings-title">
        <div>
          <h2 id="savings-title">A little closer to Kyoto</h2>
          <p>In the walkthrough, two extra meals cost $150. What if you put some of that money toward a trip each month?</p>
          <p>Try it with the same fictional numbers. You have $2,400 left to save and already set aside $250 a month.</p>
        </div>
        <SavingsDemo />
      </section>
    </div>
  )
}
