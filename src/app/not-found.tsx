import Link from 'next/link'
import SplitText from '@/components/motion/SplitText'

export default function NotFound() {
  return (
    <section className="theme-page">
      <div className="theme-content folio-page-heading not-found">
        <SplitText as="h1" trigger="load">Page not found</SplitText>
        <p className="section-lede rise-load">
          It may have moved, or the link may be wrong. Try one of these instead.
        </p>

        <ul className="not-found-links">
          {[
            { href: '/', label: 'Home' },
            { href: '/projects', label: 'Projects' },
            { href: '/products/kivi', label: 'Kivi' },
            { href: '/products/buntini', label: 'Buntini' },
            { href: '/writing', label: 'Writing' },
            { href: '/contact', label: 'Contact' },
          ].map((it) => (
            <li key={it.href}>
              <Link href={it.href} className="btn--text-inline">
                {it.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
