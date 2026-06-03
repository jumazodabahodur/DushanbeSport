'use client'

import React, { useState, useMemo, useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { Venue } from '@/types'
import { useLanguage } from '@/context/LanguageContext'
import VenueCard from './VenueCard'

interface VenueShowcaseProps {
  initialVenues: Venue[]
}

const NEIGHBORHOODS = ['All Areas', 'Sino', 'Somoni', 'Firdavsi', 'Shohmansur']

// Simple mapper matching seed entries to neighborhoods
function getNeighborhood(address: string) {
  const lowercase = address.toLowerCase()
  if (lowercase.includes('сино') || lowercase.includes('82') || lowercase.includes('зарафшон') || lowercase.includes('караболо') || lowercase.includes('112') || lowercase.includes('33')) {
    return 'Sino'
  }
  if (lowercase.includes('фирдавси') || lowercase.includes('карабаева') || lowercase.includes('кабир')) {
    return 'Firdavsi'
  }
  if (lowercase.includes('шохмансур') || lowercase.includes('айни') || lowercase.includes('аэропорт')) {
    return 'Shohmansur'
  }
  return 'Somoni'
}

export default function VenueShowcase({ initialVenues }: VenueShowcaseProps) {
  const { t } = useLanguage()
  const sectionRef = useRef<HTMLDivElement>(null)
  const [selectedNeighborhoodTab, setSelectedNeighborhoodTab] = useState('All Areas')
  const [searchQuery, setSearchQuery] = useState('')

  // Scroll tracking for parallax background
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  })

  // Smooth scroll progress
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })

  // Background opacity: 0.3 → 1.0 as user scrolls through section
  const backgroundOpacity = useTransform(smoothProgress, [0, 0.5], [0.3, 1])

  // Y Parallax: move from 0 to -150px for dramatic depth effect
  const backgroundY = useTransform(smoothProgress, [0, 1], ['0%', '-15%'])

  // Scale for zoom effect - field gets closer as you scroll
  const backgroundScale = useTransform(smoothProgress, [0, 1], [1, 1.2])

  // Filtered venues list based on text search and neighborhood tab
  const filteredVenues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return initialVenues.filter((venue) => {
      const tabMatch =
        selectedNeighborhoodTab === 'All Areas' ||
        getNeighborhood(venue.address).toLowerCase() === selectedNeighborhoodTab.toLowerCase()

      const textMatch =
        !q ||
        venue.name.toLowerCase().includes(q) ||
        venue.address.toLowerCase().includes(q)

      return tabMatch && textMatch
    })
  }, [initialVenues, selectedNeighborhoodTab, searchQuery])

  return (
    <section
      ref={sectionRef}
      id="venues"
      className="relative w-full min-h-[120vh] py-20 px-6 sm:px-8 scroll-mt-20 overflow-hidden"
    >
      {/* Parallax Stadium Background */}
      <motion.div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          opacity: backgroundOpacity,
          y: backgroundY,
          scale: backgroundScale,
        }}
      >
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1518604664194-637f7eb15a16?q=80&w=2400&auto=format&fit=crop')`,
          }}
        />
        {/* Dark overlay so text stays readable over the grass image */}
        <div className="absolute inset-0 bg-black/60" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* Section header */}
        <div className="text-center mb-10">
          <span className="inline-block text-[11px] font-bold text-accent uppercase tracking-[0.3em] mb-2">
            {t('showcase.dushanbePitches')}
          </span>
          <h2 className="text-4xl font-extrabold text-white tracking-tight">
            {t('showcase.premiumVenues')}
          </h2>
          <p className="mt-2 text-sm text-zinc-400 max-w-md mx-auto">
            {t('showcase.handPicked')}
          </p>
        </div>

        {/* Search + Filter bar */}
        <div className="mb-10 flex flex-col gap-4 items-center">

          {/* Text search input */}
          <div className="relative w-full max-w-xl">
            <svg
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400"
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search venues by name or address…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 w-full rounded-2xl border border-white/10 bg-white/8 backdrop-blur-xl pl-11 pr-4 text-sm text-white placeholder-zinc-500 outline-none ring-0 transition-all focus:border-accent/60 focus:bg-white/12 focus:ring-2 focus:ring-accent/20"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-700 text-zinc-300 hover:bg-zinc-600 hover:text-white transition-colors cursor-pointer"
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Neighborhood pill tabs */}
          <div className="flex flex-wrap justify-center gap-2">
            {NEIGHBORHOODS.map((tab) => {
              const isActive = selectedNeighborhoodTab === tab
              return (
                <button
                  key={tab}
                  onClick={() => setSelectedNeighborhoodTab(tab)}
                  className={`h-9 px-5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer border ${
                    isActive
                      ? 'bg-accent border-accent text-black shadow-lg shadow-accent/25'
                      : 'border-white/15 bg-white/8 text-zinc-300 hover:border-white/30 hover:bg-white/15 hover:text-white backdrop-blur-sm'
                  }`}
                >
                  {tab}
                </button>
              )
            })}
          </div>

          {/* Result count */}
          <p className="text-xs text-zinc-500">
            {filteredVenues.length === initialVenues.length
              ? `${initialVenues.length} venues`
              : `${filteredVenues.length} of ${initialVenues.length} venues`}
          </p>
        </div>

        {/* Venues Grid with Scroll Animation */}
        {filteredVenues.length > 0 ? (
          <motion.div 
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.15
                }
              }
            }}
          >
            {filteredVenues.map((venue) => (
              <motion.div
                key={venue.id}
                variants={{
                  hidden: { opacity: 0, y: 60, scale: 0.9 },
                  visible: { 
                    opacity: 1, 
                    y: 0, 
                    scale: 1,
                    transition: {
                      duration: 0.6,
                      ease: [0.22, 1, 0.36, 1]
                    }
                  }
                }}
              >
                <VenueCard venue={venue} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-16 rounded-2xl border border-dashed border-white/10 bg-white/5 backdrop-blur-sm">
            <svg className="mx-auto h-12 w-12 text-zinc-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
            </svg>
            <h3 className="text-lg font-bold text-white">No venues found</h3>
            <p className="text-sm text-zinc-400 mt-1 max-w-xs mx-auto">
              {searchQuery
                ? `No results for "${searchQuery}" in ${selectedNeighborhoodTab}.`
                : `No venues available in ${selectedNeighborhoodTab}.`}
            </p>
            {(searchQuery || selectedNeighborhoodTab !== 'All Areas') && (
              <button
                onClick={() => { setSearchQuery(''); setSelectedNeighborhoodTab('All Areas') }}
                className="mt-4 text-xs font-semibold text-accent hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

      </div>
    </section>
  )
}
