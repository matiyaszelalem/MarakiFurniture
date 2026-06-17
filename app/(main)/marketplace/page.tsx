'use client'

import { useState, useMemo, useEffect } from 'react'
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useProducts } from '@/lib/hooks/useProducts'
import type { Product } from '@/lib/hooks/useProducts'
import { ProductCard } from '@/components/marketplace/ProductCard'
import { ProductDetailModal } from '@/components/marketplace/ProductDetailModal'

const categories = ['All', 'Living Room', 'Bedroom', 'Dining', 'Office', 'Outdoor']
const categoryKeys: Record<string, string> = {
  'All': 'marketplace.allCategories',
  'Living Room': 'gallery.categories.living',
  'Bedroom': 'gallery.categories.bedroom',
  'Dining': 'gallery.categories.dining',
  'Office': 'gallery.categories.office',
  'Outdoor': 'gallery.categories.outdoor',
}

const materials = ['All', 'Wanza', 'Zigba', 'Kosso', 'Kerero', 'Bamboo']
const materialKeys: Record<string, string> = {
  'All': 'marketplace.allMaterials',
  'Wanza': 'marketplace.materialsList.wanza',
  'Zigba': 'marketplace.materialsList.zigba',
  'Kosso': 'marketplace.materialsList.kosso',
  'Kerero': 'marketplace.materialsList.kerero',
  'Bamboo': 'marketplace.materialsList.bamboo',
}

