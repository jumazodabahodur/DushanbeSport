'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/components/AuthContext'
import { useLanguage } from '@/context/LanguageContext'
import { Language } from '@/locales/translations'

const languages: { code: Language; label: string; flag: string }[] = [
  { code: 'tj', label: 'TJ', flag: '🇹🇯' },
  { code: 'ru', label: 'RU', flag: '🇷🇺' },
  { code: 'en', label: 'EN', flag: '🇬🇧' },
]

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isLoading, logout } = useAuth()
  const { language, setLanguage, t } = useLanguage()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [langDropdownOpen, setLangDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const langDropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleLogout = async () => {
    await logout()
    setDropdownOpen(false)
    router.push('/')
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-surface-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl h-20 items-center justify-between px-6 sm:px-8">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <Link href="/" className="text-2xl font-bold tracking-tight select-none">
            <span className="text-foreground">Dushanbe</span>
            <span className="text-accent">Sports</span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            href="/"
            className={`relative py-2 text-sm font-medium transition-colors hover:text-accent ${
              pathname === '/' ? 'text-accent' : 'text-zinc-400'
            }`}
          >
            {t('nav.search')}
            {pathname === '/' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />}
          </Link>
          <Link
            href="/venues"
            className={`relative py-2 text-sm font-medium transition-colors hover:text-zinc-50 ${
              pathname === '/venues' ? 'text-accent' : 'text-zinc-400'
            }`}
          >
            {t('nav.venues')}
            {pathname === '/venues' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />}
          </Link>
          <Link
            href={user ? '/dashboard' : '/login'}
            className={`relative py-2 text-sm font-medium transition-colors hover:text-zinc-50 ${
              pathname === '/dashboard' ? 'text-accent' : 'text-zinc-400'
            }`}
          >
            {t('nav.bookings')}
            {pathname === '/dashboard' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />}
          </Link>
          <Link
            href="/games"
            className={`relative py-2 text-sm font-medium transition-colors hover:text-zinc-50 flex items-center gap-1.5 ${
              pathname === '/games' ? 'text-accent' : 'text-zinc-400'
            }`}
          >
            <span className="flex h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            Матчи
            {pathname === '/games' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />}
          </Link>
          <Link
            href="/support"
            className={`relative py-2 text-sm font-medium transition-colors hover:text-zinc-50 ${
              pathname === '/support' ? 'text-accent' : 'text-zinc-400'
            }`}
          >
            {t('nav.support')}
            {pathname === '/support' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />}
          </Link>
        </nav>

        {/* Auth Area with Language & Theme */}
        <div className="flex items-center gap-3">
          {/* Language Dropdown */}
          <div className="relative" ref={langDropdownRef}>
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="h-9 px-3 rounded-lg border border-surface-border bg-surface flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all cursor-pointer"
            >
              <span>{languages.find(l => l.code === language)?.flag}</span>
              <span className="uppercase">{language}</span>
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-40 rounded-xl border border-surface-border bg-surface shadow-2xl shadow-black/20 dark:shadow-black/50 overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code)
                      setLangDropdownOpen(false)
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                      language === lang.code
                        ? 'bg-accent/10 text-accent'
                        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50'
                    }`}
                  >
                    <span className="text-lg">{lang.flag}</span>
                    <span>{lang.label}</span>
                    {language === lang.code && (
                      <svg className="h-4 w-4 ml-auto text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="w-px h-6 bg-surface-border hidden sm:block" />

          {isLoading ? (
            // Skeleton placeholder while checking localStorage
            <div className="h-9 w-20 rounded-lg bg-zinc-800 animate-pulse" />
          ) : user ? (
            // ── Logged in: avatar + dropdown ──
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 rounded-full border border-surface-border bg-zinc-900 pl-3 pr-1 py-1 hover:border-zinc-600 transition-all cursor-pointer group"
              >
                <span className="text-xs font-semibold text-zinc-300 group-hover:text-zinc-100 transition-colors max-w-25 truncate hidden sm:block">
                  {user.name}
                </span>
                <div className="h-7 w-7 rounded-full bg-accent flex items-center justify-center text-[11px] font-bold text-black shrink-0">
                  {user.initials}
                </div>
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-surface-border bg-surface shadow-2xl shadow-black/20 dark:shadow-black/50 overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  {/* User info */}
                  <div className="px-4 py-3 border-b border-surface-border">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">{user.name}</p>
                    <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                  </div>

                  {/* Menu items */}
                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors cursor-pointer"
                    >
                      <svg className="h-4 w-4 text-zinc-400 dark:text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                      {t('nav.dashboard')}
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors cursor-pointer"
                    >
                      <svg className="h-4 w-4 text-zinc-400 dark:text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {t('nav.bookings')}
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors cursor-pointer"
                    >
                      <svg className="h-4 w-4 text-zinc-400 dark:text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {t('nav.profile')}
                    </Link>
                  </div>

                  <div className="border-t border-surface-border py-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-300 transition-colors cursor-pointer"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      {t('auth.signOut')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // ── Not logged in: Sign In + Register ──
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex h-9 items-center justify-center rounded-lg border border-surface-border px-4 text-sm font-semibold text-zinc-300 transition-all hover:bg-zinc-800 hover:text-white cursor-pointer"
              >
                {t('auth.signIn')}
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-accent px-4 text-sm font-semibold text-black transition-all hover:bg-accent-hover active:scale-95 cursor-pointer"
              >
                {t('auth.register')}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
