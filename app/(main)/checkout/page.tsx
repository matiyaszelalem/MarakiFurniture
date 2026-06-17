'use client'

import { useState } from 'react'
import { Link } from 'next-view-transitions'
import {
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  ShoppingBasket,
} from 'lucide-react'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useCart } from '@/lib/context/CartContext'
import { formatETB } from '@/lib/format'

interface FormState {
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address: string
  notes: string
}

interface FormErrors {
  customer_name?: string
  customer_email?: string
  customer_phone?: string
  shipping_address?: string
}

type Status = 'idle' | 'submitting' | 'success' | 'error'

interface SuccessResult {
  order_number: string
  customer_name: string
}

export default function CheckoutPage() {
  const { t, language } = useLanguage()
  const { items, subtotal, count, clear } = useCart()

  const [form, setForm] = useState<FormState>({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    notes: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState<SuccessResult | null>(null)

  const isAm = language === 'am'

  const setField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const validate = (): boolean => {
    const next: FormErrors = {}
    if (form.customer_name.trim().length < 2) {
      next.customer_name = t('checkout.validation.name')
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email)) {
      next.customer_email = t('checkout.validation.email')
    }
    if (form.customer_phone.trim().length < 7) {
      next.customer_phone = t('checkout.validation.phone')
    }
    if (form.shipping_address.trim().length < 5) {
      next.shipping_address = t('checkout.validation.address')
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return

    if (!validate()) return

    setStatus('submitting')
    setServerError(null)

    try {
      const payload = {
        customer_name: form.customer_name.trim(),
        customer_email: form.customer_email.trim(),
        customer_phone: form.customer_phone.trim() || null,
        shipping_address: form.shipping_address.trim(),
        notes: form.notes.trim() || null,
        items: items.map((i) => ({
          product_id: i.product.id,
          product_name: i.product.name_en,
          unit_price: i.product.price_val,
          quantity: i.quantity,
        })),
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Request failed')
      }

      setSuccess({
        order_number: data.order_number,
        customer_name: form.customer_name.trim(),
      })
      setStatus('success')
      clear()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      setServerError(message)
      setStatus('error')
    }
  }

  /* ─── Success state ─── */
  if (status === 'success' && success) {
    return (
      <div className="w-full bg-background pt-16">
        <section className="mx-auto max-w-2xl px-6 py-20 sm:py-28">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 border border-primary/20 mb-6">
              <CheckCircle2 className="h-9 w-9 text-primary" />
            </div>
            <h1 className="section-heading-display text-center">
              {t('checkout.successTitle')}
            </h1>
            <p className="mt-4 max-w-md font-sans text-[15px] leading-[1.8] text-muted-foreground">
              {t('checkout.successDesc').replace('{name}', success.customer_name)}
            </p>

            <div className="mt-8 w-full max-w-sm rounded-[10px] border border-border bg-secondary/30 p-6 text-center">
              <span className="font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
                {t('checkout.orderNumber')}
              </span>
              <p className="mt-1 font-heading text-[22px] font-bold text-foreground">
                {success.order_number}
              </p>
            </div>

            <Link
              href="/marketplace"
              className="btn-primary mt-8 inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold"
            >
              <ShoppingBag size={16} />
              {t('checkout.continueShopping')}
            </Link>
          </div>
        </section>
      </div>
    )
  }

  /* ─── Empty cart state ─── */
  if (items.length === 0) {
    return (
      <div className="w-full bg-background pt-16">
        <section className="mx-auto max-w-2xl px-6 py-20 sm:py-28">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary border border-border mb-6">
              <ShoppingBasket className="h-8 w-8 text-muted-foreground" />
            </div>
            <h1 className="section-heading-display">{t('checkout.emptyCartTitle')}</h1>
            <p className="mt-4 max-w-md font-sans text-[15px] leading-[1.8] text-muted-foreground">
              {t('checkout.emptyCartDesc')}
            </p>
            <Link
              href="/marketplace"
              className="btn-primary mt-8 inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold"
            >
              {t('checkout.browseBtn')}
            </Link>
          </div>
        </section>
      </div>
    )
  }

  const inputCls =
    'w-full rounded-[8px] border border-border bg-card px-4 py-2.5 font-sans text-[14px] text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20 transition-colors'
  const errInputCls = 'border-destructive focus:border-destructive focus:ring-destructive/20'

  /* ─── Checkout form + summary ─── */
  return (
    <div className="w-full bg-background pt-16">
      {/* Header */}
      <section className="border-b border-border/60 bg-secondary/30 py-12">
        <div className="mx-auto max-w-[1100px] px-6 sm:px-8">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 font-sans text-[13px] text-muted-foreground hover:text-primary transition-colors mb-3"
          >
            <ArrowLeft size={14} />
            {t('checkout.backToCart')}
          </Link>
          <span className="section-heading-eyebrow">{t('checkout.eyebrow')}</span>
          <h1 className="section-heading-display">
            {isAm ? (
              <>ትእዛዝዎን <span className="text-primary">ያጠናቅቁ።</span></>
            ) : (
              <>Complete your <span className="text-primary">order.</span></>
            )}
          </h1>
          <p className="mt-3 max-w-[560px] font-sans text-[14px] leading-relaxed text-muted-foreground">
            {t('checkout.desc')}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-6 py-10 sm:px-8 sm:py-12">
        <form id="checkout-form" onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* ─── Form fields ─── */}
            <div className="lg:col-span-7">
              <h2 className="font-heading text-[18px] font-bold text-foreground mb-6">
                {t('checkout.contactTitle')}
              </h2>

              {status === 'error' && serverError && (
                <div className="mb-6 rounded-[8px] border border-destructive/30 bg-destructive/5 p-4">
                  <p className="font-sans text-[13px] font-semibold text-destructive">
                    {t('checkout.errorTitle')}
                  </p>
                  <p className="mt-1 font-sans text-[12px] text-destructive/80">
                    {serverError}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="name" className="font-sans text-[13px] font-medium text-foreground">
                    {t('checkout.nameLabel')}
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={form.customer_name}
                    onChange={(e) => setField('customer_name', e.target.value)}
                    className={`${inputCls} ${errors.customer_name ? errInputCls : ''}`}
                    autoComplete="name"
                  />
                  {errors.customer_name && (
                    <span className="font-sans text-[12px] text-destructive">{errors.customer_name}</span>
                  )}
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="font-sans text-[13px] font-medium text-foreground">
                    {t('checkout.emailLabel')}
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.customer_email}
                    onChange={(e) => setField('customer_email', e.target.value)}
                    className={`${inputCls} ${errors.customer_email ? errInputCls : ''}`}
                    autoComplete="email"
                  />
                  {errors.customer_email && (
                    <span className="font-sans text-[12px] text-destructive">{errors.customer_email}</span>
                  )}
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="phone" className="font-sans text-[13px] font-medium text-foreground">
                    {t('checkout.phoneLabel')}
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={form.customer_phone}
                    onChange={(e) => setField('customer_phone', e.target.value)}
                    className={`${inputCls} ${errors.customer_phone ? errInputCls : ''}`}
                    autoComplete="tel"
                  />
                  {errors.customer_phone && (
                    <span className="font-sans text-[12px] text-destructive">{errors.customer_phone}</span>
                  )}
                </div>

                {/* Address */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="address" className="font-sans text-[13px] font-medium text-foreground">
                    {t('checkout.addressLabel')}
                  </label>
                  <textarea
                    id="address"
                    rows={3}
                    value={form.shipping_address}
                    onChange={(e) => setField('shipping_address', e.target.value)}
                    placeholder={t('checkout.addressPlaceholder')}
                    className={`${inputCls} resize-none ${errors.shipping_address ? errInputCls : ''}`}
                    autoComplete="street-address"
                  />
                  {errors.shipping_address && (
                    <span className="font-sans text-[12px] text-destructive">{errors.shipping_address}</span>
                  )}
                </div>

                {/* Notes */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="notes" className="font-sans text-[13px] font-medium text-foreground">
                    {t('checkout.notesLabel')}
                  </label>
                  <textarea
                    id="notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setField('notes', e.target.value)}
                    placeholder={t('checkout.notesPlaceholder')}
                    className={`${inputCls} resize-none`}
                  />
                </div>
              </div>

              {/* Submit (mobile) */}
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="btn-primary mt-8 flex w-full items-center justify-center gap-2 py-3.5 text-[14px] font-semibold disabled:opacity-60 lg:hidden"
              >
                {status === 'submitting' ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    {t('checkout.placing')}
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    {t('checkout.placeOrder')}
                  </>
                )}
              </button>
            </div>

            {/* ─── Order Summary ─── */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="card-base p-6 bg-card">
                <h2 className="font-heading text-[16px] font-bold text-foreground mb-4">
                  {t('checkout.summaryTitle')}
                </h2>

                {/* Line items */}
                <ul className="divide-y divide-border/60">
                  {items.map((item) => (
                    <li key={item.product.id} className="flex gap-3 py-3 first:pt-0">
                      {item.product.image_url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.product.image_url}
                          alt=""
                          className="h-12 w-12 shrink-0 rounded-[6px] border border-border object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[6px] border border-border bg-secondary">
                          <ShoppingBag size={14} className="text-muted-foreground" />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col min-w-0">
                        <p className="font-sans text-[13px] font-semibold text-foreground truncate">
                          {item.product.name_en}
                        </p>
                        <span className="font-sans text-[12px] text-muted-foreground">
                          {t('cart.itemCount').replace('{count}', String(item.quantity))}
                        </span>
                      </div>
                      <span className="shrink-0 font-sans text-[13px] font-semibold text-foreground">
                        {formatETB(item.product.price_val * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Subtotal */}
                <div className="mt-4 border-t border-border pt-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-sans text-[13px] text-muted-foreground">
                      {t('checkout.itemsLabel').replace('{count}', String(count))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-[16px] font-bold text-foreground">
                      {t('checkout.subtotalLabel')}
                    </span>
                    <span className="font-heading text-[22px] font-bold text-foreground">
                      {formatETB(subtotal)}
                    </span>
                  </div>
                </div>

                {/* Submit (desktop) */}
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="btn-primary mt-5 hidden w-full items-center justify-center gap-2 py-3.5 text-[14px] font-semibold disabled:opacity-60 lg:flex"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      {t('checkout.placing')}
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      {t('checkout.placeOrder')}
                    </>
                  )}
                </button>

                <p className="mt-3 text-center font-sans text-[11px] leading-relaxed text-muted-foreground">
                  {t('checkout.desc')}
                </p>
              </div>
            </aside>
          </div>
        </form>
      </section>
    </div>
  )
}
