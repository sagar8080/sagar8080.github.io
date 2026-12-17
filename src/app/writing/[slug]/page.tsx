import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import { mdxComponents } from '@/components/site/MdxComponents'
import ReadingProgress from '@/components/site/ReadingProgress'
import SectionMarkers from '@/components/site/SectionMarkers'
import SplitText from '@/components/motion/SplitText'
import { getAllPosts, getPostBySlug, getPostSlugs } from '@/lib/writing'
import { getArticleHeadings, remarkSectionIds } from '@/lib/writing-outline'
import StructuredData from '@/components/site/StructuredData'
import { articlePage, origin, pageMetadata, person, preview } from '@/lib/seo'

export async function generateStaticParams() {
  return (await getPostSlugs()).map(slug => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) return {}
  if (post.status !== 'published') {
    return { title: post.title, description: post.excerpt, robots: { index: false } }
  }
  return pageMetadata(articlePage(post))
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()
  const all = await getAllPosts()
  const index = all.findIndex(p => p.slug === slug)
  const newer = index > 0 ? all[index - 1] : null
  const older = index < all.length - 1 ? all[index + 1] : null
  const series = post.series ? all.filter(p => p.series === post.series).sort((a, b) => (a.seriesOrder ?? 0) - (b.seriesOrder ?? 0)) : []
  const nextInSeries = series.find(p => p.seriesOrder === (post.seriesOrder ?? 0) + 1)
  const headings = getArticleHeadings(post.content)
  const { path, link } = articlePage(post)

  return (
    <article className="theme-page theme-article" id="article-top">
      {post.status === 'published' && <StructuredData data={{
        '@type': 'BlogPosting', headline: post.title, description: post.excerpt,
        author: person, datePublished: post.date, image: preview(path), mainEntityOfPage: origin + path,
      }} />}
      <ReadingProgress />
      <div className="article-content">
        <Link href="/writing" className="reader-back btn--text-inline">All writing</Link>
        <header className="reader-header">
          <div className="reader-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time><span>{post.readingTime} min read</span>
            {post.status !== 'published' && <span className="entry-status">{post.status === 'draft' ? 'Draft' : 'Archive'}</span>}
          </div>
          <SplitText as="h1" trigger="load">{post.title}</SplitText>
          <p className="reader-deck rise-load">{post.excerpt}</p>
          <p className="reader-byline">By <Link href="/" rel="author">Sagar Das</Link> · Senior Data Engineer</p>
          {post.tags && <ul className="reader-tags">{post.tags.map(tag => <li key={tag}><Link href={`/writing/?q=${encodeURIComponent(tag)}`}>{tag.replace(/-/g, ' ')}</Link></li>)}</ul>}
          {series.length > 0 && (
            <details className="reader-series">
              <summary><span>{post.series}</span><span>Part {post.seriesOrder} of {series.length}</span></summary>
              <ol>{series.map(p => <li key={p.slug}><Link href={`/writing/${p.slug}`} aria-current={p.slug === slug ? 'page' : undefined}><span>{p.seriesOrder}</span>{p.title}</Link></li>)}</ol>
            </details>
          )}
        </header>
        <div className={`reader-layout${headings.length < 2 ? ' reader-layout-solo' : ''}`}>
          <SectionMarkers headings={headings} />
          <div className="article-body">
            {post.mediumUrl && <aside className="reader-notice">{post.status === 'archive' ? 'From the archive.' : 'Originally published on Medium.'} <a href={post.mediumUrl} target="_blank" rel="noopener noreferrer">Read the original on Medium<span className="visually-hidden"> (opens in a new tab)</span></a></aside>}
            {post.status === 'draft' && <aside className="reader-notice">This is a draft and may change.</aside>}
            <div className="prose prose-host reader-prose max-w-none">
              <MDXRemote source={post.content} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm, remarkSectionIds] } }} />
            </div>
            <footer className="reader-end">
              {link && <p><Link className="btn--text-inline" href={link[0]}>{link[1]}</Link></p>}
              <a className="btn--text-inline" data-umami-event="article-email" href={`mailto:sagardas.work@gmail.com?subject=${encodeURIComponent(post.title)}`}>Have thoughts on this? Email me.</a>
            </footer>
            {nextInSeries && <Link className="reader-next-series" href={`/writing/${nextInSeries.slug}`}><span>Next in the series, part {nextInSeries.seriesOrder}</span><strong>{nextInSeries.title}</strong></Link>}
            {((newer && newer.slug !== nextInSeries?.slug) || (older && older.slug !== nextInSeries?.slug)) && <nav className="reader-more" aria-label="More writing">
              {newer && newer.slug !== nextInSeries?.slug ? <Link href={`/writing/${newer.slug}`}><span>Newer</span><strong>{newer.title}</strong></Link> : <span />}
              {older && older.slug !== nextInSeries?.slug && <Link href={`/writing/${older.slug}`}><span>Older</span><strong>{older.title}</strong></Link>}
            </nav>}
          </div>
        </div>
      </div>
    </article>
  )
}

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
