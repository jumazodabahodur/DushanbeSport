'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import { Venue } from '@/types'
import { useLanguage } from '@/context/LanguageContext'

interface VenuesListShowcaseProps {
  venues: Venue[]
}

const NEIGHBORHOOD_KEYS = ['allDistricts', 'Sino', 'Somoni', 'Firdavsi', 'Shohmansur'] as const
const SURFACE_KEYS = ['artificial', 'hard', 'natural'] as const
const PER_PAGE = 9

function getNeighborhood(address: string) {
  const l = address.toLowerCase()
  if (l.includes('сино') || l.includes('гафурова') || l.includes('каромова') || l.includes('82') || l.includes('112')) return 'Sino'
  if (l.includes('фирдавси') || l.includes('карабаева') || l.includes('кабир') || l.includes('дониш') || l.includes('колхозная') || l.includes('гипрозем')) return 'Firdavsi'
  if (l.includes('шохмансур') || l.includes('айни') || l.includes('аэропорт') || l.includes('яккачинар') || l.includes('набиева') || l.includes('лучоб')) return 'Shohmansur'
  if (l.includes('сомони') || l.includes('маяковского') || l.includes('рудаки') || l.includes('цирк') || l.includes('шерози')) return 'Somoni'
  return 'Somoni'
}

