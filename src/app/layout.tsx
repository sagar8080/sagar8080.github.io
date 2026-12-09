import type { Metadata } from 'next'
import { Geologica, JetBrains_Mono } from 'next/font/google'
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

// Geologica, variable, with its sharpened-corner axis for the heads.
const geologica = Geologica({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
  axes: ['SHRP'],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
  weight: ['400'],
})

export const metadata: Metadata = {
  metadataBase: new URL('https://sagar8080.github.io'),
  title: 'Sagar Das, data and AI engineer',
  description:
    'Sagar Das is a data and AI engineer. He builds data pipelines, lakehouses and AI agents, and writes about them.',
  keywords:
    'Data Engineer, AI Engineer, Data Platforms, Lakehouse, Retrieval, Kivi, Buntini',
  authors: [{ name: 'Sagar Das' }],
  openGraph: {
    title: 'Sagar Das, data and AI engineer',
    description:
      'Data pipelines, lakehouses and AI agents, and essays about building them.',
    type: 'website',
  },
}

export const viewport = { colorScheme: 'dark' }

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
    <html lang="en" className={`${geologica.variable} ${jetbrainsMono.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_GATE }} />
      </head>
      <body className="min-h-screen flex flex-col">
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
