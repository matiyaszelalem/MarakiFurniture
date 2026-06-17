'use client'

import { useState } from 'react'
import { MapPin, Phone, Mail, ChevronDown, CheckCircle2, Loader2 } from 'lucide-react'
import { useLanguage } from '@/lib/context/LanguageContext'

export function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { t, language } = useLanguage()

  const validate = (form: HTMLFormElement): boolean => {
    const data = new FormData(form)
    const newErrors: Record<string, string> = {}

    const name = (data.get('name') as string)?.trim()
    const email = (data.get('email') as string)?.trim()
    const message = (data.get('message') as string)?.trim()
    const subject = data.get('subject') as string

    if (!name || name.length < 2) newErrors.name = t('contact.form.validation.name')
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = t('contact.form.validation.email')
    if (!subject) newErrors.subject = t('contact.form.validation.subject')
    if (!message || message.length < 10) newErrors.message = t('contact.form.validation.message')
    if (message && message.length > 2000) newErrors.message = t('contact.form.validation.message')

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget

    if (!validate(form)) return

    setIsSubmitting(true)

    try {
      const data = new FormData(form)
      const body = {
        name: data.get("name"),
        email: data.get("email"),
        phone: data.get("phone"),
        subject: data.get("subject"),
        message: data.get("message"),
        website: data.get("website"),  // honeypot
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        setErrors({ submit: err.error ?? "Something went wrong." })
        setIsSubmitting(false)
        return
      }

      setIsSuccess(true)
    } catch {
      setErrors({ submit: "Network error. Please try again." })
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setIsSuccess(false)
    setErrors({})
  }

  return (
    <section id="contact" className="w-full bg-card px-6 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">

          {/* Left Column — Info */}
          <div className="lg:col-span-5">
            <div className="section-header">
              <span className="section-heading-eyebrow inline-block">
                {t('contact.eyebrow')}
              </span>
              <h2 className="mt-4 max-w-[380px] section-heading-display" style={{ fontSize: 'clamp(28px, 4vw, 40px)', letterSpacing: '-1px' }}>
                {language === 'am' ? (
                  <>ቦታዎን እናስውብ<span className="text-primary">።</span></>
                ) : (
                  <>Let&apos;s furnish your <span className="text-primary">space.</span></>
                )}
              </h2>
            </div>

            <p className="mb-10 mt-4 font-sans text-[15px] leading-[1.8] text-muted-foreground">
              {t('contact.description')}
            </p>

            <div className="flex flex-col gap-5">
              {/* Item 1 */}
              <div className="flex items-start gap-3">
                <div className="flex h-[40px] w-[40px] flex-shrink-0 items-center justify-center rounded-[10px] bg-primary/[0.08]">
                  <MapPin size={18} strokeWidth={1.5} className="text-primary" />
                </div>
                <div className="flex flex-col pt-0.5">
                  <span className="font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">{t('contact.showroomTitle')}</span>
                  <span className="mt-1 font-sans text-[14px] font-medium text-foreground">{t('contact.showroomAddress')}</span>
                </div>
              </div>

              {/* Item 2 */}
              <div className="flex items-start gap-3">
                <div className="flex h-[40px] w-[40px] flex-shrink-0 items-center justify-center rounded-[10px] bg-primary/[0.08]">
                  <Phone size={18} strokeWidth={1.5} className="text-primary" />
                </div>
                <div className="flex flex-col pt-0.5">
                  <span className="font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">{t('contact.phone')}</span>
                  <span className="mt-1 font-sans text-[14px] font-medium text-foreground">+251 911 23 4567</span>
                </div>
              </div>

              {/* Item 3 */}
              <div className="flex items-start gap-3">
                <div className="flex h-[40px] w-[40px] flex-shrink-0 items-center justify-center rounded-[10px] bg-primary/[0.08]">
                  <Mail size={18} strokeWidth={1.5} className="text-primary" />
                </div>
                <div className="flex flex-col pt-0.5">
                  <span className="font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">{t('contact.email')}</span>
                  <span className="mt-1 font-sans text-[14px] font-medium text-foreground">info@marakifurniture.com</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column — Form */}
          <div className="lg:col-span-7">
            <div className="card-base p-6 sm:p-8">

              {isSuccess ? (
                <div className="flex h-[400px] flex-col items-center justify-center text-center">
                  <div className="mb-6 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-primary/[0.08]">
                    <CheckCircle2 size={36} className="text-primary" />
                  </div>
                  <h3 className="font-heading text-[20px] font-semibold text-foreground">
                    {t('contact.form.successHeader')}
                  </h3>
                  <p className="mt-2 font-sans text-[14px] text-muted-foreground">
                    {t('contact.form.successDesc')}
                  </p>
                  <button
                    onClick={resetForm}
                    className="mt-6 font-sans text-[14px] font-semibold text-primary transition-colors hover:text-primary-dark"
                  >
                    {t('contact.form.resetBtn')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
                  {/* Honeypot field for spam prevention */}
                  <div className="hidden" aria-hidden="true">
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                  </div>

                  {/* Row 1 */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex flex-col">
                      <label htmlFor="contact-name" className="mb-1.5 font-sans text-[13px] font-medium text-foreground">{t('contact.form.nameLabel')}</label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        placeholder="Wubetu Maraki"
                        className="rounded-[8px] border border-border bg-background px-4 py-3 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12"
                      />
                      {errors.name && <p className="mt-1 font-sans text-[12px] text-destructive">{errors.name}</p>}
                    </div>
                    <div className="flex flex-col">
                      <label htmlFor="contact-email" className="mb-1.5 font-sans text-[13px] font-medium text-foreground">{t('contact.form.emailLabel')}</label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        placeholder="wubetu@example.com"
                        className="rounded-[8px] border border-border bg-background px-4 py-3 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12"
                      />
                      {errors.email && <p className="mt-1 font-sans text-[12px] text-destructive">{errors.email}</p>}
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex flex-col">
                      <label htmlFor="contact-phone" className="mb-1.5 font-sans text-[13px] font-medium text-foreground">{t('contact.form.phoneLabel')}</label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        placeholder="+251 911 ..."
                        className="rounded-[8px] border border-border bg-background px-4 py-3 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12"
                      />
                    </div>
                    <div className="flex flex-col">
                      <label htmlFor="contact-subject" className="mb-1.5 font-sans text-[13px] font-medium text-foreground">{t('contact.form.subjectLabel')}</label>
                      <div className="relative">
                        <select
                          id="contact-subject"
                          name="subject"
                          required
                          defaultValue=""
                          className="w-full appearance-none rounded-[8px] border border-border bg-background px-4 py-3 font-sans text-[15px] text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12"
                        >
                          <option value="" disabled>{t('contact.form.subjectPlaceholder')}</option>
                          <option value="general">{t('contact.form.subjects.general')}</option>
                          <option value="custom">{t('contact.form.subjects.custom')}</option>
                          <option value="showroom">{t('contact.form.subjects.showroom')}</option>
                          <option value="corporate">{t('contact.form.subjects.corporate')}</option>
                          <option value="other">{t('contact.form.subjects.other')}</option>
                        </select>
                        <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      </div>
                      {errors.subject && <p className="mt-1 font-sans text-[12px] text-destructive">{errors.subject}</p>}
                    </div>
                  </div>

                  {/* Row 3 */}
                  <div className="flex flex-col">
                    <label htmlFor="contact-message" className="mb-1.5 font-sans text-[13px] font-medium text-foreground">{t('contact.form.messageLabel')}</label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      maxLength={2000}
                      placeholder={t('contact.form.messagePlaceholder')}
                      className="resize-none rounded-[8px] border border-border bg-background px-4 py-3 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12"
                    />
                    {errors.message && <p className="mt-1 font-sans text-[12px] text-destructive">{errors.message}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary mt-2 w-full py-[14px] disabled:opacity-80 animate-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="mr-2 animate-spin" />
                        {t('contact.form.sendingBtn')}
                      </>
                    ) : (
                      t('contact.form.sendBtn')
                    )}
                  </button>
                  {errors.submit && <p className="mt-2 font-sans text-[12px] text-destructive">{errors.submit}</p>}
                </form>
              )}

            </div>
          </div>

        </div>

        {/* Showroom Location Map Section */}
        <div className="mt-20 sm:mt-24">
          <div className="mb-8">
            <span className="section-heading-eyebrow">{t('contact.visitUs')}</span>
            <h3 className="mt-4 section-heading-display" style={{ fontSize: 'clamp(24px, 3vw, 36px)' }}>
              {language === 'am' ? (
                <>በማሳያ ክፍላችን <span className="text-primary">ያግኙን</span></>
              ) : (
                <>Find us at our <span className="text-primary">showroom</span></>
              )}
            </h3>
          </div>
          
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-start">
            {/* Map */}
            <div className="card card-base overflow-hidden h-[400px] lg:h-[500px]">
              <iframe
                title="Maraki Furniture Showroom Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3939.7484647876434!2d38.79476!3d9.03778!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b85f5a5a5a5a5%3A0x5a5a5a5a5a5a5a5a!2sBole%20Road%2C%20Addis%20Ababa%2C%20Ethiopia!5e0!3m2!1sen!2sus!4v1686000000000"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full"
              />
            </div>

            {/* Info Cards */}
            <div className="space-y-6">
              <div className="card card-base p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <MapPin size={20} className="text-primary" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="font-heading text-[16px] font-semibold text-foreground mb-1">{t('contact.showroomTitle')}</h4>
                    <p className="font-sans text-[14px] text-muted-foreground leading-relaxed">{t('contact.showroomAddress')}</p>
                  </div>
                </div>
              </div>

              <div className="card card-base p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Phone size={20} className="text-primary" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="font-heading text-[16px] font-semibold text-foreground mb-1">{t('contact.phone')}</h4>
                    <p className="font-sans text-[14px] text-muted-foreground leading-relaxed">+251 911 234 567<br /><span className="text-sm">{t('contact.hours')}</span></p>
                  </div>
                </div>
              </div>

              <div className="card card-base p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Mail size={20} className="text-primary" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="font-heading text-[16px] font-semibold text-foreground mb-1">Email</h4>
                    <p className="font-sans text-[14px] text-muted-foreground leading-relaxed">info@marakifurniture.com<br /><span className="text-sm">{t('contact.responseTime')}</span></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
