'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Venue } from '@/types'
import BookingModal from '@/components/BookingModal'
import { useAuth } from '@/components/AuthContext'
import { useLanguage } from '@/context/LanguageContext'

// Module-level favorites cache shared across all cards in a session
let favCache: { venueIds: number[]; userId: number } | null = null
let favCachePromise: Promise<number[]> | null = null

function loadFavorites(userId: number): Promise<number[]> {
  if (favCache?.userId === userId) return Promise.resolve(favCache.venueIds)
  if (!favCachePromise) {
    favCachePromise = fetch('/api/favorites')
      .then((r) => r.json())
      .then((d) => {
        favCache = { venueIds: d.venueIds ?? [], userId }
        return favCache.venueIds
      })
      .catch(() => [])
      .finally(() => { favCachePromise = null })
  }
  return favCachePromise
}

function updateFavCache(venueId: number, liked: boolean) {
  if (!favCache) return
  if (liked) {
    if (!favCache.venueIds.includes(venueId)) favCache.venueIds.push(venueId)
  } else {
    favCache.venueIds = favCache.venueIds.filter((id) => id !== venueId)
  }
}

interface VenueCardProps {
  venue: Venue
}

function getAmenities(venueId: number) {
  if (venueId % 3 === 0) {
    return {
      format: 'Futsal • 5v5',
      extra: 'Locker Rooms',
      icons: {
        format: (
          <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2h2m.905-3.07A9 9 0 113.055 11" />
          </svg>
        ),
        extra: (
          <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        )
      }
    }
  } else if (venueId % 3 === 1) {
    return {
      format: '5v5 / 7v7',
      extra: 'Floodlights',
      icons: {
        format: (
          <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        ),
        extra: (
          <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 113.536 0z" />
          </svg>
        )
      }
    }
  } else {
    return {
      format: '9v9 / 11v11',
      extra: 'Free Parking',
      icons: {
        format: (
          <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        ),
        extra: (
          <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
          </svg>
        )
      }
    }
  }
}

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

// --- Like particle burst ---

const BURST_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
const BURST_DISTANCES = [62, 78, 52, 70, 66, 82, 58, 74, 60, 68, 54, 76]
const BURST_SIZES = [13, 10, 15, 11, 13, 9, 11, 10, 14, 12, 10, 13]
const BURST_COLORS = [
  '#ff4060', '#ff6b7a', '#ff8fa0', '#ff4060', '#ff2040', '#ff7080',
  '#ffb800', '#ffc400', '#ff4060', '#ff6b7a', '#ffb800', '#ff4060',
]
const BURST_DELAYS = [0, 0.02, 0.01, 0.03, 0, 0.02, 0.03, 0.01, 0.02, 0, 0.01, 0.02]

interface ParticleBurstProps {
  top: number
  left: number
}

