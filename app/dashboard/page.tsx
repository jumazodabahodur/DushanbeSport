'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth, AuthUser } from '@/components/AuthContext'
import VenueManager from '@/components/VenueManager'
import ProfileEditor from '@/components/ProfileEditor'
import { useLanguage } from '@/context/LanguageContext'

interface BookingWithVenue {
  id: number
  date: string
  timeSlot: string
  guestName: string
  guestPhone: string
  venue: { id: number; name: string; address: string }
  players: { id: number; name: string; contact: string }[]
}

type NavItem = 'bookings' | 'profile' | 'history' | 'search' | 'venues'

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

export default function DashboardPage() {
  const { user, isLoading, logout } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()
  const [activeNav, setActiveNav] = useState<NavItem>('bookings')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [myBookings, setMyBookings] = useState<BookingWithVenue[]>([])
  const [bookingsLoading, setBookingsLoading] = useState(true)
  const [savedVenues, setSavedVenues] = useState<{ id: number; name: string; address: string; priceSomoni: number; images: string[] }[]>([])
  const [savedLoading, setSavedLoading] = useState(true)

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login')
    }
  }, [user, isLoading, router])

  // Load real bookings from API
  useEffect(() => {
    if (!user) return
    setBookingsLoading(true)
    fetch('/api/bookings')
      .then((r) => r.json())
      .then((data) => setMyBookings(data.bookings ?? []))
      .catch(() => {})
      .finally(() => setBookingsLoading(false))
  }, [user])

  // Load saved (favorited) venues
  useEffect(() => {
    if (!user) return
    setSavedLoading(true)
    fetch('/api/favorites?include=venue')
      .then((r) => r.json())
      .then((data) => setSavedVenues(data.venues ?? []))
      .catch(() => {})
      .finally(() => setSavedLoading(false))
  }, [user])

  const handleUnsave = async (venueId: number) => {
    await fetch(`/api/favorites/${venueId}`, { method: 'DELETE' }).catch(() => {})
    setSavedVenues((prev) => prev.filter((v) => v.id !== venueId))
  }

  const handleCancelBooking = async (id: number) => {
    if (!confirm(t('dashboard.cancelConfirm'))) return
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to cancel')
      setMyBookings((prev) => prev.filter((b) => b.id !== id))
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to cancel booking')
    }
  }

  const now = new Date()
  const upcomingBookings = myBookings.filter(
    (b) => new Date(`${b.date}T${b.timeSlot}:00`) > now
  )
  const pastBookings = myBookings.filter(
    (b) => new Date(`${b.date}T${b.timeSlot}:00`) <= now
  )

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="h-8 w-8 animate-spin text-accent" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-zinc-500">{t('dashboard.loadingDash')}</p>
        </div>
      </div>
    )
  }

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-background flex">

      {/* ── Sidebar ── */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-surface border-r border-surface-border transition-transform duration-300 lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo */}
        <div className="flex items-center gap-2 px-6 py-5 border-b border-surface-border">
          <Link href="/" className="text-lg font-bold tracking-tight select-none">
            <span className="text-foreground">Dushanbe</span>
            <span className="text-accent">Sports</span>
          </Link>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {[
            { key: 'bookings', label: t('nav.bookings'), icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
            { key: 'venues', label: t('dashboard.manageVenues'), icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg> },
            { key: 'profile', label: t('nav.profile'), icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> },
            { key: 'history', label: t('dashboard.history'), icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => { setActiveNav(item.key as NavItem); setSidebarOpen(false) }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                activeNav === item.key
                  ? 'bg-accent/15 text-accent border border-accent/20'
                  : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}

          <div className="pt-4 pb-1">
            <p className="px-3 text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2">{t('dashboard.discover')}</p>
            <Link
              href="/venues"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200 transition-all cursor-pointer"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              {t('nav.venues')}
            </Link>
            <Link
              href="/support"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200 transition-all cursor-pointer"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              {t('dashboard.support')}
            </Link>
          </div>
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-surface-border">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-500 hover:bg-red-950/30 hover:text-red-400 transition-all cursor-pointer"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {t('dashboard.logout')}
          </button>
        </div>
      </aside>

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top Bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 border-b border-surface-border bg-background/90 backdrop-blur-md">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-lg font-bold text-zinc-50">
              {activeNav === 'bookings' && 'My Bookings'}
              {activeNav === 'venues' && 'Manage Venues'}
              {activeNav === 'profile' && 'Profile'}
              {activeNav === 'history' && 'History'}
              {activeNav === 'search' && 'Search Venues'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/venues"
              className="hidden sm:inline-flex items-center gap-1.5 h-8 rounded-lg bg-accent/10 border border-accent/20 px-3 text-xs font-semibold text-accent hover:bg-accent/20 transition-colors cursor-pointer"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {t('dashboard.hostField')}
            </Link>
            {/* Avatar */}
            <div className="h-9 w-9 rounded-full bg-accent flex items-center justify-center text-sm font-bold text-black cursor-pointer shadow-lg shadow-accent/20">
              {user.initials}
            </div>
          </div>
        </div>

        {/* ── Page Content ── */}
        <main className="flex-1 overflow-y-auto p-6">

          {/* MY BOOKINGS TAB */}
          {activeNav === 'bookings' && (
            <div className="space-y-8">

              {/* Upcoming Matches */}
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-base font-bold text-zinc-50">{t('dashboard.upcomingMatches')}</h2>
                  {!bookingsLoading && (
                    <span className="rounded-full bg-accent/15 border border-accent/25 px-2.5 py-0.5 text-[10px] font-bold text-accent">
                      {upcomingBookings.length} {t('dashboard.active')}
                    </span>
                  )}
                </div>

                {bookingsLoading ? (
                  <div className="flex items-center gap-2 text-sm text-zinc-500 py-6">
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {t('dashboard.loadingBookings')}
                  </div>
                ) : upcomingBookings.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-surface-border p-8 text-center">
                    <p className="text-sm text-zinc-500 mb-3">{t('dashboard.noUpcoming')}</p>
                    <Link href="/venues" className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-bold text-black hover:bg-accent-hover transition-colors">
                      {t('dashboard.bookVenue')}
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {upcomingBookings.map((b) => {
                      const matchTime = new Date(`${b.date}T${b.timeSlot}:00`)
                      const canCancel = matchTime > new Date(Date.now() + 60 * 60 * 1000)
                      return (
                        <div key={b.id} className="rounded-xl border border-surface-border bg-surface p-5 flex items-start gap-4 hover:border-zinc-700 transition-colors">
                          <div className="h-10 w-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2h2" />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <p className="text-sm font-bold text-zinc-50 leading-snug">{b.venue.name}</p>
                              <span className="rounded bg-emerald-900/60 border border-emerald-700/30 px-1.5 py-0.5 text-[9px] font-bold text-emerald-400 shrink-0">{t('dashboard.confirmed')}</span>
                            </div>
                            <p className="text-[11px] text-zinc-500 mb-2 truncate">{b.venue.address}</p>
                            <div className="flex items-center gap-3 text-[11px] text-zinc-400 mb-3">
                              <span className="flex items-center gap-1">
                                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                {formatDate(b.date)}
                              </span>
                              <span className="flex items-center gap-1">
                                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                {b.timeSlot}
                              </span>
                              {b.players.length > 0 && (
                                <span className="flex items-center gap-1">
                                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                  {b.players.length} player{b.players.length !== 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                            {canCancel && (
                              <button
                                type="button"
                                onClick={() => handleCancelBooking(b.id)}
                                className="text-[10px] font-semibold text-red-400 hover:text-red-300 hover:underline cursor-pointer transition-colors"
                              >
                                {t('dashboard.cancelBooking')}
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>

              {/* CTA + Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Book next game */}
                <div className="md:col-span-2 rounded-xl border border-surface-border bg-surface p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-zinc-50 mb-2">{t('dashboard.bookNextGame')}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                      {t('dashboard.bookNextGameDesc')}{' '}
                      <span className="text-accent">{t('dashboard.quickBooking')}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link href="/venues" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-bold text-black hover:bg-accent-hover transition-colors cursor-pointer">
                      {t('buttons.browseVenues')}
                    </Link>
                    <Link href="/venues" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-surface-border bg-zinc-900 px-4 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer">
                      {t('buttons.viewMap')}
                    </Link>
                  </div>
                </div>

                {/* Monthly Stats */}
                <div className="rounded-xl bg-accent p-6 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-black/60 uppercase tracking-widest mb-3">{t('dashboard.myStats')}</p>
                    <p className="text-5xl font-extrabold text-black leading-none mb-1">{myBookings.length}</p>
                    <p className="text-xs text-black/70 font-medium">{t('dashboard.totalBookings')}</p>
                  </div>
                  <div className="flex items-center gap-1 mt-4 text-xs font-bold text-black/80">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {upcomingBookings.length} {t('dashboard.upcoming')}
                  </div>
                </div>
              </div>

              {/* Past Matches */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-zinc-50">{t('dashboard.pastMatches')}</h2>
                  <button type="button" onClick={() => setActiveNav('history')} className="text-xs font-semibold text-accent hover:underline cursor-pointer">
                    {t('dashboard.viewAllHistory')}
                  </button>
                </div>

                {pastBookings.length === 0 ? (
                  <p className="text-sm text-zinc-500 py-4">{t('dashboard.noPastBookings')}</p>
                ) : (
                  <div className="rounded-xl border border-surface-border overflow-hidden">
                    {pastBookings.slice(0, 5).map((b, i) => (
                      <div key={b.id} className={`flex items-center gap-4 px-5 py-4 hover:bg-zinc-800/40 transition-colors ${i !== Math.min(pastBookings.length, 5) - 1 ? 'border-b border-surface-border' : ''}`}>
                        <div className="h-9 w-9 rounded-full bg-zinc-800 border border-surface-border flex items-center justify-center text-zinc-500 shrink-0">
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-zinc-200 leading-snug">{b.venue.name}</p>
                          <p className="text-[11px] text-zinc-500">{formatDate(b.date)} · {b.timeSlot}</p>
                        </div>
                        <span className="hidden sm:block rounded bg-zinc-800 border border-surface-border px-2 py-0.5 text-[10px] font-semibold text-zinc-400">
                          {t('dashboard.completed')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* PROFILE TAB */}
          {activeNav === 'profile' && (
            <div className="space-y-8">
              <ProfileEditor user={user} onUpdate={(updatedUser: AuthUser) => {
                window.location.reload()
              }} />

              {/* Saved Venues */}
              <div className="rounded-2xl border border-surface-border bg-surface/30 p-6">
                <div className="flex items-center gap-3 mb-5">
                  <svg className="h-5 w-5 text-rose-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  <h2 className="text-base font-bold text-zinc-50">{t('dashboard.savedVenues')}</h2>
                  {!savedLoading && (
                    <span className="rounded-full bg-rose-500/15 border border-rose-500/25 px-2.5 py-0.5 text-[10px] font-bold text-rose-400">
                      {savedVenues.length}
                    </span>
                  )}
                </div>

                {savedLoading ? (
                  <div className="flex items-center gap-2 text-sm text-zinc-500 py-4">
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {t('dashboard.loading')}
                  </div>
                ) : savedVenues.length === 0 ? (
                  <div className="text-center py-8">
                    <svg className="mx-auto h-10 w-10 text-zinc-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    <p className="text-sm font-semibold text-zinc-400">{t('dashboard.noSaved')}</p>
                    <p className="text-xs text-zinc-600 mt-1">{t('dashboard.noSavedDesc')}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {savedVenues.map((v) => (
                      <div key={v.id} className="group flex flex-col overflow-hidden rounded-xl border border-surface-border bg-surface hover:border-zinc-600 transition-all">
                        {/* Image */}
                        <div className="relative aspect-video bg-zinc-900 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={v.images[0] || 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400&q=80'}
                            alt={v.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {/* Unsave button */}
                          <button
                            type="button"
                            onClick={() => handleUnsave(v.id)}
                            title="Remove from saved"
                            className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-rose-400 hover:bg-black/80 hover:text-rose-300 transition-all cursor-pointer"
                          >
                            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                          </button>
                          <div className="absolute bottom-2 right-2">
                            <span className="rounded bg-accent px-2 py-0.5 text-[10px] font-bold text-black">
                              {v.priceSomoni} TJS/hr
                            </span>
                          </div>
                        </div>
                        {/* Content */}
                        <div className="p-4 flex flex-col flex-1">
                          <p className="text-sm font-bold text-zinc-50 leading-snug mb-1 truncate">{v.name}</p>
                          <p className="text-xs text-zinc-500 truncate mb-3">{v.address}</p>
                          <Link
                            href={`/venues/${v.id}`}
                            className="mt-auto w-full h-8 rounded-md bg-accent/10 border border-accent/20 text-xs font-semibold text-accent hover:bg-accent hover:text-black transition-all flex items-center justify-center cursor-pointer"
                          >
                            {t('dashboard.bookNow')}
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* HISTORY TAB */}
          {activeNav === 'history' && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-500">{t('dashboard.historyTotal')} — {myBookings.length}.</p>
              {bookingsLoading ? (
                <div className="flex items-center gap-2 text-sm text-zinc-500 py-6">
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {t('dashboard.loading')}
                </div>
              ) : myBookings.length === 0 ? (
                <div className="rounded-xl border border-dashed border-surface-border p-8 text-center">
                  <p className="text-sm text-zinc-500">{t('dashboard.noBookingsYet')}</p>
                </div>
              ) : (
                <div className="rounded-xl border border-surface-border overflow-hidden">
                  {myBookings.map((b, i) => {
                    const isUpcoming = new Date(`${b.date}T${b.timeSlot}:00`) > now
                    return (
                      <div key={b.id} className={`flex items-center gap-4 px-5 py-4 hover:bg-zinc-800/40 transition-colors ${i !== myBookings.length - 1 ? 'border-b border-surface-border' : ''}`}>
                        <div className="h-9 w-9 rounded-full bg-zinc-800 border border-surface-border flex items-center justify-center text-zinc-500 shrink-0">
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-zinc-200">{b.venue.name}</p>
                          <p className="text-[11px] text-zinc-500">{formatDate(b.date)} · {b.timeSlot} · {b.venue.address}</p>
                        </div>
                        <span className={`rounded px-2 py-0.5 text-[10px] font-bold border ${
                          isUpcoming
                            ? 'bg-emerald-900/50 border-emerald-700/30 text-emerald-400'
                            : 'bg-zinc-800 border-surface-border text-zinc-400'
                        }`}>
                          {isUpcoming ? t('dashboard.upcomingBadge') : t('dashboard.completed')}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* VENUE MANAGER TAB */}
          {activeNav === 'venues' && <VenueManager />}
        </main>

        {/* Footer */}
        <footer className="border-t border-surface-border px-6 py-8 bg-surface/30">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
            <div>
              <p className="text-base font-bold text-zinc-50 mb-2">DushanbeSports</p>
              <p className="text-xs text-zinc-500 leading-relaxed">The ultimate sports booking experience in Dushanbe. Connect with high-quality facilities and athletes near you.</p>
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Neighborhoods</p>
              {['Sino', 'Somoni', 'Firdavsi', 'Shohmansur'].map((n) => (
                <Link key={n} href="/venues" className="block text-xs text-zinc-500 hover:text-accent transition-colors mb-1.5">{n} Neighborhood</Link>
              ))}
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Legal</p>
              {['Privacy Policy', 'Terms of Service', 'Support'].map((l) => (
                <a key={l} href="#" className="block text-xs text-zinc-500 hover:text-accent transition-colors mb-1.5">{l}</a>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-zinc-700 border-t border-surface-border pt-4">
            © 2024 Dushanbe Sports Booking. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  )
}
