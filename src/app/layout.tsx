import type { Metadata } from 'next'
import Script from 'next/script'
import { Geist, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import './tokens.css'
import './base.css'
import '@/components/motion/motion.css'
import './secondary-theme.css'
import './writing.css'
import SiteNav from '@/components/site/SiteNav'
import SiteFooter from '@/components/site/SiteFooter'
import SiteBackdrop from '@/components/site/SiteBackdrop'
import SmoothScroll from '@/components/site/SmoothScroll'
import CommandMenu from '@/components/motion/CommandMenu'
import { getAllPosts } from '@/lib/writing'
import { origin } from '@/lib/seo'

const geist = Geist({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
  weight: ['400'],
})

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : {},
  },
  title: 'Sagar Das, data and AI engineer',
  description:
    'Sagar Das is a data and AI engineer. He builds data pipelines, lakehouses and AI agents, and writes about them.',
  keywords:
    'Data Engineer, AI Engineer, Data Platforms, Lakehouse, Retrieval, Kivi, Buntini, Stashed',
  authors: [{ name: 'Sagar Das' }],
  openGraph: {
    title: 'Sagar Das, data and AI engineer',
    description:
      'Data pipelines, lakehouses and AI agents, and essays about building them.',
    type: 'website',
  },
}

export const viewport = { colorScheme: 'light' }

// Set before first paint: lets motion.css hold reveal start states only when scripting runs.
const MOTION_GATE = "document.documentElement.classList.add('js');try{if(localStorage.getItem('motion')==='paused')document.documentElement.dataset.motion='paused'}catch(e){}"

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const posts = (await getAllPosts())
    .filter((post) => post.status !== 'archive')
    .map(({ slug, title, date }) => ({ slug, title, date }))

  return (
    <html lang="en" className={`${geist.variable} ${jetbrainsMono.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_GATE }} />
      </head>
      <body className="min-h-screen flex flex-col">
        {process.env.UMAMI_WEBSITE_ID && (
          <Script
            src="https://cloud.umami.is/script.js"
            data-website-id={process.env.UMAMI_WEBSITE_ID}
            data-domains="sagardas.info"
            strategy="lazyOnload"
          />
        )}
        <SiteBackdrop>
          <SmoothScroll />
          <SiteNav />
          <main id="main-content" tabIndex={-1} className="relative z-10 flex-1">
            {children}
          </main>
          <div className="relative z-10">
            <SiteFooter />
          </div>
          <CommandMenu posts={posts} />
        </SiteBackdrop>
      </body>
    </html>
  )
}
