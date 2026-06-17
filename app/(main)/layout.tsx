import { Navbar } from '@/components/landing/Navbar'
import { Footer } from '@/components/landing/Footer'
import { ScrollAnimations } from '@/components/landing/ScrollAnimations'
import { CartProvider } from '@/lib/context/CartContext'

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <CartProvider>
      <Navbar />
      <main className="relative flex min-h-screen flex-col overflow-hidden">
        {children}
      </main>
      <Footer />
      <ScrollAnimations />
    </CartProvider>
  )
}
