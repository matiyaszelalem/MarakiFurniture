'use client'

import { useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useGSAP } from '@/lib/hooks/useGSAP'

export function Hero() {
  const container = useRef<HTMLElement>(null)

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

      // Navbar reveal
      gsap.fromTo('.navbar',
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out', delay: 0.1 }
      )

      // Scroll indicator
      tl.fromTo('.hero-scroll',
        { opacity: 0 },
        { opacity: 1, duration: 0.35 },
        '-=0.20'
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

      {/* ─── Bottom fade into next section ─── */}
      <div
        className="absolute inset-x-0 bottom-0 z-[3] h-48 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, hsl(var(--background) / 0.3) 40%, hsl(var(--background) / 0.6) 70%, hsl(var(--background)) 100%)'
        }}
      />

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
            Crafted · Curated · Timeless
          </span>

          <h1 className="hero-headline mb-5 font-display font-bold leading-[0.95] tracking-[-3px] text-white opacity-0" style={{ fontSize: 'clamp(38px, 6vw, 76px)' }}>
            Furniture That<br />
            Tells a Story<span className="text-primary">.</span>
          </h1>

          <p className="hero-body mx-auto mb-8 max-w-[520px] font-sans text-[15px] leading-[1.8] text-white/65 opacity-0 sm:text-[17px] lg:mx-0">
            Discover handcrafted pieces that blend Ethiopian artistry with modern design — transforming your space into a work of art.
          </p>

          <div className="hero-cta mb-10 flex flex-wrap items-center justify-center gap-3 opacity-0 lg:justify-start">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center rounded-[6px] bg-primary px-7 py-3.5 font-sans text-[14px] font-semibold text-primary-foreground transition-all duration-200 hover:bg-primary-dark hover:shadow-glow hover:scale-[1.01] active:scale-[0.98]"
            >
              Explore Collection
            </Link>
            <Link
              href="#features"
              className="inline-flex items-center justify-center rounded-[6px] border border-white/20 bg-white/[0.06] px-7 py-3.5 font-sans text-[14px] font-semibold text-white transition-all duration-200 backdrop-blur-sm hover:border-white/40 hover:bg-white/[0.12]"
            >
              Our Craftsmanship →
            </Link>
          </div>

          {/* Stats bar */}
          <div className="hero-stats grid grid-cols-2 gap-6 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-10 lg:justify-start">
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-display text-[28px] font-semibold text-white opacity-0 sm:text-[34px]" data-counter="10" data-suffix="K+">0</span>
              <span className="font-mono text-[9px] uppercase tracking-[3px] text-white/40 opacity-0 sm:text-[10px]">Happy Homes</span>
            </div>
            <div className="hidden h-[40px] w-px bg-white/15 sm:block" />
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-display text-[28px] font-semibold text-white opacity-0 sm:text-[34px]" data-counter="15" data-suffix="+">0</span>
              <span className="font-mono text-[9px] uppercase tracking-[3px] text-white/40 opacity-0 sm:text-[10px]">Years Crafting</span>
            </div>
            <div className="hidden h-[40px] w-px bg-white/15 sm:block" />
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-display text-[28px] font-semibold text-white opacity-0 sm:text-[34px]" data-counter="500" data-suffix="+">0</span>
              <span className="font-mono text-[9px] uppercase tracking-[3px] text-white/40 opacity-0 sm:text-[10px]">Unique Designs</span>
            </div>
            <div className="hidden h-[40px] w-px bg-white/15 sm:block" />
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-display text-[28px] font-semibold text-white opacity-0 sm:text-[34px]" data-counter="24" data-suffix="/7">0</span>
              <span className="font-mono text-[9px] uppercase tracking-[3px] text-white/40 opacity-0 sm:text-[10px]">Support</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hero-scroll absolute bottom-[28px] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 opacity-0 z-20">
        <div className="h-[40px] w-px animate-pulse bg-white/50" />
        <span className="font-mono text-[8px] uppercase tracking-[3px]">Scroll</span>
      </div>
    </section>
  )
}
