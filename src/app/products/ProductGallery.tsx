'use client'

import { Suspense } from 'react'
import { motion } from 'framer-motion'
import { useSearchParams } from 'next/navigation'
import { LayoutGrid, List } from 'lucide-react'
import ProductCard from '@/components/site/ProductCard'
import { products } from '@/lib/products'

const filters = ([
  ['all', 'All'],
  ['shipped', 'Available'],
  ['in-development', 'In development'],
] as const).filter(([value]) => value === 'all' || products.some(p => p.status === value))

// Keep the full grid in the static HTML. Once hydrated, the URL is the
// source of truth so a shared link or a trip back from a detail page works.
export default function ProductGallery() {
  return (
    <Suspense fallback={<Gallery />}>
      <GalleryFromUrl />
    </Suspense>
  )
}

function GalleryFromUrl() {
  const params = useSearchParams()
  const filter = filters.find(([value]) => value === params.get('status'))?.[0]
  return <Gallery filter={filter} list={params.get('view') === 'list'} />
}

function updateOption(key: 'status' | 'view', value?: string) {
  const url = new URL(window.location.href)
  if (value) url.searchParams.set(key, value)
  else url.searchParams.delete(key)
  window.history.replaceState(null, '', url)
}

function Gallery({ filter = 'all', list = false }: {
  filter?: (typeof filters)[number][0]
  list?: boolean
}) {
  const results = products.filter(p => filter === 'all' || p.status === filter)

  return (
    <>
      <div className="product-controls">
        {filters.length === 2 ? (
          <p className="product-count">{products.length} apps · {filters[1][1]}</p>
        ) : <div role="group" aria-label="Filter by availability" className="product-filters">
          {filters.map(([value, label]) => (
            <button
              type="button"
              key={value}
              onClick={() => updateOption('status', value === 'all' ? undefined : value)}
              aria-pressed={filter === value}
            >
              {filter === value && (
                <motion.i aria-hidden="true" layoutId="availability" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
              )}
              {label}
              <span>{value === 'all' ? products.length : products.filter(p => p.status === value).length}</span>
            </button>
          ))}
        </div>}
        <div role="group" aria-label="Display products" className="product-views">
          <button type="button" aria-pressed={!list} aria-label="Grid view" title="Grid view" onClick={() => updateOption('view')}>
            <LayoutGrid size={18} />
          </button>
          <button type="button" aria-pressed={list} aria-label="List view" title="List view" onClick={() => updateOption('view', 'list')}>
            <List size={19} />
          </button>
        </div>
      </div>
      <p className="visually-hidden" role="status">{results.length} {results.length === 1 ? 'product' : 'products'} shown</p>
      <div className={list ? 'product-list' : 'product-grid'}>
        {results.map(product => <ProductCard key={product.slug} product={product} compact={list} />)}
      </div>
    </>
  )
}