function ParticleBurst({ top, left }: ParticleBurstProps) {
  return (
    <div
      className="absolute pointer-events-none z-30"
      style={{ top, left }}
    >
      {BURST_ANGLES.map((angle, i) => {
        const rad = (angle * Math.PI) / 180
        const dist = BURST_DISTANCES[i]
        const isStar = i === 6 || i === 7 || i === 8 || i === 9
        const size = BURST_SIZES[i]
        const color = BURST_COLORS[i]

        return (
          <motion.div
            key={i}
            className="absolute"
            style={{ top: -size / 2, left: -size / 2, width: size, height: size }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{
              x: Math.cos(rad) * dist,
              y: Math.sin(rad) * dist,
              scale: 0,
              opacity: 0,
            }}
            transition={{
              duration: 0.65,
              ease: [0.22, 1, 0.36, 1],
              delay: BURST_DELAYS[i],
            }}
          >
            {isStar ? (
              <svg viewBox="0 0 24 24" fill={color} width={size} height={size}>
                <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill={color} width={size} height={size}>
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}

// --- Main card ---

export default function VenueCard({ venue }: VenueCardProps) {
  const { user } = useAuth()
  const { t } = useLanguage()
  const [modalOpen, setModalOpen] = useState(false)
  const [liked, setLiked] = useState(false)
  const [showParticles, setShowParticles] = useState(false)
  const [particlePos, setParticlePos] = useState({ top: 0, left: 0 })

  const cardRef = useRef<HTMLDivElement>(null)
  const likeButtonRef = useRef<HTMLButtonElement>(null)

  const [ratingData, setRatingData] = React.useState<{ avg: number | null; count: number } | null>(null)
  React.useEffect(() => {
    fetch(`/api/reviews?venueId=${venue.id}`)
      .then((r) => r.json())
      .then((d) => setRatingData({ avg: d.avg, count: d.count }))
      .catch(() => {})
  }, [venue.id])
  const neighborhood = getNeighborhood(venue.address)
  const amenities = getAmenities(venue.id)
  const imageUrl = venue.images[0] || 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&q=80'

  // Load liked state: from server if logged in, else localStorage
  useEffect(() => {
    if (user) {
      loadFavorites(user.id).then((ids) => setLiked(ids.includes(venue.id)))
    } else {
      const stored = localStorage.getItem(`liked-venue-${venue.id}`)
      if (stored === 'true') setLiked(true)
    }
  }, [user, venue.id])

  const handleLike = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const next = !liked
    setLiked(next)

    if (user) {
      updateFavCache(venue.id, next)
      if (next) {
        fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ venueId: venue.id }),
        })
          .then(async (r) => {
            if (!r.ok) {
              const body = await r.json().catch(() => ({}))
              console.error('[LIKE ERROR] status:', r.status, 'body:', body)
            }
          })
          .catch((e) => console.error('[LIKE NETWORK ERROR]', e))
      } else {
        fetch(`/api/favorites/${venue.id}`, { method: 'DELETE' })
          .then(async (r) => {
            if (!r.ok) {
              const body = await r.json().catch(() => ({}))
              console.error('[UNLIKE ERROR] status:', r.status, 'body:', body)
            }
          })
          .catch((e) => console.error('[UNLIKE NETWORK ERROR]', e))
      }
    } else {
      localStorage.setItem(`liked-venue-${venue.id}`, String(next))
    }

    if (next && likeButtonRef.current && cardRef.current) {
      const btnRect = likeButtonRef.current.getBoundingClientRect()
      const cardRect = cardRef.current.getBoundingClientRect()
      setParticlePos({
        top: btnRect.top - cardRect.top + btnRect.height / 2,
        left: btnRect.left - cardRect.left + btnRect.width / 2,
      })
      setShowParticles(true)
      setTimeout(() => setShowParticles(false), 800)
    }
  }, [liked, venue.id, user])

  return (
    <>
      {/* Outer wrapper: position context for particles (no overflow-hidden) */}
      <div ref={cardRef} className="relative">

        {/* Card */}
        <div
          className={`group flex flex-col overflow-hidden rounded-xl border bg-[#131316]/60 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 z-10 ${
            liked
              ? 'border-rose-500/50 shadow-[0_0_28px_rgba(255,64,96,0.18)]'
              : 'border-[#27272a]/50 hover:border-zinc-600 hover:shadow-xl hover:shadow-black/20'
          }`}
        >
          {/* Image */}
          <Link href={`/venues/${venue.id}`} className="relative aspect-video w-full overflow-hidden bg-zinc-900 block cursor-pointer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={venue.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />

            {/* Image overlay */}
            <div className="absolute inset-0 flex flex-col justify-between p-4">
              {/* Top row: neighborhood + price */}
              <div className="flex items-start justify-between">
                <span className="rounded-md bg-black/60 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-accent border border-accent/20">
                  {neighborhood}
                </span>
                <span className="rounded-md bg-accent px-2.5 py-1 text-xs font-bold text-black shadow-lg">
                  {venue.priceSomoni} TJS<span className="text-[10px] font-normal">/hr</span>
                </span>
              </div>

              {/* Bottom row: like button */}
              <div className="flex justify-end">
                <motion.button
                  ref={likeButtonRef}
                  type="button"
                  onClick={handleLike}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black/50 backdrop-blur-md border border-white/10 cursor-pointer"
                  whileTap={{ scale: 0.85 }}
                  animate={liked ? { scale: [1, 1.35, 0.9, 1.1, 1] } : { scale: 1 }}
                  transition={liked ? { duration: 0.45, times: [0, 0.25, 0.5, 0.75, 1] } : { duration: 0.15 }}
                >
                  <motion.svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 transition-colors duration-200"
                    fill={liked ? '#ff4060' : 'none'}
                    stroke={liked ? '#ff4060' : 'rgba(255,255,255,0.8)'}
                    strokeWidth={2}
                    animate={liked ? { filter: ['drop-shadow(0 0 4px #ff4060)', 'drop-shadow(0 0 8px #ff4060)', 'drop-shadow(0 0 3px #ff4060)'] } : { filter: 'none' }}
                    transition={{ duration: 0.5 }}
                  >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </motion.svg>
                </motion.button>
              </div>
            </div>
          </Link>

          {/* Content */}
          <div className="flex flex-1 flex-col p-5">
            {/* Title, saved badge and rating */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <Link href={`/venues/${venue.id}`} className="font-bold text-zinc-900 dark:text-zinc-50 leading-6 tracking-tight group-hover:text-accent transition-colors cursor-pointer truncate">
                  {venue.name}
                </Link>
                <AnimatePresence>
                  {liked && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.5, x: -6 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      className="shrink-0 rounded-full bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-[10px] font-bold text-rose-400 leading-none"
                    >
                      {t('venue.saved')}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-1 shrink-0 bg-zinc-200/80 dark:bg-zinc-800/80 px-2 py-0.5 rounded text-xs font-semibold text-amber-500 dark:text-amber-400">
                <span className="text-sm leading-none">★</span>
                <span>
                  {ratingData
                    ? ratingData.count > 0
                      ? ratingData.avg!.toFixed(1)
                      : '—'
                    : '…'}
                </span>
              </div>
            </div>

            {/* Address */}
            <a
              href={`https://yandex.ru/maps/?ll=${venue.lng},${venue.lat}&z=16&pt=${venue.lng},${venue.lat},pm2rdl1`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs text-zinc-500 mb-4 line-clamp-1 flex items-center gap-1 hover:text-accent transition-colors group/addr"
            >
              <svg className="h-3 w-3 text-zinc-600 shrink-0 group-hover/addr:text-accent transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              {venue.address}
            </a>

            <div className="w-full h-px bg-surface-border mb-4" />

            {/* Amenities */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                {amenities.icons.format}
                <span className="truncate">{amenities.format}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                {amenities.icons.extra}
                <span className="truncate">{amenities.extra}</span>
              </div>
            </div>

            {/* Slots */}
            <div className="mt-auto">
              <div className="flex flex-wrap gap-1.5 mb-4">
                {venue.availableSlots.length > 0 ? (
                  venue.availableSlots.slice(0, 2).map((slot) => (
                    <span
                      key={slot}
                      className="rounded bg-accent/10 border border-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent"
                    >
                      {t('venue.available')} {slot}
                    </span>
                  ))
                ) : (
                  <span className="rounded bg-zinc-800/50 border border-zinc-700/20 px-2.5 py-0.5 text-[10px] font-medium text-zinc-500">
                    {t('venue.bookedUntil')}
                  </span>
                )}
                {venue.availableSlots.length > 2 && (
                  <span className="rounded bg-accent/10 border border-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent">
                    +{venue.availableSlots.length - 2} {t('venue.moreSlots')}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="w-full h-9 rounded-md bg-white dark:bg-zinc-900 border border-surface-border text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-all hover:bg-accent hover:border-accent hover:text-black active:scale-[0.98] flex items-center justify-center cursor-pointer"
              >
                {t('buttons.bookNow')}
              </button>
            </div>
          </div>
        </div>

        {/* Particle burst — outside card's overflow-hidden */}
        <AnimatePresence>
          {showParticles && (
            <ParticleBurst top={particlePos.top} left={particlePos.left} />
          )}
        </AnimatePresence>
      </div>

      <BookingModal
        venue={venue}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  )
}
