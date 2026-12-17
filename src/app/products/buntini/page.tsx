import { pageMetadata, pages } from '@/lib/seo'
import BuntiniProduct from './BuntiniProduct'

export const metadata = pageMetadata(pages['/products/buntini/'])

export default function Page() {
  return <BuntiniProduct />
}
