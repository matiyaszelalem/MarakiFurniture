'use client'

import { useEffect } from 'react'
import { Link } from 'next-view-transitions'
import { Compass, Leaf, Users, ArrowRight } from 'lucide-react'
import { useLanguage } from '@/lib/context/LanguageContext'

export default function AboutPage() {
  const { t, language } = useLanguage()

  useEffect(() => {
    document.title = language === 'am' ? 'የእኛ ታሪክ | Maraki Furniture' : 'Our Story | Maraki Furniture'
  }, [language])

  const values = [
    {
      title: t('about.artisanalTitle'),
      description: t('about.artisanalDesc'),
      icon: Compass,
    },
    {
      title: t('about.sustainableTitle'),
      description: t('about.sustainableDesc'),
      icon: Leaf,
    },
    {
      title: t('about.communityTitle'),
      description: t('about.communityDesc'),
      icon: Users,
    },
  ]

  const team = [
    {
      name: language === 'am' ? 'ማቲያስ ዘላለም' : 'Matiyas Zelalem',
      role: t('about.roles.founder'),
      bio: t('about.bios.matiyas'),
      initials: 'MZ',
    },
    {
      name: language === 'am' ? 'አስቴር ደሚሴ' : 'Aster Demissie',
      role: t('about.roles.craftswoman'),
      bio: t('about.bios.aster'),
      initials: 'AD',
    },
    {
      name: language === 'am' ? 'ከበደ አለነ' : 'Kebede Alene',
      role: t('about.roles.sourcing'),
      bio: t('about.bios.kebede'),
      initials: 'KA',
    },
    {
      name: language === 'am' ? 'ሰላማዊት ታደሰ' : 'Selamawit Tadesse',
      role: t('about.roles.consultant'),
      bio: t('about.bios.selamawit'),
      initials: 'ST',
    },
  ]

  return (
    <div className="w-full bg-background pt-16">
      
      {/* ─── Compact Hero Banner ─── */}
      <section className="relative overflow-hidden bg-ink py-20 text-white md:py-28">
        {/* Decorative backdrop mesh */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary via-background to-ink pointer-events-none" />
        
        <div className="relative z-10 mx-auto max-w-[1200px] px-6 text-center sm:px-8">
          <span className="section-heading-eyebrow text-primary">
            {t('about.eyebrow')}
          </span>
          <h1 className="font-display text-[40px] font-bold leading-tight tracking-[-1px] text-white md:text-[56px] lg:text-[64px]">
            {language === 'am' ? (
              <>በቅርስ ላይ የተመሰረተ፥<br />ለዛሬ <span className="text-primary">የተሰራ።</span></>
            ) : (
              <>Rooted in Heritage,<br />
              Crafted for <span className="text-primary">Today.</span></>
            )}
          </h1>
          <p className="mx-auto mt-6 max-w-[600px] font-sans text-[15px] leading-[1.8] text-white/70 sm:text-[17px]">
            {t('about.desc')}
          </p>
        </div>
      </section>

      {/* ─── Story Section ─── */}
      <section className="mx-auto max-w-[1200px] px-6 py-24 sm:px-8 sm:py-32">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20 items-center">
          {/* Text content */}
          <div className="lg:col-span-7">
            <span className="section-heading-eyebrow">
              {t('about.journeyEyebrow')}
            </span>
            <h2 className="section-heading-display mb-6">
              {language === 'am' ? (
                <>የእንጨት ቅርጻቅርፅ ከዘመናዊ ጥበብ ጋር <span className="text-primary">የሚገናኝበት።</span></>
              ) : (
                <>Where woodcarving meets <span className="text-primary">modern art.</span></>
              )}
            </h2>
            <div className="space-y-6 font-sans text-[15px] leading-[1.8] text-muted-foreground">
              <p>
                {t('about.journeyP1')}
              </p>
              <p>
                {t('about.journeyP2')}
              </p>
              <p>
                {t('about.journeyP3')}
              </p>
            </div>
          </div>

          {/* Placeholder Image Box */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full rounded-[16px] border border-border bg-secondary overflow-hidden shadow-sm flex flex-col justify-end p-8 group hover:border-primary transition-all duration-300">
              {/* Visual geometric artwork placeholder */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary to-ink/20 opacity-80" />
              <div className="absolute top-1/2 left-1/2 w-48 h-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/20 animate-pulse pointer-events-none" />
              
              <div className="relative z-10 flex flex-col">
                <span className="font-mono text-[9px] uppercase tracking-[3px] text-muted-foreground mb-1">{t('about.showroomPiece')}</span>
                <h3 className="font-display text-[20px] font-semibold text-foreground">{t('about.wanzaConsoleTitle')}</h3>
                <p className="mt-2 font-sans text-[13px] text-muted-foreground">{t('about.wanzaConsoleDesc')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Values Section ─── */}
      <section className="bg-secondary/40 border-y border-border py-24 sm:py-32">
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
          <div className="mb-16 text-center">
            <span className="section-heading-eyebrow">
              {t('about.principlesEyebrow')}
            </span>
            <h2 className="section-heading-display">
              {language === 'am' ? (
                <>በጠንካራ መሰረት ላይ <span className="text-primary">የተገነባ።</span></>
              ) : (
                <>Built on <span className="text-primary">strong foundations.</span></>
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {values.map((v, i) => {
              const Icon = v.icon
              return (
                <div key={i} className="card-base p-8 flex flex-col items-start bg-card">
                  <div className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-primary/[0.08] text-primary mb-6">
                    <Icon size={24} strokeWidth={1.5} />
                  </div>
                  <h3 className="font-heading text-[18px] font-bold text-foreground mb-3">{v.title}</h3>
                  <p className="font-sans text-[14px] leading-[1.7] text-muted-foreground">{v.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── Team Section ─── */}
      <section className="mx-auto max-w-[1200px] px-6 py-24 sm:px-8 sm:py-32">
        <div className="mb-16 text-center">
          <span className="section-heading-eyebrow">
            {t('about.peopleEyebrow')}
          </span>
          <h2 className="section-heading-display">
            {language === 'am' ? (
              <>የእጅ ጥበብ ባለሙያዎችን <span className="text-primary">ያግኙ።</span></>
            ) : (
              <>Meet the <span className="text-primary">artisans.</span></>
            )}
          </h2>
          <p className="mt-4 mx-auto max-w-[480px] font-sans text-[15px] leading-[1.8] text-muted-foreground">
            {t('about.peopleDesc')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((tItem, i) => (
            <div key={i} className="card-base p-6 flex flex-col text-center items-center">
              {/* Avatar circle */}
              <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-primary/[0.08] text-primary mb-5 group-hover:scale-105 transition-transform duration-300">
                <span className="font-sans text-[20px] font-bold tracking-tight">
                  {tItem.initials}
                </span>
              </div>
              <h3 className="font-heading text-[16px] font-bold text-foreground">{tItem.name}</h3>
              <span className="font-mono text-[9px] uppercase tracking-[2px] text-primary mt-1 mb-4">{tItem.role}</span>
              <p className="font-sans text-[13px] leading-[1.7] text-muted-foreground mt-auto">{tItem.bio}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Showroom CTA Banner ─── */}
      <section className="bg-ink border-t border-ink-border text-white py-24 sm:py-32 relative overflow-hidden">
        {/* Soft background glow */}
        <div className="absolute right-0 bottom-0 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 mx-auto max-w-[800px] px-6 text-center sm:px-8">
          <span className="section-heading-eyebrow text-primary">
            {t('about.visitEyebrow')}
          </span>
          <h2 className="font-display text-[36px] font-bold leading-tight tracking-[-1.5px] text-white sm:text-[48px]">
            {t('about.visitTitle')}
          </h2>
          <p className="mx-auto mt-6 max-w-[500px] font-sans text-[15px] leading-[1.8] text-white/60">
            {t('about.visitDesc')}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="btn-primary"
            >
              {t('about.bookVisit')}
            </Link>
            <Link
              href="/marketplace"
              className="inline-flex items-center justify-center rounded-[6px] border border-white/20 bg-white/[0.06] px-6 py-3 font-sans text-[14px] font-semibold text-white transition-all duration-200 backdrop-blur-sm hover:border-white/40 hover:bg-white/[0.12]"
            >
              {t('about.browseCatalog')} <ArrowRight size={14} className="ml-2" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
