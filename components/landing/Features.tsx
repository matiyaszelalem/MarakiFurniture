'use client'

import {
  Hammer,
  TreePine,
  Palette,
  Truck,
  Store,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Building2,
} from 'lucide-react'
import { useLanguage } from '@/lib/context/LanguageContext'

const featuresKeys = [
  { key: 'handcrafted', icon: Hammer },
  { key: 'sustainable', icon: TreePine },
  { key: 'custom', icon: Palette },
  { key: 'delivery', icon: Truck },
  { key: 'showroom', icon: Store },
  { key: 'consultation', icon: Lightbulb },
  { key: 'guarantee', icon: ShieldCheck },
  { key: 'heritage', icon: Sparkles },
  { key: 'bulk', icon: Building2 },
]

export function Features() {
  const { t, language } = useLanguage()

  return (
    <section id="features" className="w-full bg-background px-6 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1200px]">
        {/* Section Header */}
        <div className="section-header mb-16 flex flex-col items-center text-center">
          <span className="section-heading-eyebrow">
            {t('features.eyebrow')}
          </span>
          <h2 className="section-heading-display">
            {language === 'am' ? (
              <>ለዘመናዊ አኗኗር የሚሆን<br className="hidden sm:block" /><span className="text-primary"> የባለሙያ የቤት ዕቃዎች።</span></>
            ) : (
              <>Artisan furniture{' '}
              <br className="hidden sm:block" />
              <span className="text-primary">made for modern living.</span></>
            )}
          </h2>
          <p className="mt-4 max-w-[480px] font-sans text-[15px] leading-[1.8] text-muted-foreground">
            {t('features.description')}
          </p>
        </div>

        {/* Features Grid */}
        <div className="animate-cards grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuresKeys.map((item, i) => {
            const Icon = item.icon
            return (
              <div
                key={i}
                className="card card-base group p-6"
              >
                {/* Icon container */}
                <div className="flex h-[42px] w-[42px] items-center justify-center rounded-[10px] bg-primary/[0.08] transition-colors group-hover:bg-primary/[0.14]">
                  <Icon
                    size={20}
                    strokeWidth={1.5}
                    className="text-primary"
                  />
                </div>
                <h3 className="mt-4 font-heading text-[15px] font-semibold text-foreground">
                  {t(`features.${item.key}.title`)}
                </h3>
                <p className="mt-2 font-sans text-[13px] leading-[1.7] text-muted-foreground">
                  {t(`features.${item.key}.desc`)}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
