import Link from 'next/link'
import ProductIcon from './ProductIcon'
import CashPreview from './CashPreview'
import { ArrowUpRight, Play, Timer } from 'lucide-react'
import Cat from '@/components/buntini/Cat'
import ProductSurface from '@/components/motion/ProductSurface'
import KiviPlate from '@/components/motion/KiviPlate'
import { buntiniHomeLook } from '@/lib/buntini'
import type { Product } from '@/lib/products'
import './product-card.css'

function Preview({ slug }: Pick<Product, 'slug'>) {
  switch (slug) {
    case 'kivi':
      return <KiviPlate />
    case 'buntini':
      return (
        <div className="product-cat" aria-hidden="true">
          <Cat id="showcaseCat" alive={false} look={buntiniHomeLook} />
          <div className="product-bubble">
            <span><Timer size={16} /> Focus timer</span>
            <strong className="timer-digits">
              {['25:00', '24:59', '24:58', '24:57', '24:56'].map(value => <span key={value}>{value}</span>)}
            </strong>
          </div>
        </div>
      )
    case 'stashed':
      return <CashPreview />
  }
}

export default function ProductCard({ product, compact = false, heading: Heading = 'h2' }: {
  product: Product
  compact?: boolean
  heading?: 'h2' | 'h3'
}) {
  const { slug, title, oneLine, productHref, status } = product
  const primaryAction = slug === 'kivi' ? 'Watch tour' : 'Watch video'
  const previewHref = product.slug === 'stashed'
    ? product.trailerHref
    : `${productHref}#${slug === 'kivi' ? 'demo' : 'walkthrough'}`
  const available = status === 'shipped'
  const steps = compact ? 0 : slug === 'kivi' ? 4 : slug === 'stashed' ? 6 : 0
  return (
    <ProductSurface className={`product-card product-${slug}`} steps={steps}>
      <div className="product-info">
        <div className="product-name">
          <ProductIcon slug={slug} />
          <Heading>
            <Link
              href={productHref}
              aria-label={`${title} product page`}
              aria-description={steps ? 'Use left and right arrows to explore the preview.' : undefined}
            >
              {title}
            </Link>
          </Heading>
          <span className="product-state" data-available={available}>
            {available ? 'Available' : 'In development'}
          </span>
          <ArrowUpRight className="product-arrow" size={22} strokeWidth={1.6} aria-hidden="true" />
        </div>
        <p>{oneLine}</p>
      </div>

      {!compact && <div className="product-preview"><Preview slug={slug} /></div>}

      <div className="product-actions">
        <Link href={previewHref} aria-label={`${primaryAction} for ${title}`}>
          <Play size={14} aria-hidden="true" /> {primaryAction}
        </Link>
        {product.slug === 'stashed' ? (
          <Link href={product.walkthroughHref} aria-label="Watch Stashed walkthrough">Walkthrough</Link>
        ) : (
          <Link href={`/projects/${slug}`} aria-label={`Read the ${title} case study`}>Case study</Link>
        )}
      </div>
    </ProductSurface>
  )
}
