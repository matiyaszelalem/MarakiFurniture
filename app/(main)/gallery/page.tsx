'use client'

import { useState } from 'react'
import { Filter } from 'lucide-react'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useProducts } from '@/lib/hooks/useProducts'
import type { Product } from '@/lib/hooks/useProducts'
import { ProductCard } from '@/components/marketplace/ProductCard'
import { ProductDetailModal } from '@/components/marketplace/ProductDetailModal'

const categories = ['All', 'Living Room', 'Bedroom', 'Dining', 'Office', 'Outdoor']

const categoryKeys: Record<string, string> = {
  'All': 'gallery.categories.all',
  'Living Room': 'gallery.categories.living',
  'Bedroom': 'gallery.categories.bedroom',
  'Dining': 'gallery.categories.dining',
  'Office': 'gallery.categories.office',
  'Outdoor': 'gallery.categories.outdoor',
}

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const { t, language } = useLanguage()
  const { products, loading } = useProducts(selectedCategory !== 'All' ? selectedCategory : undefined)

  // Product detail modal state
  const [detailProduct, setDetailProduct] = useState<Product | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const handleOpenDetail = (product: Product) => {
    setDetailProduct(product)
    setDetailOpen(true)
  }
  const handleCloseDetail = () => {
    setDetailOpen(false)
    setDetailProduct(null)
  }

  return (
    <div className="w-full bg-background pt-16">

      {/* ─── Page Header ─── */}
      <section className="border-b border-border/60 bg-secondary/30 py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
          <span className="section-heading-eyebrow">
            {t('gallery.eyebrow')}
          </span>
          <h1 className="section-heading-display">
            {language === 'am' ? (
              <>የማራኪ <span className="text-primary">ስብስብ።</span></>
            ) : (
              <>The Maraki <span className="text-primary">Collection.</span></>
            )}
          </h1>
          <p className="mt-4 max-w-[500px] font-sans text-[15px] leading-[1.8] text-muted-foreground">
            {t('gallery.desc')}
          </p>
        </div>
      </section>

      {/* ─── Category Filter Bar ─── */}
      <section className="mx-auto max-w-[1200px] px-6 py-10 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between border-b border-border/50 pb-6">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-[20px] px-4 py-1.5 font-sans text-[13px] font-medium transition-all duration-200 ${
                  selectedCategory === cat
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-secondary text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                }`}
              >
                {t(categoryKeys[cat])}
              </button>
            ))}
          </div>

          {/* Result Count */}
          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <Filter size={12} className="text-primary" />
            <span>{t('gallery.showing').replace('{count}', products.length.toString())}</span>
          </div>
        </div>
      </section>

      {/* ─── Product Grid ─── */}
      <section className="mx-auto max-w-[1200px] px-6 pb-24 sm:px-8 sm:pb-32">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <p className="col-span-full text-center text-muted-foreground">Loading products...</p>
          ) : (
            products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                variant="gallery"
                onOpenDetail={handleOpenDetail}
              />
            ))
          )}
        </div>
      </section>

      {/* ─── Product Detail Modal (gallery mode — no add to cart) ─── */}
      <ProductDetailModal
        product={detailProduct}
        open={detailOpen}
        onClose={handleCloseDetail}
        mode="gallery"
      />
    </div>
  )
}
