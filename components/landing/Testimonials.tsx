'use client'

import { Star } from 'lucide-react'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useTestimonials } from '@/lib/hooks/useTestimonials'

export function Testimonials() {
  const { t, language } = useLanguage()
  const { testimonials, loading } = useTestimonials()

  return (
    <section id="testimonials" className="w-full bg-background px-6 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1200px]">
        {/* Section Header */}
        <div className="section-header mb-14 sm:mb-16 flex flex-col items-center text-center">
          <span className="section-heading-eyebrow">
            {t('testimonials.eyebrow')}
          </span>
          <h2 className="section-heading-display">
            {language === 'am' ? (
              <>በመላ አገሪቱ በሚገኙ ቦታዎች<br className="hidden sm:block" /><span className="text-primary"> የተወደደ።</span></>
            ) : (
              <>Loved in spaces{' '}
              <br className="hidden sm:block" />
              <span className="text-primary">across the country.</span></>
            )}
          </h2>
        </div>

        {/* Testimonials Grid */}
        <div className="animate-cards grid grid-cols-1 gap-6 lg:grid-cols-3">
          {loading ? (
            <p className="col-span-full text-center text-muted-foreground">Loading testimonials...</p>
          ) : (
            testimonials.map((tData, i) => (
              <div
                key={i}
                className="card card-base flex flex-col p-7 sm:p-8"
              >
                {/* Stars */}
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, si) => (
                    <Star key={si} size={14} className="fill-primary text-primary" />
                  ))}
                </div>

                {/* Quote */}
                <p className="mt-5 flex-1 font-sans text-[15px] leading-[1.8] text-foreground">
                  &ldquo;{t(tData.quote_key)}&rdquo;
                </p>

                {/* Divider */}
                <div className="my-6 h-px w-full bg-border" />

                {/* Bottom Row */}
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div className="flex h-[44px] w-[44px] flex-shrink-0 items-center justify-center rounded-full bg-primary/[0.08]">
                    <span className="font-sans text-[14px] font-bold text-primary">
                      {tData.initials}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex flex-col">
                    <span className="font-heading text-[15px] font-semibold text-foreground">
                      {language === 'am' && tData.name_am ? tData.name_am : tData.name_en}
                    </span>
                    <span className="mt-[2px] font-sans text-[13px] text-muted-foreground">
                      {t(tData.role_key)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}
