import { pageMetadata, pages } from '@/lib/seo'
import { PageHeader } from '@/components/site/Atoms'
import WritingTimeline from '@/components/site/WritingTimeline'
import { getAllPosts } from '@/lib/writing'

export const metadata = pageMetadata(pages['/writing/'])

export default async function WritingIndex() {
  const posts = await getAllPosts()
  return (
    <div className="theme-page theme-writing">
      <div className="theme-content writing-content">
        <PageHeader title="Writing" />
        <WritingTimeline posts={posts.map(({ content, ...post }) => ({
          ...post,
          searchText: content.replace(/```[\s\S]*?```/g, '').replace(/<[^>]*>/g, ' '),
        }))} />
      </div>
    </div>
  )
}
