'use client'

import React, { useState, useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Venue, Review } from '@/types'
import ReviewForm from './ReviewForm'
import ReviewList from './ReviewList'
import { useLanguage } from '@/context/LanguageContext'
import { getSlotWeather } from '@/lib/weather'

interface VenueDetailsShowcaseProps {
  venue: Venue
}

const ALL_TIME_SLOTS = [
  '18:00 - 19:00',
  '19:00 - 20:00',
  '20:00 - 21:00',
  '21:00 - 22:00',
  '22:00 - 23:00',
  '23:00 - 00:00',
]

export default function VenueDetailsShowcase({ venue }: VenueDetailsShowcaseProps) {
  const queryClient = useQueryClient()
  const { t } = useLanguage()
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date()
    const yyyy = today.getFullYear()
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const dd = String(today.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  })

  // Checkout Modal State
  const [isOpen, setIsOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  // Reviews data
  const { data: reviewsData, refetch: refetchReviews } = useQuery({
    queryKey: ['reviews', venue.id],
    queryFn: async () => {
      const res = await fetch(`/api/reviews?venueId=${venue.id}`)
      if (!res.ok) throw new Error('Failed to fetch reviews')
      return res.json() as Promise<{ reviews: Review[]; avg: number | null; count: number }>
    },
  })

  const handleReviewSuccess = useCallback(() => {
    refetchReviews()
  }, [refetchReviews])

  // Fetch slot status for the selected date
  const { data: venueData, isLoading: isLoadingSlots } = useQuery({
    queryKey: ['venueSlots', venue.id, selectedDate],
    queryFn: async () => {
      const res = await fetch(`/api/venues/${venue.id}?date=${selectedDate}`)
      if (!res.ok) throw new Error('Failed to fetch slots')
      return res.json()
    },
    // Use placeholderData instead of initialData to ensure API fetch always happens
    placeholderData: (previousData) => previousData,
  })

  // Map coordinates to simulated neighborhood tag
  const lowercase = venue.address.toLowerCase()
  const neighborhood = 
    lowercase.includes('сино') || lowercase.includes('82') || lowercase.includes('зарафшон') || lowercase.includes('караболо') || lowercase.includes('112') || lowercase.includes('33')
      ? 'Sino'
      : lowercase.includes('фирдавси') || lowercase.includes('карабаева') || lowercase.includes('кабир')
      ? 'Firdavsi'
      : lowercase.includes('шохмансур') || lowercase.includes('айни') || lowercase.includes('аэропорт')
      ? 'Shohmansur'
      : 'Somoni'

  // Available slots status mapped with date selection
  const slotsList = ALL_TIME_SLOTS.map((timeRange) => {
    const startTime = timeRange.split(' ')[0]
    const isAvailable = venueData?.availableSlots?.includes(startTime) ?? false
    const apiSlot = venueData?.slots?.find((s: any) => s.time === startTime)
    const isBooked = apiSlot ? apiSlot.isBooked : false

    return {
      time: timeRange,
      isAvailable,
      isBooked,
    }
  })

  const handleSlotSelect = (timeRange: string, isAvailable: boolean) => {
    if (!isAvailable) return
    setSelectedSlot(selectedSlot === timeRange ? null : timeRange)
  }

  const handleBookNowSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSlot) return
    setIsSubmitting(true)
    
    try {
      const startTime = selectedSlot.split(' ')[0]
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          venueId: venue.id,
          date: selectedDate,
          timeSlot: startTime,
          guestName: name,
          guestPhone: phone,
        }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || 'Failed to confirm booking')
      }

      // Invalidate query to reflect changes immediately
      queryClient.invalidateQueries({ queryKey: ['venueSlots', venue.id, selectedDate] })
      setSuccess(true)
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Failed to book slot.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setName('')
    setPhone('')
    setSelectedSlot(null)
    setSuccess(false)
    setIsOpen(false)
  }

  const totalPrice = selectedSlot ? venue.priceSomoni : 0

  return (
    <div className="mx-auto max-w-7xl px-6 sm:px-8 py-12">
      {/* 🟢 Banner Image block */}
      <div className="relative w-full h-[320px] md:h-[420px] rounded-2xl overflow-hidden border border-surface-border bg-zinc-950 mb-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={venue.images[0] || 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=1000&q=80'}
          alt={venue.name}
          className="w-full h-full object-cover"
        />
        {/* Gradient shadow overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        
        {/* Overlay Labels */}
        <div className="absolute bottom-6 left-6 right-6 flex flex-col gap-2">
          <div>
            <span className="inline-block rounded-md bg-accent px-2.5 py-1 text-[10px] font-bold text-black uppercase tracking-wider mb-3 shadow-md">
              {neighborhood} {t('venue.neighborhood')}
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-zinc-50 tracking-tight sm:text-4xl">
            {venue.name}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-zinc-400 mt-1">
            <span className="flex items-center gap-1">
              <svg className="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {venue.address}
            </span>
            <span className="flex items-center gap-1 text-amber-400">
              <span>★</span>
              {reviewsData && reviewsData.count > 0
                ? <span>{reviewsData.avg!.toFixed(1)} ({reviewsData.count} {reviewsData.count === 1 ? 'отзыв' : reviewsData.count < 5 ? 'отзыва' : 'отзывов'})</span>
                : <span className="text-zinc-500">Нет отзывов</span>
              }
            </span>
          </div>
        </div>
      </div>

      {/* 🟢 Two-Column Details Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 items-start">
        
        {/* Left Columns (2/3 width) */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* About section */}
          <div>
            <h2 className="text-xl font-bold text-zinc-50 tracking-tight mb-4">
              {t('venue.aboutVenue')}
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
              Dushanbe's premier indoor-outdoor hybrid pitch. Featuring professional-grade FIFA Quality Pro synthetic turf and stadium-level LED lighting for the ultimate night-time game experience. Located in the heart of {neighborhood} district with easy accessibility, coordinates ({venue.lat}, {venue.lng}), and private parking.
            </p>
          </div>

          {/* Field Amenities */}
          <div>
            <h2 className="text-xl font-bold text-zinc-50 tracking-tight mb-5">
              {t('venue.fieldAmenities')}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {/* Amenity 1 */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-surface-border bg-surface/30 text-center">
                <div className="h-9 w-9 rounded-full bg-accent/10 border border-accent/15 flex items-center justify-center text-accent mb-3">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 113.536 0z" />
                  </svg>
                </div>
                <span className="text-[11px] font-bold text-zinc-300">{t('venue.stadiumLighting')}</span>
              </div>

              {/* Amenity 2 */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-surface-border bg-surface/30 text-center">
                <div className="h-9 w-9 rounded-full bg-accent/10 border border-accent/15 flex items-center justify-center text-accent mb-3">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <span className="text-[11px] font-bold text-zinc-300">{t('venue.hotShowers')}</span>
              </div>

              {/* Amenity 3 */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-surface-border bg-surface/30 text-center">
                <div className="h-9 w-9 rounded-full bg-accent/10 border border-accent/15 flex items-center justify-center text-accent mb-3">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l-.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                  </svg>
                </div>
                <span className="text-[11px] font-bold text-zinc-300">{t('venue.filteredWater')}</span>
              </div>

              {/* Amenity 4 */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-surface-border bg-surface/30 text-center">
                <div className="h-9 w-9 rounded-full bg-accent/10 border border-accent/15 flex items-center justify-center text-accent mb-3">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                  </svg>
                </div>
                <span className="text-[11px] font-bold text-zinc-300">{t('venue.freeParking')}</span>
              </div>
            </div>
          </div>

          {/* Owner contact */}
          <div>
            <h2 className="text-xl font-bold text-zinc-50 tracking-tight mb-4">
              Контакт владельца
            </h2>
            <div className="rounded-xl border border-surface-border bg-surface/50 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="h-10 w-10 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 mb-0.5">Телефон владельца</p>
                  <p className="text-sm font-bold text-zinc-100">{venue.phone}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {/* Call button */}
                <a
                  href={`tel:${venue.phone.replace(/\s/g, '')}`}
                  className="h-9 rounded-lg border border-surface-border bg-zinc-900 px-4 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 transition-colors flex items-center gap-1.5"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Позвонить
                </a>
                {/* WhatsApp button */}
                <a
                  href={`https://wa.me/${venue.phone.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 rounded-lg bg-[#25D366]/15 border border-[#25D366]/30 px-4 text-xs font-semibold text-[#25D366] hover:bg-[#25D366]/25 transition-colors flex items-center gap-1.5"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Real Yandex Maps embed */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-zinc-50 tracking-tight">
                {t('venue.mapViewport')}
              </h2>
              <a
                href={`https://yandex.ru/maps/?ll=${venue.lng},${venue.lat}&z=16&pt=${venue.lng},${venue.lat},pm2rdl1`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-accent hover:underline flex items-center gap-1 cursor-pointer"
              >
                {t('venue.getDirections')}
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>

            <div className="relative w-full h-[260px] rounded-2xl border border-surface-border overflow-hidden shadow-inner shadow-black/30">
              <iframe
                src={`https://yandex.ru/map-widget/v1/?ll=${venue.lng},${venue.lat}&z=16&pt=${venue.lng},${venue.lat},pm2rdl1&l=map`}
                width="100%"
                height="100%"
                allowFullScreen
                loading="lazy"
                className="w-full h-full border-0"
                title={`${venue.name} — карта`}
              />
              {/* Open in full Yandex Maps button */}
              <a
                href={`https://yandex.ru/maps/?ll=${venue.lng},${venue.lat}&z=16&pt=${venue.lng},${venue.lat},pm2rdl1`}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-3 right-3 rounded-full bg-black/80 border border-accent/40 px-3 py-1.5 text-[10px] font-bold text-accent backdrop-blur-sm hover:bg-black transition-colors flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                {t('venue.getDirections')}
              </a>
            </div>
          </div>
        </div>

        {/* Right Column (1/3 width) - "Reserve Your Slot" */}
        <div className="lg:col-span-1 border border-surface-border bg-surface rounded-2xl p-6 sm:p-8">
          <h3 className="text-lg font-bold text-zinc-50 mb-1">
            {t('venue.reserveSlot')}
          </h3>

          <div className="mb-5 mt-4">
            <label htmlFor="booking-date" className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
              {t('booking.selectDate')}
            </label>
            <input
              id="booking-date"
              type="date"
              value={selectedDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => {
                setSelectedDate(e.target.value)
                setSelectedSlot(null)
              }}
              className="w-full h-10 rounded-lg border border-[#27272a] bg-black/40 px-3 text-xs text-zinc-200 focus:border-[#22c55e] focus:outline-none transition-colors"
            />
          </div>

          {/* Weather header */}
          <div className="flex items-center gap-1.5 mb-3 text-[10px] text-zinc-500 font-medium">
            <span>🌡️</span>
            <span className="uppercase tracking-widest">{t('weather.today')}</span>
          </div>

          {/* Time Slots grid with weather */}
          <div className="grid grid-cols-2 gap-2 mb-2">
            {isLoadingSlots && (
              <div className="col-span-2 py-4 text-center text-sm text-zinc-500">
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {t('venue.loadingAvail')}
                </span>
              </div>
            )}
            {!isLoadingSlots && slotsList.map((slot) => {
              const isSelected = selectedSlot === slot.time
              const isDisabled = !slot.isAvailable || slot.isBooked
              const weather = getSlotWeather(slot.time)

              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSlotSelect(slot.time, slot.isAvailable)}
                  className={`h-16 rounded-lg text-xs font-semibold transition-all flex flex-col justify-center items-center select-none cursor-pointer gap-0.5 border ${
                    isSelected
                      ? weather?.alert === 'hot'
                        ? 'bg-red-950/60 border-red-600/60 text-red-200 shadow-md shadow-red-900/30'
                        : weather?.alert === 'perfect'
                        ? 'bg-accent/20 border-accent text-black dark:text-white shadow-md shadow-accent/20'
                        : 'bg-accent border-accent text-black font-extrabold shadow-md'
                      : slot.isBooked
                      ? 'opacity-40 cursor-not-allowed bg-zinc-900/50 border-zinc-800 text-zinc-600'
                      : slot.isAvailable
                      ? weather?.alert === 'hot'
                        ? 'bg-red-950/20 border-red-900/40 text-zinc-200 hover:bg-red-950/40 hover:border-red-700/50'
                        : weather?.alert === 'perfect'
                        ? 'bg-accent/5 border-accent/30 text-zinc-200 hover:bg-accent/15 hover:border-accent/60'
                        : 'bg-zinc-800/80 border-zinc-700/50 text-zinc-200 hover:bg-zinc-700/70'
                      : 'bg-zinc-900/30 border-zinc-900/40 text-zinc-600 line-through cursor-not-allowed'
                  }`}
                >
                  <span className="font-bold leading-none">{slot.time}</span>

                  {/* Weather info */}
                  {weather && slot.isAvailable && !slot.isBooked && (
                    <span className="flex items-center gap-1 leading-none">
                      <span className="text-sm leading-none">{weather.emoji}</span>
                      <span className={`text-[10px] font-semibold ${
                        weather.alert === 'hot'
                          ? isSelected ? 'text-red-300' : 'text-orange-400'
                          : weather.alert === 'perfect'
                          ? 'text-accent'
                          : isSelected ? 'text-black' : 'text-zinc-400'
                      }`}>
                        +{weather.temp}°C
                      </span>
                    </span>
                  )}

                  {/* Status labels */}
                  {slot.isBooked ? (
                    <span className="text-[9px] font-normal text-red-400 leading-none">{t('venue.bookedSlot')}</span>
                  ) : !slot.isAvailable ? (
                    <span className="text-[9px] font-normal text-zinc-700 leading-none">{t('venue.unavailable')}</span>
                  ) : null}
                </button>
              )
            })}
          </div>

          {/* Weather alert banner for selected slot */}
          {selectedSlot && (() => {
            const w = getSlotWeather(selectedSlot)
            if (!w?.alert) return null
            if (w.alert === 'hot') return (
              <div className="mb-4 rounded-xl border border-red-700/40 bg-red-950/40 px-4 py-3 flex items-start gap-3">
                <span className="text-xl leading-none mt-0.5">⚠️</span>
                <div>
                  <p className="text-sm font-bold text-red-400 leading-snug">
                    {t('weather.tooHot')} +{w.temp}°C
                  </p>
                  <p className="text-[11px] text-red-300/70 mt-0.5">{t('weather.recommendIndoor')}</p>
                </div>
              </div>
            )
            if (w.alert === 'perfect') return (
              <div className="mb-4 rounded-xl border border-accent/40 bg-accent/8 px-4 py-3 flex items-start gap-3"
                   style={{ background: 'rgba(34,197,94,0.06)' }}>
                <span className="text-xl leading-none mt-0.5">✨</span>
                <div>
                  <p className="text-sm font-bold text-accent leading-snug">
                    {t('weather.perfect')}
                  </p>
                  <p className="text-[11px] text-accent/60 mt-0.5">+{w.temp}°C — {t('weather.perfectDesc')}</p>
                </div>
              </div>
            )
            return null
          })()}

          {/* Pricing parameters */}
          <div className="space-y-3.5 border-t border-surface-border pt-5 mb-6">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>{t('venue.pricePerHour')}</span>
              <span className="font-semibold text-zinc-200">{venue.priceSomoni} TJS</span>
            </div>
            <div className="flex items-center justify-between text-sm font-bold">
              <span>{t('venue.total')}</span>
              <span className={totalPrice > 0 ? 'text-accent' : 'text-zinc-500'}>
                {totalPrice} TJS
              </span>
            </div>
          </div>

          {/* Book Now trigger */}
          <button
            type="button"
            disabled={!selectedSlot}
            onClick={() => setIsOpen(true)}
            className="w-full h-11 rounded-lg bg-accent text-sm font-bold text-black shadow-lg shadow-accent/15 transition-all hover:bg-accent-hover hover:shadow-accent-hover/20 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {t('buttons.bookNow')}
          </button>
          
          <p className="text-center text-[10px] text-zinc-500 mt-4 leading-relaxed">
            {t('venue.instantConf')}
          </p>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Review list — takes 2/3 */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-zinc-50 tracking-tight">
            {t('venue.reviewsTitle')}
            {reviewsData && reviewsData.count > 0 && (
              <span className="ml-2 text-sm font-normal text-zinc-500">{reviewsData.count}</span>
            )}
          </h2>
          <ReviewList
            reviews={reviewsData?.reviews ?? []}
            avg={reviewsData?.avg ?? null}
            count={reviewsData?.count ?? 0}
          />
        </div>

        {/* Review form — takes 1/3 */}
        <div className="lg:col-span-1">
          <ReviewForm venueId={venue.id} onSuccess={handleReviewSuccess} />
        </div>
      </div>

      {/* 🟢 Checkout overlay Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={handleClose}
          />
          <div className="relative w-full max-w-md overflow-hidden rounded-xl border border-surface-border bg-surface p-6 sm:p-8 shadow-2xl z-10">
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {!success ? (
              <div>
                <span className="inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent mb-2">
                  {t('booking.confirmSlot')}
                </span>
                <h3 className="text-xl font-bold text-zinc-50 mb-1">
                  {t('booking.finalizeRes')}
                </h3>
                <p className="text-xs text-zinc-400 mb-6">
                  {t('booking.selectedSlotLabel')} <span className="text-accent font-semibold">{selectedSlot}</span>
                </p>

                <form onSubmit={handleBookNowSubmit} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label htmlFor="checkout-name" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                      {t('profile.fullName')}
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      placeholder={t('auth.fullName')}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-10 rounded-md border border-surface-border bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                      {t('auth.phone')}
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      placeholder="+992 918 88 8888"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-10 rounded-md border border-surface-border bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-11 rounded-md bg-accent text-sm font-bold text-black hover:bg-accent-hover transition-colors mt-4 cursor-pointer"
                  >
                    {isSubmitting ? t('booking.confirming') : `${t('booking.payReserve')} • ${venue.priceSomoni} TJS`}
                  </button>
                </form>
              </div>
            ) : (
              /* Success Checkout state */
              <div className="text-center py-6">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/15 mb-6 text-accent">
                  <svg className="h-8 w-8 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                
                <h3 className="text-2xl font-bold text-zinc-50 mb-2">
                  {t('booking.bookedTitle')}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed max-w-xs mx-auto mb-6">
                  {t('booking.sessionAt')} <span className="text-zinc-100 font-semibold">{venue.name}</span> {t('booking.for')} <span className="text-accent font-semibold">{selectedSlot}</span> {t('booking.hasBeenLocked')}
                </p>

                <button
                  onClick={handleClose}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-zinc-800 border border-surface-border px-6 text-sm font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors cursor-pointer"
                >
                  {t('common.close')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
