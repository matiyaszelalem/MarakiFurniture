'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Link } from 'next-view-transitions'
import { usePathname } from 'next/navigation'
import { Menu, X, ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useGSAP } from '@/lib/hooks/useGSAP'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useCart } from '@/lib/context/CartContext'
import { LanguageToggle } from '@/components/ui/LanguageToggle'
import { CartDrawer } from '@/components/marketplace/CartDrawer'


/* ─── Logo (inline) ─── */
function Logo({ variant, language }: { variant: 'onDark' | 'onLight'; language: 'en' | 'am' }) {
  const isAm = language === 'am'

  return (
    <span className="font-display text-[20px] font-bold tracking-[-0.5px]">
      {isAm ? (
        <>
          <span className={variant === 'onLight' ? 'text-foreground' : 'text-white'}>
            ማራኪ
          </span>
          <span className="text-primary">ፈርኒቸር</span>
        </>
      ) : (
        <>
          <span className={variant === 'onLight' ? 'text-foreground' : 'text-white'}>
            Maraki
          </span>
          <span className="text-primary">Furniture</span>
        </>
      )}
    </span>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════ */

export function Navbar() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const [scrolledState, setScrolledState] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const { t, language } = useLanguage()
  const { count: cartCount, setOpen: setCartOpen, showMobileCart } = useCart()


  const navLinks = [
    { href: '/gallery', label: t('nav.gallery') },
    { href: '/marketplace', label: t('nav.marketplace') },
    { href: '/about', label: t('nav.about') },
    { href: '/contact', label: t('nav.contact') },
  ]

  /* ─── Scroll listener with rAF ─── */
  const handleScroll = useCallback(() => {
    requestAnimationFrame(() => {
      setScrolledState(window.scrollY >= 80)
    })
  }, [])

  useEffect(() => {
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  const scrolled = !isHome || scrolledState

  /* ─── Lock body scroll when mobile menu is open ─── */
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  /* ─── GSAP mobile menu animation ─── */
  useGSAP(
    (gsap) => {
      if (!isMenuOpen || !overlayRef.current) return

      const tl = mapGsapTimeline(gsap)

      return () => {
        tl.kill()
      }
    },
    [isMenuOpen]
  )

  const mapGsapTimeline = (gsap: any) => {
    const tl = gsap.timeline()
    tl.from(overlayRef.current, {
      opacity: 0,
      duration: 0.2,
      ease: 'power2.out',
    })
      .from('.mobile-menu-link', {
        x: -22,
        opacity: 0,
        duration: 0.32,
        stagger: 0.055,
        ease: 'power2.out',
      }, '-=0.05')
      .from('.mobile-menu-footer', {
        opacity: 0,
        duration: 0.2,
      }, '-=0.1')
    return tl
  }

  return (
    <>
      {/* ─── Fixed navbar ─── */}
      <header
        className={cn(
          'navbar fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-background/[0.88] border-b border-border backdrop-blur-[14px]'
            : 'bg-transparent border-b border-transparent'
        )}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Logo — left */}
          <Link href="/" className="inline-flex items-center">
            <Logo variant={scrolled ? 'onLight' : 'onDark'} language={language} />
          </Link>

          {/* Desktop nav — center */}
          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  'font-sans text-[14px] font-medium transition-colors',
                  scrolled
                    ? 'text-muted-foreground hover:text-primary'
                    : 'text-white/70 hover:text-white'
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Desktop auth — right */}
          <div className="hidden items-center gap-3 lg:flex">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className={cn(
                'relative flex h-10 w-10 items-center justify-center rounded-md transition-colors',
                scrolled
                  ? 'text-foreground hover:text-primary hover:bg-secondary'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              )}
              aria-label={t('nav.cart')}
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 font-sans text-[10px] font-bold text-primary-foreground">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
            <Link
              href="/contact"
              className={cn(
                'rounded-md px-4 py-2 font-sans text-[14px] font-medium transition-colors',
                scrolled
                  ? 'text-foreground hover:text-primary'
                  : 'text-white/80 hover:text-white'
              )}
            >
              {t('nav.customOrder')}
            </Link>
            <Link href="/marketplace" className="btn-primary">
              {t('nav.shopCollection')}
            </Link>
            <LanguageToggle scrolled={scrolled} className="ml-1" />
          </div>

          {/* Mobile action — right: show cart button briefly when items are added */}
          {showMobileCart ? (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className={cn(
                'relative flex items-center justify-center lg:hidden h-11 w-11 rounded-md',
                scrolled ? 'text-foreground hover:text-primary' : 'text-white/80 hover:text-white'
              )}
              aria-label={t('nav.cart')}
            >
              <ShoppingCart className={cn('h-6 w-6 transition-colors', scrolled ? 'text-foreground' : 'text-white')} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 font-sans text-[10px] font-bold text-primary-foreground">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
          ) : (
            <button
              onClick={() => setIsMenuOpen(true)}
              className="flex items-center justify-center lg:hidden h-11 w-11 rounded-md"
              aria-label="Open menu"
            >
              <Menu className={cn(
                'h-6 w-6 transition-colors',
                scrolled ? 'text-foreground' : 'text-white'
              )} />
            </button>
          )}
        </div>
      </header>

      {/* ─── Mobile full-screen overlay ─── */}
      {isMenuOpen && (
        <div
          ref={overlayRef}
          className="mobile-overlay fixed inset-0 z-[60] flex flex-col bg-ink"
        >
          {/* Top bar */}
          <div className="flex h-16 items-center justify-between px-4 sm:px-6">
            <Logo variant="onDark" language={language} />
            <button
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center justify-center h-11 w-11 rounded-md"
              aria-label="Close menu"
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>

          {/* Nav links — stacked */}
          <nav className="flex flex-1 flex-col items-start justify-center gap-6 px-8">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setIsMenuOpen(false)}
                className="mobile-menu-link font-display text-[32px] font-semibold tracking-[-0.5px] text-white/90 transition-colors hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Bottom — CTA */}
          <div className="mobile-menu-footer flex flex-col gap-3 px-8 pb-10">
            <div className="flex justify-between items-center mb-3">
              <span className="font-mono text-[9px] uppercase tracking-[2px] text-white/40">Select Language / ቋንቋ ይምረጡ</span>
              <LanguageToggle scrolled={false} />
            </div>
            <Link
              href="/contact"
              onClick={() => setIsMenuOpen(false)}
              className="flex h-12 items-center justify-center rounded-[6px] border border-white/20 font-sans text-[15px] font-medium text-white transition-colors hover:border-white/60 hover:bg-white/5"
            >
              {t('nav.customOrder')}
            </Link>
            <Link
              href="/marketplace"
              onClick={() => setIsMenuOpen(false)}
              className="flex h-12 items-center justify-center rounded-[6px] bg-primary font-sans text-[13px] font-semibold text-primary-foreground transition-all hover:bg-primary-dark"
            >
              {t('nav.shopCollection')}
            </Link>
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false)
                setCartOpen(true)
              }}
              className="relative flex h-12 items-center justify-center gap-2 rounded-[6px] border border-white/20 font-sans text-[15px] font-medium text-white transition-colors hover:border-white/60 hover:bg-white/5"
            >
              <ShoppingCart className="h-5 w-5" />
              {t('nav.cart')}
              {cartCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 font-sans text-[10px] font-bold text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ─── Cart drawer ─── */}
      <CartDrawer />
    </>
  )
}