export default function MarketplacePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedMaterial, setSelectedMaterial] = useState('All')
  const [sortBy, setSortBy] = useState('popular')
  const { t, language } = useLanguage()
  const { products: allProducts, loading } = useProducts()

  // Product detail modal state
  const [detailProduct, setDetailProduct] = useState<Product | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  useEffect(() => {
    document.title = language === 'am' ? 'ገበያ | Maraki Furniture' : 'Marketplace | Maraki Furniture'
  }, [language])

  const handleOpenDetail = (product: Product) => {
    setDetailProduct(product)
    setDetailOpen(true)
  }
  const handleCloseDetail = () => {
    setDetailOpen(false)
    setDetailProduct(null)
  }

  // Filter & Sort Logic
  const processedProducts = useMemo(() => {
    let result = [...allProducts]

    // Category Filter
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category === selectedCategory)
    }

    // Material Filter
    if (selectedMaterial !== 'All') {
      result = result.filter(p => p.material === selectedMaterial)
    }

    // Search Query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase()
      result = result.filter(p => {
        const nameTrans = p.name_en.toLowerCase()
        const catTrans = t(categoryKeys[p.category]).toLowerCase()
        const matTrans = t(materialKeys[p.material]).toLowerCase()
        return (
          nameTrans.includes(q) ||
          catTrans.includes(q) ||
          matTrans.includes(q)
        )
      })
    }

    // Sorting
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price_val - b.price_val)
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price_val - a.price_val)
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.name_en.localeCompare(b.name_en))
    } else {
      // Default / Popular sorting by rating
      result.sort((a, b) => b.rating - a.rating)
    }

    return result
  }, [searchQuery, selectedCategory, selectedMaterial, sortBy, allProducts, t])

  // Reset Filters helper
  const resetFilters = () => {
    setSearchQuery('')
    setSelectedCategory('All')
    setSelectedMaterial('All')
    setSortBy('popular')
  }

  // Common filters render block
  const renderFiltersSidebar = () => (
    <div className="flex flex-col gap-8">
      {/* Category */}
      <div className="flex flex-col">
        <h3 className="font-mono text-[10px] uppercase tracking-[3px] text-primary font-bold mb-4">
          {t('marketplace.category')}
        </h3>
        <div className="flex flex-col gap-2.5">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-left font-sans text-[14px] transition-colors py-1 ${
                selectedCategory === cat
                  ? 'text-primary font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t(categoryKeys[cat])}
            </button>
          ))}
        </div>
      </div>

      {/* Material */}
      <div className="flex flex-col border-t border-border/60 pt-6">
        <h3 className="font-mono text-[10px] uppercase tracking-[3px] text-primary font-bold mb-4">
          {t('marketplace.material')}
        </h3>
        <div className="flex flex-col gap-2.5">
          {materials.map(mat => (
            <button
              key={mat}
              onClick={() => setSelectedMaterial(mat)}
              className={`text-left font-sans text-[14px] transition-colors py-1 ${
                selectedMaterial === mat
                  ? 'text-primary font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {mat === 'All' ? t('marketplace.allMaterials') : `${t(materialKeys[mat])} ${t('marketplace.wood')}`}
            </button>
          ))}
        </div>
      </div>

      {/* Reset Button */}
      <button
        onClick={resetFilters}
        className="btn-ghost w-full py-2.5 rounded-[4px] text-[13px]"
      >
        {t('marketplace.clearFilters')}
      </button>
    </div>
  )

  return (
    <div className="w-full bg-background pt-16">

      {/* ─── Header ─── */}
      <section className="border-b border-border/60 bg-secondary/30 py-12">
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <span className="section-heading-eyebrow">
              {t('marketplace.eyebrow')}
            </span>
            <h1 className="section-heading-display" style={{ fontSize: 'clamp(28px, 4vw, 44px)', letterSpacing: '-1.5px' }}>
              {language === 'am' ? (
                <>ማራኪ ዲዛይኖችን <span className="text-primary">ይግዙ።</span></>
              ) : (
                <>Shop Maraki Designs<span className="text-primary">.</span></>
              )}
            </h1>
            <p className="mt-2 max-w-[500px] font-sans text-[14px] leading-relaxed text-muted-foreground">
              {t('marketplace.desc')}
            </p>
          </div>
        </div>
      </section>

      {/* ─── Main Content Layout ─── */}
      <section className="mx-auto max-w-[1200px] px-6 py-10 sm:px-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* ─── Left Sidebar: Desktop Filters (hidden on mobile/tablet) ─── */}
          <aside className="hidden lg:block lg:col-span-3 card-base p-6 bg-card sticky top-24">
            <h2 className="font-heading text-[16px] font-bold text-foreground mb-6">{t('marketplace.filters')}</h2>
            {renderFiltersSidebar()}
          </aside>

          {/* ─── Main Grid Area: 9 columns ─── */}
          <div className="lg:col-span-9 flex flex-col gap-6">

            {/* Search, Sort and Mobile Filter Controls */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-border/60 pb-6">

              {/* Search Bar */}
              <div className="relative w-full sm:max-w-xs">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t('marketplace.search')}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full rounded-[8px] border border-border bg-card pl-10 pr-4 py-2 font-sans text-[14px] text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20"
                />
              </div>

              {/* Controls right */}
              <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                {/* Mobile Filter Button */}
                <Sheet>
                  <SheetTrigger asChild>
                    <button className="lg:hidden flex items-center justify-center gap-1.5 rounded-[8px] border border-border bg-card px-4 py-2 font-sans text-[14px] text-foreground hover:border-primary">
                      <SlidersHorizontal size={14} />
                      {t('marketplace.filterBtn')}
                    </button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[300px]">
                    <SheetHeader className="border-b border-border/60 pb-4 mb-6">
                      <SheetTitle>{t('marketplace.filterBtn')}</SheetTitle>
                    </SheetHeader>
                    {renderFiltersSidebar()}
                  </SheetContent>
                </Sheet>

                {/* Sort dropdown */}
                <div className="relative flex items-center gap-2">
                  <ArrowUpDown size={14} className="text-muted-foreground" />
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    className="appearance-none rounded-[8px] border border-border bg-card px-4 py-2 pr-8 font-sans text-[14px] text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="popular">{t('marketplace.sorting.popular')}</option>
                    <option value="price-asc">{t('marketplace.sorting.asc')}</option>
                    <option value="price-desc">{t('marketplace.sorting.desc')}</option>
                    <option value="name">{t('marketplace.sorting.name')}</option>
                  </select>
                </div>
              </div>

            </div>

            {/* Results Grid */}
            {loading ? (
              <div className="text-center py-20">
                <p className="text-muted-foreground">Loading products...</p>
              </div>
            ) : processedProducts.length === 0 ? (
              <div className="text-center py-20 bg-secondary/20 rounded-[12px] border border-dashed border-border/80">
                <span className="font-heading text-[16px] font-bold text-foreground">{t('marketplace.emptyTitle')}</span>
                <p className="mt-2 font-sans text-[14px] text-muted-foreground max-w-xs mx-auto">
                  {t('marketplace.emptyDesc')}
                </p>
                <button
                  onClick={resetFilters}
                  className="btn-primary mt-6 text-[13px] py-2 px-5"
                >
                  {t('marketplace.resetBtn')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {processedProducts.map(p => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    variant="marketplace"
                    onOpenDetail={handleOpenDetail}
                  />
                ))}
              </div>
            )}

          </div>

        </div>
      </section>

      {/* ─── Product Detail Modal (marketplace mode — with add to cart) ─── */}
      <ProductDetailModal
        product={detailProduct}
        open={detailOpen}
        onClose={handleCloseDetail}
        mode="marketplace"
      />
    </div>
  )
}
