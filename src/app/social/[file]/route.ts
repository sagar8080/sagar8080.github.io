import { ImageResponse } from 'next/og'
import { publicPages, cardFile } from '@/lib/seo'
import { card } from './card'

export const dynamic = 'force-static'

export async function generateStaticParams() {
  return (await publicPages()).map(page => ({ file: cardFile(page.path) }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const page = (await publicPages()).find(p => cardFile(p.path) === file)
  if (!page) return new Response(null, { status: 404 })
  return new ImageResponse(await card(page), { width: 1200, height: 630 })
}
