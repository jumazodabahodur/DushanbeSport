'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Venue } from '@/types'
import { useLanguage } from '@/context/LanguageContext'
import { getSlotWeather } from '@/lib/weather'
import { useAuth } from '@/components/AuthContext'

interface Player {
  name: string
  contact: string
}

interface BookingModalProps {
  venue: Venue | null
  isOpen: boolean
  onClose: () => void
}

export default function BookingModal({ venue, isOpen, onClose }: BookingModalProps) {
  const queryClient = useQueryClient()
  const { t } = useLanguage()
  const { user, isLoading: authLoading } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [selectedSlot, setSelectedSlot] = useState('')
  const [players, setPlayers] = useState<Player[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  // Swedish locale sv-SE produces YYYY-MM-DD
  const todayDate = React.useMemo(() => {
    const today = new Date()
    const yyyy = today.getFullYear()
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const dd = String(today.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }, [])

  // Fetch slot status for the selected date
  const { data: venueData } = useQuery({
    queryKey: ['venue', venue?.id, todayDate],
    queryFn: async () => {
      const res = await fetch(`/api/venues/${venue?.id}?date=${todayDate}`)
      if (!res.ok) throw new Error('Failed to fetch slots')
      return res.json()
    },
    enabled: !!venue && isOpen,
    initialData: venue ? {
      ...venue,
      slots: venue.availableSlots.map(slot => ({ time: slot, isBooked: false }))
    } : undefined
  })

  if (!isOpen || !venue) return null

  // ── Auth gate ──────────────────────────────────────────────────────────────
  if (authLoading) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl border border-surface-border bg-surface p-8 flex justify-center">
        <svg className="h-7 w-7 animate-spin text-accent" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
      </div>
    </div>
  )

  if (!user) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-xl border border-surface-border bg-surface p-8 text-center shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-200 cursor-pointer">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
        <div className="h-14 w-14 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
          <svg className="h-7 w-7 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
        </div>
        <h3 className="text-lg font-bold text-zinc-50 mb-2">Войдите чтобы забронировать</h3>
        <p className="text-sm text-zinc-500 mb-6">Для бронирования площадки необходим аккаунт. Это займёт меньше минуты.</p>
        <div className="flex flex-col gap-3">
          <Link href="/login" onClick={onClose}
            className="w-full h-10 rounded-lg bg-accent text-sm font-bold text-black hover:bg-accent-hover transition-colors flex items-center justify-center">
            Войти в аккаунт
          </Link>
          <Link href="/register" onClick={onClose}
            className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors flex items-center justify-center">
            Зарегистрироваться
          </Link>
        </div>
      </div>
    </div>
  )
  // ── End auth gate ──────────────────────────────────────────────────────────

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSlot) {
      alert('Please select a time slot!')
      return
    }
    
    setIsSubmitting(true)
    
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          venueId: venue.id,
          date: todayDate,
          timeSlot: selectedSlot,
          guestName: name,
          guestPhone: phone,
          players: players.length > 0 ? players : undefined,
        }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || 'Failed to complete booking')
      }

      queryClient.invalidateQueries({ queryKey: ['venue', venue.id, todayDate] })
      setSuccess(true)
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Failed to complete booking')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    // Reset state on close
    setName('')
    setPhone('')
    setSelectedSlot('')
    setPlayers([])
    setSuccess(false)
    onClose()
  }

  const addPlayer = () => {
    setPlayers([...players, { name: '', contact: '' }])
  }

  const removePlayer = (index: number) => {
    setPlayers(players.filter((_, i) => i !== index))
  }

  const updatePlayer = (index: number, field: keyof Player, value: string) => {
    const updated = [...players]
    updated[index] = { ...updated[index], [field]: value }
    setPlayers(updated)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-md overflow-hidden rounded-xl border border-surface-border bg-surface p-6 shadow-2xl transition-all sm:p-8">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-100 cursor-pointer"
          aria-label="Close modal"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {!success ? (
          <div>
            <span className="inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent mb-2">
              {t('booking.flow')}
            </span>
            <h2 className="text-xl font-bold text-zinc-50 mb-1">
              {t('booking.bookYourGame')}
            </h2>
            <p className="text-sm text-zinc-400 mb-6">
              {t('booking.at')} <span className="text-zinc-200 font-medium">{venue.name}</span>
            </p>

            <form onSubmit={handleBooking} className="space-y-5">
              {/* Name */}
              <div>
                <label htmlFor="user-name" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  {t('profile.fullName')}
                </label>
                <input
                  id="user-name"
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
                <label htmlFor="user-phone" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  {t('auth.phone')}
                </label>
                <input
                  id="user-phone"
                  type="tel"
                  required
                  placeholder={t('booking.playerContact')}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 rounded-md border border-surface-border bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none"
                />
              </div>

              {/* Slot Selection */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  {t('booking.selectSlot')}
                </label>
                {venueData?.availableSlots && venueData.availableSlots.length > 0 ? (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {venueData.availableSlots.map((slot: string) => {
                        const isSelected = selectedSlot === slot
                        const apiSlot = venueData.slots?.find((s: any) => s.time === slot)
                        const isBooked = apiSlot ? apiSlot.isBooked : false
                        const isDisabled = isBooked
                        const weather = getSlotWeather(slot)

                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isDisabled}
                            onClick={() => setSelectedSlot(slot)}
                            className={`h-12 rounded-lg flex flex-col items-center justify-center gap-0.5 text-xs font-medium transition-all cursor-pointer border ${
                              isSelected
                                ? weather?.alert === 'hot'
                                  ? 'bg-red-900/60 border-red-600/60 text-red-200 ring-1 ring-red-500/30'
                                  : weather?.alert === 'perfect'
                                  ? 'bg-accent/20 border-accent text-white ring-2 ring-accent/30'
                                  : 'bg-accent border-accent text-black font-semibold ring-2 ring-accent/30'
                                : isBooked
                                ? 'opacity-40 cursor-not-allowed bg-zinc-900 border-zinc-800 text-zinc-600 line-through'
                                : weather?.alert === 'hot'
                                ? 'bg-red-950/20 border-red-900/30 text-zinc-300 hover:bg-red-950/40'
                                : weather?.alert === 'perfect'
                                ? 'bg-accent/5 border-accent/25 text-zinc-200 hover:bg-accent/15 hover:border-accent/50'
                                : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:text-zinc-50'
                            }`}
                          >
                            <span className="font-semibold leading-none">{slot}</span>
                            {weather && !isBooked && (
                              <span className={`text-[9px] leading-none flex items-center gap-0.5 ${
                                weather.alert === 'hot'
                                  ? 'text-orange-400'
                                  : weather.alert === 'perfect'
                                  ? 'text-accent'
                                  : 'text-zinc-500'
                              }`}>
                                <span>{weather.emoji}</span>
                                <span>+{weather.temp}°</span>
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>

                    {/* Alert banner for selected slot */}
                    {selectedSlot && (() => {
                      const w = getSlotWeather(selectedSlot)
                      if (!w?.alert) return null
                      if (w.alert === 'hot') return (
                        <div className="mt-2 rounded-lg border border-red-700/40 bg-red-950/40 px-3 py-2 flex items-center gap-2">
                          <span className="text-base leading-none">⚠️</span>
                          <div>
                            <p className="text-[11px] font-bold text-red-400">{t('weather.tooHot')} +{w.temp}°C</p>
                            <p className="text-[10px] text-red-300/60">{t('weather.recommendIndoor')}</p>
                          </div>
                        </div>
                      )
                      if (w.alert === 'perfect') return (
                        <div className="mt-2 rounded-lg border border-accent/35 px-3 py-2 flex items-center gap-2"
                             style={{ background: 'rgba(34,197,94,0.07)' }}>
                          <span className="text-base leading-none">✨</span>
                          <div>
                            <p className="text-[11px] font-bold text-accent">{t('weather.perfect')}</p>
                            <p className="text-[10px] text-accent/55">+{w.temp}°C — {t('weather.perfectDesc')}</p>
                          </div>
                        </div>
                      )
                      return null
                    })()}
                  </>
                ) : (
                  <p className="text-sm text-zinc-500 italic">{t('booking.noSlots')}</p>
                )}
              </div>

              {/* Teammates Roster */}
              <div className="border-t border-surface-border pt-4 mt-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    {t('booking.inviteTeammates')}
                  </label>
                  <button
                    type="button"
                    onClick={addPlayer}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-hover transition-colors cursor-pointer"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    {t('booking.addPlayer')}
                  </button>
                </div>

                {players.length === 0 && (
                  <p className="text-xs text-zinc-500 italic mb-3">
                    {t('booking.noTeammates')}
                  </p>
                )}

                <div className="space-y-3">
                  {players.map((player, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder={t('booking.playerName')}
                          value={player.name}
                          onChange={(e) => updatePlayer(index, 'name', e.target.value)}
                          className="h-9 rounded-md border border-surface-border bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder={t('booking.playerContact')}
                          value={player.contact}
                          onChange={(e) => updatePlayer(index, 'contact', e.target.value)}
                          className="h-9 rounded-md border border-surface-border bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removePlayer(index)}
                        className="h-9 px-2 text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>

                {players.length > 0 && (
                  <p className="text-xs text-zinc-500 mt-3">
                    {players.length} {players.length !== 1 ? t('booking.teammates') : t('booking.teammate')} {t('booking.willBeNotified')}
                  </p>
                )}
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-md bg-accent px-4 text-sm font-bold text-black transition-all hover:bg-accent-hover active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-4 cursor-pointer"
              >
                {isSubmitting ? t('booking.processing') : `${t('booking.confirmBtn')} • ${venue.priceSomoni} TJS`}
              </button>
            </form>
          </div>
        ) : (
          /* Success State */
          <div className="py-4">
            {/* Check icon + title */}
            <div className="text-center mb-5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 mb-4 text-accent">
                <svg className="h-7 w-7 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-zinc-50 mb-1">{t('booking.bookedTitle')}</h2>
              <p className="text-sm text-zinc-400">
                <span className="text-zinc-200 font-medium">{venue.name}</span>
                {' · '}
                <span className="text-accent font-semibold">{selectedSlot}</span>
              </p>
            </div>

            {/* Notify players block */}
            {players.length > 0 && (
              <div className="rounded-xl border border-surface-border bg-zinc-900/60 p-4 mb-5">
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">
                  Уведоми своих игроков
                </p>

                {/* Message preview */}
                <div className="rounded-lg bg-black/40 border border-zinc-800 p-3 mb-3 text-xs text-zinc-300 leading-relaxed font-mono whitespace-pre-line select-all">
{`⚽ Привет! Я забронировал поле.

🏟️ ${venue.name}
📅 ${todayDate}  🕐 ${selectedSlot}

Жду тебя! 🤝
— ${name}`}
                </div>

                {/* Copy button */}
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `⚽ Привет! Я забронировал поле.\n\n🏟️ ${venue.name}\n📅 ${todayDate}  🕐 ${selectedSlot}\n\nЖду тебя! 🤝\n— ${name}`
                    )
                  }}
                  className="w-full h-8 rounded-lg border border-zinc-700 bg-zinc-800 text-xs font-semibold text-zinc-300 hover:bg-zinc-700 hover:text-zinc-100 transition-colors cursor-pointer mb-3 flex items-center justify-center gap-1.5"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Скопировать сообщение
                </button>

                {/* Per-player Telegram + WhatsApp links */}
                <div className="space-y-2">
                  {players.map((p, i) => {
                    const raw = p.contact.trim()
                    const msgText = encodeURIComponent(
                      `⚽ Привет! Я забронировал поле.\n\n🏟️ ${venue.name}\n📅 ${todayDate}  🕐 ${selectedSlot}\n\nЖду тебя! 🤝\n— ${name}`
                    )
                    const waPhone = raw.replace(/[^\d]/g, '')
                    const waHref = `https://wa.me/${waPhone}?text=${msgText}`

                    return (
                      <a
                        key={i}
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-lg border border-surface-border bg-surface px-3 py-2 hover:border-[#25D366]/40 hover:bg-[#25D366]/5 transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="h-7 w-7 rounded-full bg-zinc-700 flex items-center justify-center text-zinc-300 text-xs font-bold shrink-0">
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-zinc-200 truncate">{p.name}</p>
                            <p className="text-[10px] text-zinc-500 truncate">{p.contact}</p>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-[#25D366] flex items-center gap-1.5 shrink-0">
                          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                          </svg>
                          WhatsApp
                        </span>
                      </a>
                    )
                  })}
                </div>
                <p className="text-[10px] text-zinc-600 mt-2 text-center">
                  WhatsApp откроется с готовым сообщением
                </p>
              </div>
            )}

            <button
              onClick={handleClose}
              className="w-full h-10 rounded-lg bg-zinc-800 border border-surface-border text-sm font-semibold text-zinc-100 transition-colors hover:bg-zinc-700 cursor-pointer"
            >
              {t('booking.backHome')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
