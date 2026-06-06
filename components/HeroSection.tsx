'use client'

import React from 'react'
import { useLanguage } from '@/context/LanguageContext'

export default function HeroSection() {
  const { t } = useLanguage()

  return (
    <section className="relative overflow-hidden bg-zinc-50 dark:bg-black py-28 md:py-36 px-6 sm:px-8 border-b border-surface-border">
      {/* Subtle Grid Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(34,197,94,0.06),rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370a_1px,transparent_1px),linear-gradient(to_bottom,#1f29370a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      <div className="relative mx-auto max-w-4xl text-center flex flex-col items-center">
        {/* Tagline */}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 border border-accent/25 px-4 py-1.5 text-xs font-semibold text-accent tracking-wide mb-6 animate-pulse select-none">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {t('hero.tagline')}
        </span>

        {/* Title */}
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl lg:text-6xl leading-[1.1] max-w-3xl">
          {t('hero.title')}{' '}
          <span className="text-accent underline decoration-accent/30 decoration-wavy underline-offset-8">
            {t('hero.highlight')}
          </span>{' '}
          {t('hero.location')}
        </h1>

        {/* Description */}
        <p className="mt-6 max-w-2xl text-base md:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">
          {t('hero.description')}
        </p>
      </div>
    </section>
  )
}
