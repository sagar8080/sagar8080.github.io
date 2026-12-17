import { pageMetadata, pages } from '@/lib/seo'
import KiviProduct from './KiviProduct'

export const metadata = pageMetadata(pages['/products/kivi/'])

export default function Page() {
  return <KiviProduct />
}
