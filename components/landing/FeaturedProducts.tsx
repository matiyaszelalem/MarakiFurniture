'use client'

import { ArrowRight } from 'lucide-react'
import { Link } from 'next-view-transitions'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useProducts } from '@/lib/hooks/useProducts'

export function FeaturedProducts() {
  const { t, language } = useLanguage()
  const { products, loading } = useProducts()

  // Limit to first 4 products for featured section
  const featuredProducts = products.slice(0, 4)

  return (
    <section className="w-full bg-background px-6 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1200px]">
        {/* Section Header */}
        <div className="section-header mb-12 flex flex-col items-center text-center">
          <span className="section-heading-eyebrow">
            {t('products.eyebrow')}
          </span>
          <h2 className="section-heading-display">
            {language === 'am' ? (
              <>በጣም <span className="text-primary">ተወዳጅ ዕቃዎቻችን</span></>
            ) : (
              <>Our most <span className="text-primary">beloved pieces</span></>
            )}
          </h2>
          <p className="mt-4 max-w-[480px] font-sans text-[15px] leading-[1.8] text-muted-foreground">
            {t('products.description')}
          </p>
        </div>

        {/* Products Grid */}
        <div className="animate-cards grid grid-cols-2 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-10">
          {loading ? (
            <p className="col-span-full text-center text-muted-foreground">Loading products...</p>
          ) : (
            featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/marketplace?product=${product.id}`}
                className="card card-base group flex flex-col overflow-hidden hover:shadow-lg transition-all duration-300"
              >
                {/* Image Container */}
                <div className="relative h-[280px] w-full overflow-hidden bg-muted">
                  {product.image_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={product.image_url}
                      alt={language === 'am' && product.name_am ? product.name_am : product.name_en}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-muted" />
                  )}

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors duration-300 flex items-end justify-end p-4">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-white">
                        <ArrowRight size={18} strokeWidth={2} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5">
                  <span className="font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground mb-2">
                    {product.category}
                  </span>
                  <h3 className="font-heading text-[16px] font-semibold text-foreground mb-2 line-clamp-2">
                    {language === 'am' && product.name_am ? product.name_am : product.name_en}
                  </h3>
                  <p className="font-sans text-[13px] text-muted-foreground mb-4 line-clamp-2 flex-grow">
                    {product.category} furniture piece — {product.material} wood
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-border/50">
                    <span className="font-display text-[18px] font-semibold text-foreground">
                      {product.price_display}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[2px] text-primary group-hover:translate-x-1 transition-transform duration-300">
                      {t('products.view')}
                    </span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>

        {/* CTA Button */}
        <div className="flex justify-center">
          <Link
            href="/marketplace"
            className="inline-flex items-center justify-center rounded-[8px] border border-primary bg-primary/5 px-8 py-4 font-sans text-[14px] font-semibold text-primary transition-all duration-300 hover:bg-primary hover:text-white hover:shadow-glow"
          >
            {t('products.button')}
            <ArrowRight size={16} className="ml-2" strokeWidth={2} />
          </Link>
        </div>
      </div>
    </section>
  )
}
