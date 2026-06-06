'use client'

import React, { useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setSubscribed(true)
    setEmail('')
    setTimeout(() => setSubscribed(false), 3000)
  }

  return (
    <footer className="w-full border-t border-surface-border bg-background py-16 px-6 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4 lg:gap-16">
          {/* Brand Info */}
          <div className="flex flex-col gap-4">
            <a href="#" className="text-xl font-bold tracking-tight">
              <span className="text-foreground">Dushanbe</span>
              <span className="text-accent">Sports</span>
            </a>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-6 max-w-xs">
              {t('footer.description')}
            </p>
          </div>

          {/* Neighborhoods */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-accent tracking-wider uppercase">{t('footer.neighborhoods')}</h3>
            <ul className="flex flex-col gap-2.5">
              {[
                t('footer.sinoDistrict'),
                t('footer.somoniDistrict'),
                t('footer.firdavsiDistrict'),
                t('footer.shohmansurDistrict'),
              ].map((label) => (
                <li key={label}>
                  <a href="#" className="text-sm text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-accent tracking-wider uppercase">{t('footer.platform')}</h3>
            <ul className="flex flex-col gap-2.5">
              <li>
                <a href="#" className="text-sm text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
                  {t('footer.privacy')}
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
                  {t('footer.terms')}
                </a>
              </li>
            </ul>
          </div>

          {/* Subscribe */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200 tracking-wider uppercase">{t('footer.stayUpdated')}</h3>
            <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm mt-1">
              <input
                type="email"
                placeholder={t('footer.yourEmail')}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 flex-1 rounded-md border border-surface-border bg-surface px-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 rounded-md bg-accent px-4 text-sm font-semibold text-black transition-colors hover:bg-accent-hover active:scale-95 cursor-pointer"
              >
                {subscribed ? t('footer.subscribed') : t('footer.subscribe')}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-16 border-t border-surface-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-zinc-500">
            © {new Date().getFullYear()} DushanbeSports. {t('footer.allRights')}
          </p>
        </div>
      </div>
    </footer>
  )
}
