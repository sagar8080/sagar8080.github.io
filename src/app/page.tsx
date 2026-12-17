import { pageMetadata, pages, person } from '@/lib/seo'
import StructuredData from '@/components/site/StructuredData'
import Portfolio from './Portfolio'
import { getAllPosts } from '@/lib/writing'

export const metadata = pageMetadata(pages['/'])

export default async function HomePage() {
  const all = await getAllPosts()
  const recentPosts = all
    .filter((post): post is typeof post & { status: 'draft' | 'published' } =>
      post.status === 'published' || post.status === 'draft'
    )
    .slice(0, 3)
    .map(({ slug, title, date, status }) => ({ slug, title, date, status }))

  const essayCount = all.filter((post) => post.status === 'published').length

  return <>
    <StructuredData data={{ '@type': 'ProfilePage', mainEntity: person, url: person.url }} />
    <Portfolio recentPosts={recentPosts} essayCount={essayCount} />
  </>
}
