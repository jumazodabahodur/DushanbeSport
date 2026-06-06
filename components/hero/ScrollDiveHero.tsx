'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'

export default function ScrollDiveHero() {
  const { t } = useLanguage()
  const containerRef = useRef<HTMLDivElement>(null)

  // Track scroll progress
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  })

  // Smooth scroll progress
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })

  // Stadium background fades in as we scroll
  const backgroundOpacity = useTransform(smoothProgress, [0, 0.2, 0.8], [0.1, 0.4, 0.1])
  
  // Zoom into the grass field (center 75% = lower middle where grass is)
  const backgroundScale = useTransform(smoothProgress, [0, 1], [1, 1.8])
  
  // Pull the grass UP into view as we scroll
  const backgroundY = useTransform(smoothProgress, [0, 1], ['0%', '-35%'])

  // Content fades out as we scroll down
  const contentOpacity = useTransform(smoothProgress, [0, 0.5], [1, 0])
  const contentY = useTransform(smoothProgress, [0, 0.5], ['0%', '-50%'])

  return (
    <section ref={containerRef} className="relative w-full h-[150vh] bg-[#09090b]">
      
      {/* Sticky container for scroll animation */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col items-center justify-center">
        
        {/* BACKGROUND: Scroll-driven grass field reveal */}
        <motion.div 
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            opacity: backgroundOpacity,
            scale: backgroundScale,
            y: backgroundY,
            transformOrigin: 'center 75%',
          }}
        >
          {/* Stadium Image - Grass field visible */}
          <div
            className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat brightness-[0.4] contrast-[1.1] saturate-[1.2]"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1577223625816-7546f13df25d?q=80&w=2400&auto=format&fit=crop')`,
            }}
          />
        </motion.div>
        
        {/* Smooth blend gradient at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-linear-to-t from-[#09090b] via-transparent to-transparent z-1 pointer-events-none" />
        

        {/* CONTENT: Scroll-driven fade out */}
        <motion.div 
          className="relative z-10 w-full max-w-5xl mx-auto px-4 flex flex-col items-center text-center"
          style={{
            opacity: contentOpacity,
            y: contentY,
          }}
        >
          
          {/* 1. Badge Fade-in */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              {t('hero.tagline')}
            </span>
          </motion.div>

          {/* 2. Title Fade-in */}
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-3xl"
          >
            {t('hero.title')} <span className="text-accent">{t('hero.highlight')} ⚽</span>
          </motion.h1>

          {/* 3. Subtitle Fade-in */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mt-6 text-zinc-400 text-base md:text-lg max-w-2xl leading-relaxed"
          >
            {t('hero.description')}
          </motion.p>

          {/* 4. Button (Safely Positioned here with fixed margins) */}
          <motion.a 
            href="#venues"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="mt-8 px-8 py-3.5 bg-accent hover:bg-accent/90 text-black font-bold rounded-full flex items-center gap-2 transition-all shadow-xl shadow-accent/20 group"
          >
            {t('buttons.bookNow')}
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </motion.a>

          {/* 5. Stats Grid (No overlapping, perfectly structured) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-16 w-full grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-4 border-t border-zinc-800/60 pt-10"
          >
            <div className="flex flex-col items-center">
              <span className="text-3xl md:text-4xl font-bold text-white tracking-tight">20+</span>
              <span className="text-xs md:text-sm text-zinc-400 mt-1 uppercase tracking-wider">{t('stats.fields')}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl md:text-4xl font-bold text-accent tracking-tight">100%</span>
              <span className="text-xs md:text-sm text-zinc-400 mt-1 uppercase tracking-wider">{t('stats.availability')}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl md:text-4xl font-bold text-white tracking-tight">500+</span>
              <span className="text-xs md:text-sm text-zinc-400 mt-1 uppercase tracking-wider">{t('stats.players')}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl md:text-4xl font-bold text-white tracking-tight">15m</span>
              <span className="text-xs md:text-sm text-zinc-400 mt-1 uppercase tracking-wider">{t('stats.booking')}</span>
            </div>
          </motion.div>

        </motion.div>

      </div>
    </section>
  )
}
