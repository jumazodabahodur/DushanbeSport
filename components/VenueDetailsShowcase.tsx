'use client'

import React, { useState, useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Venue, Review } from '@/types'
import ReviewForm from './ReviewForm'
import ReviewList from './ReviewList'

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
              {neighborhood} Neighborhood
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
              About this Venue
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
              Dushanbe's premier indoor-outdoor hybrid pitch. Featuring professional-grade FIFA Quality Pro synthetic turf and stadium-level LED lighting for the ultimate night-time game experience. Located in the heart of {neighborhood} district with easy accessibility, coordinates ({venue.lat}, {venue.lng}), and private parking.
            </p>
          </div>

          {/* Field Amenities */}
          <div>
            <h2 className="text-xl font-bold text-zinc-50 tracking-tight mb-5">
              Field Amenities
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {/* Amenity 1 */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-surface-border bg-surface/30 text-center">
                <div className="h-9 w-9 rounded-full bg-accent/10 border border-accent/15 flex items-center justify-center text-accent mb-3">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 113.536 0z" />
                  </svg>
                </div>
                <span className="text-[11px] font-bold text-zinc-300">Stadium Lighting</span>
              </div>

              {/* Amenity 2 */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-surface-border bg-surface/30 text-center">
                <div className="h-9 w-9 rounded-full bg-accent/10 border border-accent/15 flex items-center justify-center text-accent mb-3">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <span className="text-[11px] font-bold text-zinc-300">Hot Showers</span>
              </div>

              {/* Amenity 3 */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-surface-border bg-surface/30 text-center">
                <div className="h-9 w-9 rounded-full bg-accent/10 border border-accent/15 flex items-center justify-center text-accent mb-3">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l-.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                  </svg>
                </div>
                <span className="text-[11px] font-bold text-zinc-300">Filtered Water</span>
              </div>

              {/* Amenity 4 */}
              <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-surface-border bg-surface/30 text-center">
                <div className="h-9 w-9 rounded-full bg-accent/10 border border-accent/15 flex items-center justify-center text-accent mb-3">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                  </svg>
                </div>
                <span className="text-[11px] font-bold text-zinc-300">Free Parking</span>
              </div>
            </div>
          </div>

          {/* High-Fidelity Vector-rendered Maps Card */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-zinc-50 tracking-tight">
                Map Viewport
              </h2>
              <a
                href={`https://yandex.ru/maps/?rtext=~${venue.lat},${venue.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-accent hover:underline flex items-center gap-1 cursor-pointer"
              >
                Get Directions
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>

            <a
              href={`https://yandex.ru/maps/?rtext=~${venue.lat},${venue.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="relative block w-full h-[240px] rounded-2xl border border-surface-border overflow-hidden bg-zinc-950 group/map cursor-pointer shadow-inner shadow-black/20 hover:border-zinc-600 transition-all duration-300"
              title="Click to get directions in Yandex Maps"
            >
              {/* Custom High-Fidelity Vector map design */}
              <svg className="absolute inset-0 w-full h-full opacity-60 transition-transform duration-700 group-hover/map:scale-105" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="#0a0a0c" />
                <path d="M0 40h800M0 120h800M0 200h800" stroke="#1f1f23" strokeWidth="1.5" />
                <path d="M60 0v240M180 0v240M320 0v240M460 0v240M600 0v240" stroke="#1f1f23" strokeWidth="1.5" />
                {/* Diagonal roads */}
                <path d="M-50 20l900 180M50 -20l300 280M400 -20L900 120" stroke="#17171a" strokeWidth="2.5" />
                {/* Main highway */}
                <path d="M-20 160C120 180 340 100 820 110" stroke="#2c2c35" strokeWidth="6" strokeLinecap="round" />
                <path d="M-20 160C120 180 340 100 820 110" stroke="#000" strokeWidth="4" strokeLinecap="round" />
                {/* Simulated coordinate details */}
                <text x="24" y="210" fill="#71717a" fontSize="10" fontFamily="monospace">GPS: {venue.lat.toFixed(4)}N, {venue.lng.toFixed(4)}E</text>
              </svg>

              {/* Glowing Interactive GPS Pin */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  {/* Ping Animation */}
                  <span className="absolute -top-1.5 -left-1.5 h-6 w-6 rounded-full bg-accent/40 animate-ping" />
                  {/* Solid Glowing Pin */}
                  <div className="h-3.5 w-3.5 rounded-full bg-accent border-2 border-black shadow-[0_0_12px_rgba(34,197,94,0.8)]" />
                  {/* Label tag */}
                  <div className="absolute top-4 -left-14 rounded bg-black/85 border border-accent/25 px-2 py-0.5 text-[9px] font-semibold text-accent tracking-wide whitespace-nowrap">
                    {venue.name}
                  </div>
                </div>
              </div>

              {/* Hover overlay hint */}
              <div className="absolute inset-0 bg-black/15 opacity-0 group-hover/map:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="rounded-full bg-black/90 border border-surface-border px-4 py-1.5 text-xs font-bold text-zinc-200 tracking-wide shadow-2xl backdrop-blur-sm transform translate-y-3 group-hover/map:translate-y-0 transition-all duration-300 flex items-center gap-1.5">
                  <svg className="h-4 w-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  Get Directions
                </span>
              </div>
            </a>
          </div>
        </div>

        {/* Right Column (1/3 width) - "Reserve Your Slot" */}
        <div className="lg:col-span-1 border border-surface-border bg-surface rounded-2xl p-6 sm:p-8">
          <h3 className="text-lg font-bold text-zinc-50 mb-1">
            Reserve Your Slot
          </h3>
          
          <div className="mb-5 mt-4">
            <label htmlFor="booking-date" className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
              Select Date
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

          {/* Time Slots grid */}
          <div className="grid grid-cols-2 gap-2 mb-6">
            {isLoadingSlots && (
              <div className="col-span-2 py-4 text-center text-sm text-zinc-500">
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Loading availability...
                </span>
              </div>
            )}
            {!isLoadingSlots && slotsList.map((slot) => {
              const isSelected = selectedSlot === slot.time
              const isDisabled = !slot.isAvailable || slot.isBooked
              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSlotSelect(slot.time, slot.isAvailable)}
                  className={`h-11 rounded-lg text-xs font-semibold transition-all flex flex-col justify-center items-center select-none cursor-pointer ${
                    isSelected
                      ? 'bg-accent border-accent text-black font-extrabold shadow-md'
                      : slot.isBooked
                      ? 'opacity-50 cursor-not-allowed bg-[#18181b] border-[#27272a] text-gray-600'
                      : slot.isAvailable
                      ? 'bg-zinc-800/80 border border-zinc-700/50 text-zinc-200 hover:bg-zinc-700/70'
                      : 'bg-zinc-900/30 border border-zinc-900/40 text-zinc-600 line-through cursor-not-allowed'
                  }`}
                >
                  <span>{slot.time}</span>
                  {slot.isBooked ? (
                    <span className="text-[9px] font-normal text-red-400 mt-0.5 leading-none">Booked</span>
                  ) : !slot.isAvailable ? (
                    <span className="text-[9px] font-normal text-zinc-700 mt-0.5 leading-none">Unavailable</span>
                  ) : null}
                </button>
              )
            })}
          </div>

          {/* Pricing parameters */}
          <div className="space-y-3.5 border-t border-surface-border pt-5 mb-6">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Price per hour</span>
              <span className="font-semibold text-zinc-200">{venue.priceSomoni} TJS</span>
            </div>
            <div className="flex items-center justify-between text-sm font-bold">
              <span>Total</span>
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
            Book Now
          </button>
          
          <p className="text-center text-[10px] text-zinc-500 mt-4 leading-relaxed">
            Instant confirmation • Free cancellation up to 24h
          </p>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Review list — takes 2/3 */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-zinc-50 tracking-tight">
            Отзывы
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
                  Confirm Booking Slot
                </span>
                <h3 className="text-xl font-bold text-zinc-50 mb-1">
                  Finalize Reservation
                </h3>
                <p className="text-xs text-zinc-400 mb-6">
                  Selected Slot: <span className="text-accent font-semibold">{selectedSlot}</span>
                </p>

                <form onSubmit={handleBookNowSubmit} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label htmlFor="checkout-name" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                      Full Name
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      placeholder="e.g. Siyovush"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-10 rounded-md border border-surface-border bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                      Phone Number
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
                    {isSubmitting ? 'Confirming booking...' : `Pay & Reserve • ${venue.priceSomoni} TJS`}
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
                  Booking Confirmed!
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed max-w-xs mx-auto mb-6">
                  Your reservation at <span className="text-zinc-100 font-semibold">{venue.name}</span> for <span className="text-accent font-semibold">{selectedSlot}</span> has been confirmed.
                </p>
                
                <button
                  onClick={handleClose}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-zinc-800 border border-surface-border px-6 text-sm font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
