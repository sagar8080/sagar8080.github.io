import Image from 'next/image'
import type { Product } from '@/lib/products'

export default function ProductIcon({ slug }: Pick<Product, 'slug'>) {
  if (slug === 'buntini') {
    return <Image src="/buntini/icon.svg" alt="" width={52} height={52} className="product-cat-icon" />
  }

  if (slug === 'stashed') {
    return <Image src="/stashed/icon.png" alt="" width={52} height={52} className="product-app-icon" />
  }

  return (
    <svg className="product-icon" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
      <path d="M7 6h7v28H7zm9 14L25 6h9L24 20l10 14h-9z" />
    </svg>
  )
}
