import { Hero } from '@/components/landing/Hero'
import { TrustBar } from '@/components/landing/TrustBar'
import { Features } from '@/components/landing/Features'
import { Testimonials } from '@/components/landing/Testimonials'
import { Contact } from '@/components/landing/Contact'

export default function Home() {
  return (
    <>
      <Hero />
      <TrustBar />
      <Features />
      <Testimonials />
      <Contact />
    </>
  )
}
