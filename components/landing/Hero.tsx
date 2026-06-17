'use client'

import { useRef } from 'react'
import { Link } from 'next-view-transitions'
import Image from 'next/image'
import { useGSAP } from '@/lib/hooks/useGSAP'
import { useLanguage } from '@/lib/context/LanguageContext'

export function Hero() {
  const container = useRef<HTMLElement>(null)
  const { t, language } = useLanguage()

  useGSAP(
    (gsap) => {
      if (!container.current) return

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      // Subtle Ken Burns zoom on the background
      gsap.fromTo('.hero-bg-image',
        { scale: 1.08 },
        { scale: 1, duration: 8, ease: 'power1.out' }
      )

      // Animate text elements
      tl.fromTo('.hero-eyebrow',
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45 }
      )
        .fromTo('.hero-headline',
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.60 },
          '-=0.28'
        )
        .fromTo('.hero-body',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45 },
          '-=0.35'
        )
        .fromTo('.hero-cta',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.40 },
          '-=0.30'
        )
        .fromTo('.hero-stats span',
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, stagger: 0.08 },
          '-=0.25'
        )

      // (Removed old scroll indicator animation)

      // Navbar reveal
      gsap.fromTo('.navbar',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out', delay: 0.1 }
      )

      // Stat counters
      const counters = container.current.querySelectorAll('[data-counter]')
      counters.forEach((counterEl) => {
        const targetValue = parseInt(counterEl.getAttribute('data-counter') || '0', 10)
        const suffix = counterEl.getAttribute('data-suffix') || ''
        const counterObj = { val: 0 }

        gsap.to(counterObj, {
          val: targetValue,
          duration: 1.4,
          ease: 'power1.out',
          snap: { val: 1 },
          delay: 0.8,
          onUpdate: () => {
            counterEl.textContent = `${counterObj.val.toLocaleString()}${suffix}`
          },
        })
      })
    },
    []
  )

  // Note: scroll indicator animation removed in favor of a minimal CSS animation

  return (
    <section ref={container} className="hero-section relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden">

      {/* ─── Background Image ─── */}
      <div className="hero-bg-image absolute inset-0 z-0">
        <Image
          src="/hero-bg.png"
          alt="Sophisticated modern interior with premium furniture"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
          quality={90}
        />
      </div>

      {/* ─── Overlay layers for depth & readability ─── */}

      {/* Base dark overlay */}
      <div
        className="absolute inset-0 z-[1]"
        style={{
          background: 'linear-gradient(180deg, hsl(var(--ink) / 0.72) 0%, hsl(var(--ink) / 0.55) 40%, hsl(var(--ink) / 0.65) 70%, hsl(var(--ink) / 0.80) 100%)'
        }}
      />

      {/* Left vignette for text area */}
      <div
        className="absolute inset-0 z-[2]"
        style={{
          background: 'radial-gradient(ellipse 70% 100% at 0% 50%, hsl(var(--ink) / 0.45) 0%, transparent 70%)'
        }}
      />

      {/* Top edge vignette (navbar readability) */}
      <div
        className="absolute inset-x-0 top-0 z-[2] h-32"
        style={{
          background: 'linear-gradient(180deg, hsl(var(--ink) / 0.5) 0%, transparent 100%)'
        }}
      />

      {/* ─── Sharp rounded bottom edge ─── */}
      <div
        className="absolute inset-x-0 bottom-0 z-[3] h-24 pointer-events-none rounded-t-[40px] md:rounded-t-[60px]"
        style={{
          background: 'hsl(var(--background))'
        }}
      />

      {/* Scroll indicator removed per request */}

      {/* ─── Decorative particles / soft light ─── */}
      <div
        className="absolute inset-0 z-[2] opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />

      {/* ─── Content layer ─── */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col items-center px-6 pt-28 pb-32 sm:px-8 lg:items-start lg:pt-24 lg:pb-40">

        {/* ─── Text Content ─── */}
        <div className="flex w-full flex-col items-center text-center lg:w-[65%] lg:items-start lg:text-left">

          <span className="hero-eyebrow mb-5 inline-block rounded-full border border-white/20 bg-white/[0.07] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[4px] text-white/80 opacity-0 backdrop-blur-sm">
            {t('hero.eyebrow')}
          </span>

          <h1 className="hero-headline mb-5 font-display font-bold leading-[0.95] tracking-[-1px] text-white opacity-0" style={{ fontSize: 'clamp(38px, 6vw, 76px)' }}>
            {language === 'am' ? (
              <>ታሪክ የሚናገር<br />የቤት ዕቃዎች<span className="text-primary">።</span></>
            ) : (
              <>Furniture That<br />Tells a Story<span className="text-primary">.</span></>
            )}
          </h1>

          <p className="hero-body mx-auto mb-8 max-w-[520px] font-sans text-[15px] leading-[1.8] text-white/65 opacity-0 sm:text-[17px] lg:mx-0">
            {t('hero.body')}
          </p>

          <div className="hero-cta mb-10 flex flex-wrap items-center justify-center gap-3 opacity-0 lg:justify-start">
            <Link
              href="/marketplace"
              className="inline-flex items-center justify-center rounded-[6px] bg-primary px-7 py-3.5 font-sans text-[14px] font-semibold text-primary-foreground transition-all duration-200 hover:bg-primary-dark hover:shadow-glow hover:scale-[1.01] active:scale-[0.98]"
            >
              {t('hero.explore')}
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center justify-center rounded-[6px] border border-white/20 bg-white/[0.06] px-7 py-3.5 font-sans text-[14px] font-semibold text-white transition-all duration-200 backdrop-blur-sm hover:border-white/40 hover:bg-white/[0.12]"
            >
              {t('hero.craftsmanship')}
            </Link>
          </div>

          {/* Stats bar */}
          <div className="hero-stats grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-10 lg:justify-start">
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-display text-[28px] font-semibold text-white opacity-0 sm:text-[34px]" data-counter="10" data-suffix="K+">0</span>
              <span className="font-mono text-[9px] uppercase tracking-[3px] text-white/40 opacity-0 sm:text-[10px]">{t('hero.stats.happyHomes')}</span>
            </div>
            <div className="hidden h-[40px] w-px bg-white/15 sm:block" />
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-display text-[28px] font-semibold text-white opacity-0 sm:text-[34px]" data-counter="15" data-suffix="+">0</span>
              <span className="font-mono text-[9px] uppercase tracking-[3px] text-white/40 opacity-0 sm:text-[10px]">{t('hero.stats.yearsCrafting')}</span>
            </div>
            <div className="hidden h-[40px] w-px bg-white/15 sm:block" />
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-display text-[28px] font-semibold text-white opacity-0 sm:text-[34px]" data-counter="500" data-suffix="+">0</span>
              <span className="font-mono text-[9px] uppercase tracking-[3px] text-white/40 opacity-0 sm:text-[10px]">{t('hero.stats.uniqueDesigns')}</span>
            </div>
            <div className="hidden h-[40px] w-px bg-white/15 sm:block" />
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-display text-[28px] font-semibold text-white opacity-0 sm:text-[34px]" data-counter="24" data-suffix="/7">0</span>
              <span className="font-mono text-[9px] uppercase tracking-[3px] text-white/40 opacity-0 sm:text-[10px]">{t('hero.stats.support')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
