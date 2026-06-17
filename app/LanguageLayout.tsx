'use client'

import { useLanguage } from '@/lib/context/LanguageContext'
import { useEffect, useState } from 'react'

interface LanguageLayoutProps {
  children: React.ReactNode
  fontSansVar: string
  fontDisplayVar: string
  fontMonoVar: string
  fontEthiopicVar: string
}

export function LanguageLayout({
  children,
  fontSansVar,
  fontDisplayVar,
  fontMonoVar,
  fontEthiopicVar,
}: LanguageLayoutProps) {
  const { language } = useLanguage()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <html
        lang="en"
        className={`${fontSansVar} ${fontDisplayVar} ${fontMonoVar} ${fontEthiopicVar}`}
      >
        <body className="min-h-screen bg-background font-sans text-foreground antialiased">
          {children}
        </body>
      </html>
    )
  }

  return (
    <html
      lang={language}
      className={`${fontSansVar} ${fontDisplayVar} ${fontMonoVar} ${fontEthiopicVar}`}
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  )
}
