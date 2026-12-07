import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/site/Atoms'
import { buntini } from '@/lib/buntini'
import './download.css'

export const metadata: Metadata = {
  title: 'Download Buntini for macOS, by Sagar Das',
  description: 'Download the latest Buntini disk image for Apple silicon Macs with macOS 13 or later.',
  robots: { index: false },
}

export default function Page() {
  return (
    <section className="theme-page theme-download">
      {/* GitHub Pages is a static export; refresh provides a stable custom URL. */}
      <meta httpEquiv="refresh" content={`0;url=${buntini.downloadUrl}`} />
      <div className="theme-content download-page">
        <PageHeader
          title="Buntini is downloading"
          lede="The download should start in a moment. If it doesn’t, use the button below. Then open the disk image and drag Buntini into Applications."
        />
        <p className="download-requirements">{buntini.requirements}. Apple Intelligence requires macOS 26.</p>
        <div className="download-actions">
          <a className="btn btn--md" href={buntini.downloadUrl}>Download the macOS installer</a>
          <Link href="/products/buntini" className="btn--text-inline">Back to Buntini</Link>
        </div>
        <a href={buntini.releasesUrl} className="btn--text-inline download-notes">Release notes and checksums</a>
      </div>
    </section>
  )
}
