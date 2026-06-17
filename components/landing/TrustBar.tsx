'use client'

import { useLanguage } from '@/lib/context/LanguageContext'
import { useCompanies } from '@/lib/hooks/useCompanies'

export function TrustBar() {
  const { t } = useLanguage()
  const { companies, loading } = useCompanies()

  return (
    <section className="trust-bar w-full border-b border-border/60 bg-background px-6 py-16 sm:py-20 overflow-hidden">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center">
        {/* Section Header - Consistent with other sections */}
        <div className="section-header mb-12 sm:mb-16 flex flex-col items-center text-center w-full">
          <span className="section-heading-eyebrow">
            {t('trust.eyebrow')}
          </span>
          <h2 className="section-heading-display max-w-[600px]">
            Trusted by
            <br className="hidden sm:block" />
            <span className="text-primary"> industry leaders</span>
          </h2>
          <p className="mt-4 max-w-[480px] font-sans text-[15px] leading-[1.8] text-muted-foreground">
            {t('trust.description')}
          </p>
        </div>

        {/* Companies Grid - Desktop: Static | Mobile: Marquee */}
        <div className="relative flex w-full max-w-[1100px] overflow-hidden lg:justify-center">
          <div className="flex w-max min-w-full animate-marquee items-center justify-around gap-16 lg:animate-none lg:justify-between lg:gap-12 lg:w-full">
            {loading ? (
              <p className="text-muted-foreground">Loading partners...</p>
            ) : (
              <>
                {companies.map((company) => (
                  <div
                    key={`group1-${company.id}`}
                    className="flex items-center justify-center whitespace-nowrap"
                  >
                    <span className="font-heading text-[14px] font-semibold uppercase tracking-[1.5px] text-foreground/35 transition-all duration-300 hover:text-primary hover:scale-110">
                      {company.name}
                    </span>
                  </div>
                ))}
                {/* Duplicated for mobile marquee seamless loop (hidden on lg) */}
                {companies.map((company) => (
                  <div
                    key={`group2-${company.id}`}
                    className="flex items-center justify-center whitespace-nowrap lg:hidden"
                  >
                    <span className="font-heading text-[14px] font-semibold uppercase tracking-[1.5px] text-foreground/35 transition-all duration-300 hover:text-primary hover:scale-110">
                      {company.name}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
