import { ArrowUp } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { BackdropControl } from '@/components/site/SiteBackdrop'
import { CommandMenuHint } from '@/components/motion/CommandMenu'

// A compact band: who this is and where to go on one line, then the year and
// the two site controls (search, motion) under a hairline.
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <div className="site-footer-top">
          <div className="site-footer-id">
            <p className="site-footer-name">Sagar Das</p>
            <p className="site-footer-role">Data and AI engineer</p>
          </div>

          <nav aria-label="Footer">
            <ul className="site-footer-links">
              <li><FooterLink href="/products">Products</FooterLink></li>
              <li><FooterLink href="/projects">Projects</FooterLink></li>
              <li><FooterLink href="/writing">Writing</FooterLink></li>
              <li><FooterLink href="/#photographs">Photos</FooterLink></li>
              <li><FooterLink href="/resume">Résumé</FooterLink></li>
              <li><FooterLink href="/contact">Contact</FooterLink></li>
              <li><FooterLink href="https://github.com/sagar8080" external>GitHub</FooterLink></li>
            </ul>
          </nav>
        </div>

        <div className="site-footer-base">
          {/* The year is intentionally always-current at view time. For static
              export the build-time HTML and the client render can disagree
              (different year, different timezone), so suppress the React
              hydration warning on this single element. */}
          <p suppressHydrationWarning>© {new Date().getFullYear()} Sagar Das</p>
          <div className="site-footer-tools">
            <CommandMenuHint className="site-footer-search" />
            <BackdropControl />
            <a href="#main-content" className="footer-up">Back to top <ArrowUp size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterLink({
  href,
  external,
  children,
}: {
  href: string
  external?: boolean
  children: ReactNode
}) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    )
  }

  return <Link href={href}>{children}</Link>
}
