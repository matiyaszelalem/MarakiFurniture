import { Metadata } from 'next'
import { Contact } from '@/components/landing/Contact'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with Maraki Furniture for custom orders, showroom visits, and general inquiries.',
}

export default function ContactPage() {
  return (
    <div className="pt-16">
      <Contact />
    </div>
  )
}
