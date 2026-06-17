'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { translations } from '../translations'

export type Language = 'en' | 'am'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (path: string) => any
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('language') as Language
    if (saved === 'en' || saved === 'am') {
      setLanguageState(saved)
      if (typeof document !== 'undefined') {
        document.documentElement.lang = saved
      }
    }
    setMounted(true)
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('language', lang)
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang
    }
  }

  // Dot-notation translation helper with fallback to English
  const t = (path: string) => {
    const keys = path.split('.')
    let result: any = translations[language]
    
    for (const key of keys) {
      if (result && key in result) {
        result = result[key]
      } else {
        // Fallback to English
        let fallback: any = translations['en']
        for (const fKey of keys) {
          if (fallback && fKey in fallback) {
            fallback = fallback[fKey]
          } else {
            return path
          }
        }
        return fallback
      }
    }
    
    return result
  }

  // Prevent hydration mismatch by using the default 'en' state on initial render
  // and updating with client state (if 'am') in the useEffect, which runs only in the browser.
  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
