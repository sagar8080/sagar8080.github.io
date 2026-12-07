import Link from 'next/link'

// Static exports cannot use server redirects. The refresh also works without JavaScript.
export default function PageRedirect({ href }: { href: string }) {
  return (
    <section className="theme-page">
      <div className="theme-content folio-page-heading">
        <meta httpEquiv="refresh" content={`0;url=${href}`} />
        <h1>This page has moved</h1>
        <p className="section-lede">Kivi now has its own page.</p>
        <Link href={href} className="btn btn--md">
          Go to Kivi
        </Link>
      </div>
    </section>
  )
}
