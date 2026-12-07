import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/Atoms'
import WritingTimeline from '@/components/site/WritingTimeline'
import { getAllPosts } from '@/lib/writing'

export const metadata: Metadata = {
  title: 'Writing by Sagar Das',
  description: 'Essays on AI agents, data systems and architecture. Search the archive or browse it by year and month.',
}

export default async function WritingIndex() {
  const posts = await getAllPosts()
  return (
    <div className="theme-page theme-writing">
      <div className="theme-content writing-content">
        <PageHeader
          title="Writing"
          lede="Essays about AI agents, data engineering and the things I build. Search them or browse by date."
        />
        <WritingTimeline posts={posts.map(({ content, ...post }) => ({
          ...post,
          searchText: content.replace(/```[\s\S]*?```/g, '').replace(/<[^>]*>/g, ' '),
        }))} />
      </div>
    </div>
  )
}
