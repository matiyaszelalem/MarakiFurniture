'use client'

import { useLanguage } from '@/lib/context/LanguageContext'
import type { Language } from '@/lib/context/LanguageContext'
import { cn } from '@/lib/utils'
import { ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

interface LanguageToggleProps {
  scrolled?: boolean
  className?: string
}

const languages = [
  { code: 'en' as Language, name: 'English', flag: '/flag-united-kingdom.png' },
  { code: 'am' as Language, name: 'አማርኛ', flag: '/flag-ethiopia.png' },
]

export function LanguageToggle({ scrolled = true, className }: LanguageToggleProps) {
  const { language, setLanguage } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const currentLanguage = languages.find(lang => lang.code === language)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleLanguageChange = (code: Language) => {
    setLanguage(code)
    setIsOpen(false)
  }

  return (
    <div
      ref={dropdownRef}
      className={cn('relative', className)}
    >
      {/* Dropdown button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-md border transition-colors font-sans text-[14px] font-medium focus:outline-none focus:ring-2 focus:ring-primary/30',
          scrolled
            ? 'bg-transparent border-border text-foreground hover:text-primary hover:border-primary/60'
            : 'bg-transparent border-white/20 text-white hover:text-white hover:border-white/40',
          isOpen && (scrolled ? 'bg-foreground/5' : 'bg-white/10')
        )}
        aria-label="Select language"
        aria-expanded={isOpen}
      >
        {currentLanguage && (
          <img 
            src={currentLanguage.flag} 
            alt={currentLanguage.name}
            className="w-5 h-5 rounded-sm object-cover"
          />
        )}
        <span className="font-sans text-[13px] font-medium">{currentLanguage?.name}</span>
        <ChevronDown
          size={16}
          className={cn(
            'transition-transform duration-300',
            isOpen && 'rotate-180'
          )}
          strokeWidth={2}
        />
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div
          className={cn(
            'absolute top-full right-0 mt-2 w-[180px] rounded-lg border shadow-lg z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200',
            scrolled
              ? 'bg-background border-foreground/10'
              : 'bg-ink/95 border-white/10'
          )}
        >
          {languages.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleLanguageChange(lang.code)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 text-left font-sans text-[13px] transition-all duration-200 border-b last:border-b-0',
                language === lang.code
                  ? scrolled
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'bg-primary/20 text-primary font-semibold'
                  : scrolled
                    ? 'text-foreground/70 hover:bg-foreground/5 hover:text-foreground'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
              )}
            >
              <img 
                src={lang.flag} 
                alt={lang.name}
                className="w-5 h-5 rounded-sm object-cover flex-shrink-0"
              />
              <span className="flex-grow">{lang.name}</span>
              {language === lang.code && (
                <svg className="w-4 h-4 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
