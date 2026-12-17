import { pageMetadata, pages } from '@/lib/seo'
import SplitText from '@/components/motion/SplitText'
import ProductGallery from './ProductGallery'
import './products.css'

export const metadata = pageMetadata(pages['/products/'])

export default function ProductsPage() {
  return (
    <div className="container products-page">
      <header className="field-heading">
        <SplitText as="h1" trigger="load">Products</SplitText>
      </header>
      <ProductGallery />
    </div>
  )
}
