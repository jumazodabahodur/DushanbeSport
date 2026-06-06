'use client'

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { translations, Language, TranslationKey } from '@/locales/translations'

interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: TranslationKey) => string
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: (key) => key,
})

const STORAGE_KEY = 'ds_language'

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Start with 'en' on both server and client to avoid hydration mismatch
  const [language, setLang] = useState<Language>('en')
  const [isHydrated, setIsHydrated] = useState(false)

  // Sync with localStorage after hydration
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && ['tj', 'ru', 'en'].includes(stored)) {
      setLang(stored as Language)
    }
    setIsHydrated(true)
  }, [])

  const setLanguage = useCallback((lang: Language) => {
    setLang(lang)
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, lang)
    }
  }, [])

  const t = useCallback(
    (key: TranslationKey) => {
      return translations[language][key] || key
    },
    [language]
  )

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <span suppressHydrationWarning style={{ display: 'none' }}>
        {isHydrated ? 'hydrated' : 'not-hydrated'}
      </span>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
