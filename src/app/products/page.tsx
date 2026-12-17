import type { Metadata } from 'next'
import SplitText from '@/components/motion/SplitText'
import ProductGallery from './ProductGallery'
import './products.css'

export const metadata: Metadata = {
  title: 'Products by Sagar Das',
  description: 'Try Kivi’s data agent, meet Buntini the desktop cat and explore personal finance with Stashed. Watch demos and download the apps.',
}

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