export default function VenuesListShowcase({ venues }: VenuesListShowcaseProps) {
  const { t } = useLanguage()
  const [search, setSearch] = useState('')
  const [neighborhood, setNeighborhood] = useState('allDistricts')
  const [surfaceKey, setSurfaceKey] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    return venues.filter((v) => {
      const nb = getNeighborhood(v.address)
      const matchSearch =
        search.trim() === '' ||
        v.name.toLowerCase().includes(search.toLowerCase()) ||
        v.address.toLowerCase().includes(search.toLowerCase())
      const matchNb = neighborhood === 'allDistricts' || nb === neighborhood
      const matchSf = surfaceKey === null || v.surface === surfaceKey
      return matchSearch && matchNb && matchSf
    })
  }, [venues, search, neighborhood, surfaceKey])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  const handleNeighborhood = (nb: string) => { setNeighborhood(nb); setPage(1) }
  const handleSurface = (sf: string) => { setSurfaceKey(surfaceKey === sf ? null : sf); setPage(1) }
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => { setSearch(e.target.value); setPage(1) }

  const getNeighborhoodLabel = (key: string) => key === 'allDistricts' ? t('venues.allDistricts') : key

  const getSurfaceLabel = (key: typeof SURFACE_KEYS[number]) => t(`venues.${key}` as Parameters<typeof t>[0])

  const getSurfaceBadgeLabel = (surface: string) => {
    if (surface === 'artificial') return t('venues.artificial' as Parameters<typeof t>[0])
    if (surface === 'natural') return t('venues.natural' as Parameters<typeof t>[0])
    return t('venues.hard' as Parameters<typeof t>[0])
  }

  return (
    <div className="mx-auto max-w-7xl px-6 sm:px-8 py-10">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold text-accent uppercase tracking-widest">DushanbeSports</span>
          <h1 className="text-2xl font-extrabold text-zinc-50 tracking-tight mt-1">{t('venues.pageTitle')}</h1>
          <p className="text-sm text-zinc-500 mt-1">{t('venues.pageSubtitle')}</p>
        </div>
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder={t('venues.searchPlaceholder')}
            className="w-full h-10 rounded-lg border border-surface-border bg-surface/60 pl-4 pr-10 text-sm text-zinc-200 placeholder-zinc-600 focus:border-accent focus:outline-none transition-colors"
          />
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Neighborhood filter */}
      <div className="mb-4">
        <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2">{t('venues.districtLabel')}</p>
        <div className="flex flex-wrap gap-2">
          {NEIGHBORHOOD_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleNeighborhood(key)}
              className={`h-8 rounded-full px-4 text-xs font-semibold transition-all cursor-pointer ${
                neighborhood === key
                  ? 'bg-accent text-black shadow-sm shadow-accent/20'
                  : 'bg-zinc-900 border border-surface-border text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
              }`}
            >
              {getNeighborhoodLabel(key)}
            </button>
          ))}
        </div>
      </div>

      {/* Surface filter */}
      <div className="mb-8">
        <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2">{t('venues.surfaceLabel')}</p>
        <div className="flex flex-wrap gap-2">
          {SURFACE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSurface(key)}
              className={`h-8 rounded-lg px-4 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                surfaceKey === key
                  ? 'bg-accent/15 border border-accent/40 text-accent'
                  : 'bg-zinc-900/60 border border-surface-border text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'
              }`}
            >
              {key === 'artificial' && (
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              )}
              {key === 'hard' && (
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
                </svg>
              )}
              {key === 'natural' && (
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2h2" />
                </svg>
              )}
              {getSurfaceLabel(key)}
            </button>
          ))}
        </div>
      </div>

      {/* Result count */}
      <p className="text-xs text-zinc-600 mb-5">
        {t('venues.found')} <span className="text-zinc-400 font-semibold">{filtered.length}</span> {t('venues.pitches')}
        {neighborhood !== 'allDistricts' && <span> {t('venues.inDistrict')} <span className="text-accent">{neighborhood}</span></span>}
        {surfaceKey && <span> · {t('venues.withSurface')} <span className="text-accent">{getSurfaceLabel(surfaceKey as typeof SURFACE_KEYS[number])}</span></span>}
      </p>

      {/* Grid */}
      {paginated.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="h-14 w-14 rounded-full bg-zinc-900 border border-surface-border flex items-center justify-center mb-4">
            <svg className="h-7 w-7 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-zinc-400 font-semibold">{t('venues.notFound')}</p>
          <p className="text-zinc-600 text-sm mt-1">{t('venues.tryOtherFilters')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginated.map((venue) => {
            const nb = getNeighborhood(venue.address)
            const isAvailable = venue.availableSlots.length > 0
            const rating = (4.5 + (venue.id * 0.07) % 0.5).toFixed(1)
            const imageUrl = venue.images[0] || 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&q=80'

            return (
              <div
                key={venue.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-surface-border bg-surface transition-all duration-300 hover:-translate-y-0.5 hover:border-zinc-700 hover:shadow-xl hover:shadow-black/50"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt={venue.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
                    <span className="rounded-md bg-black/60 backdrop-blur-sm px-2 py-0.5 text-[10px] font-semibold text-accent border border-accent/20">
                      {nb}
                    </span>
                    {isAvailable ? (
                      <span className="rounded-md bg-emerald-900/80 backdrop-blur-sm px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-700/30 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {t('venues.available')}
                      </span>
                    ) : (
                      <span className="rounded-md bg-zinc-900/80 backdrop-blur-sm px-2 py-0.5 text-[10px] font-bold text-zinc-500 border border-zinc-700/30">
                        {t('venues.fewSpots')}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 right-3">
                    <span className="rounded-md bg-accent px-2.5 py-1 text-xs font-bold text-black shadow-lg">
                      {venue.priceSomoni > 0 ? `${venue.priceSomoni} TJS` : 'Бесплатно'}
                      {venue.priceSomoni > 0 && <span className="text-[10px] font-normal">{t('venues.perHour')}</span>}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-zinc-50 leading-snug tracking-tight text-sm">
                      {venue.name}
                    </h3>
                    <span className="shrink-0 flex items-center gap-0.5 text-amber-400 text-xs font-semibold">
                      ★ {rating}
                    </span>
                  </div>

                  <a
                    href={`https://yandex.ru/maps/?ll=${venue.lng},${venue.lat}&z=16&pt=${venue.lng},${venue.lat},pm2rdl1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 text-[11px] text-zinc-500 mb-3 hover:text-accent transition-colors"
                  >
                    <svg className="h-3 w-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    <span className="line-clamp-1">{venue.address}</span>
                  </a>

                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <span className="inline-flex items-center gap-1 rounded bg-zinc-800/60 border border-zinc-700/30 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
                      {getSurfaceBadgeLabel(venue.surface)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-zinc-800/60 border border-zinc-700/30 px-2 py-0.5 text-[10px] font-medium text-zinc-500">
                      <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {venue.workingHours}
                    </span>
                  </div>

                  {venue.availableSlots.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {venue.availableSlots.slice(0, 3).map((slot) => (
                        <span key={slot} className="rounded bg-accent/10 border border-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent">
                          {slot}
                        </span>
                      ))}
                      {venue.availableSlots.length > 3 && (
                        <span className="rounded bg-accent/10 border border-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent">
                          +{venue.availableSlots.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  <Link
                    href={`/venues/${venue.id}`}
                    className="mt-auto w-full h-9 rounded-md bg-accent text-xs font-bold text-black transition-all hover:bg-accent-hover active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-accent/10"
                  >
                    {t('venues.viewDetails')}
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-1.5">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setPage(safePage - 1)}
            className="h-9 w-9 rounded-lg border border-surface-border bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center cursor-pointer"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              className={`h-9 w-9 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                p === safePage
                  ? 'bg-accent text-black shadow-sm shadow-accent/20'
                  : 'border border-surface-border bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-50'
              }`}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => setPage(safePage + 1)}
            className="h-9 w-9 rounded-lg border border-surface-border bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center cursor-pointer"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}
