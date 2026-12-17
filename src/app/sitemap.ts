import type { MetadataRoute } from 'next'
import { origin, publicPages } from '@/lib/seo'

export const dynamic = 'force-static'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await publicPages()).map(({ path }) => ({ url: origin + path }))
}
