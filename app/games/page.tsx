'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { GameRequest } from '@/types'
import { useAuth } from '@/components/AuthContext'

const LEVEL_LABELS: Record<string, string> = {
  any: 'Любой уровень',
  beginner: 'Новичок',
  intermediate: 'Средний',
  advanced: 'Продвинутый',
}

const LEVEL_COLORS: Record<string, string> = {
  any: 'text-zinc-400 bg-zinc-800 border-zinc-700',
  beginner: 'text-emerald-400 bg-emerald-900/40 border-emerald-700/40',
  intermediate: 'text-yellow-400 bg-yellow-900/40 border-yellow-700/40',
  advanced: 'text-red-400 bg-red-900/40 border-red-700/40',
}

function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'short' })
}

interface GameWithSpots extends GameRequest {
  spotsLeft: number
}

// ── Create Game Modal ─────────────────────────────────────────────────────────
function CreateGameModal({ venues, onClose, onCreated }: {
  venues: { id: number; name: string; address: string }[]
  onClose: () => void
  onCreated: () => void
}) {
  const { user } = useAuth()
  const [venueId, setVenueId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [totalPlayers, setTotalPlayers] = useState('10')
  const [level, setLevel] = useState('any')
  const [note, setNote] = useState('')
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const today = new Date().toISOString().split('T')[0]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ venueId, date, timeSlot, totalPlayers, level, note, organizerName: name, organizerPhone: phone }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Ошибка')
      onCreated()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-surface-border bg-surface shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
          <h2 className="font-bold text-zinc-50">Создать открытый матч</h2>
          <button type="button" onClick={onClose} className="text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Площадка</label>
            <select
              required value={venueId} onChange={(e) => setVenueId(e.target.value)}
              className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 px-3 text-sm text-zinc-200 focus:border-accent focus:outline-none cursor-pointer"
            >
              <option value="">Выбери площадку</option>
              {venues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Дата</label>
              <input required type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 px-3 text-sm text-zinc-200 focus:border-accent focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Время</label>
              <input required type="time" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 px-3 text-sm text-zinc-200 focus:border-accent focus:outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Всего игроков</label>
              <select value={totalPlayers} onChange={(e) => setTotalPlayers(e.target.value)}
                className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 px-3 text-sm text-zinc-200 focus:border-accent focus:outline-none cursor-pointer">
                {[6, 8, 10, 12, 14, 16, 18, 20, 22].map((n) => <option key={n} value={n}>{n} игроков</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Уровень</label>
              <select value={level} onChange={(e) => setLevel(e.target.value)}
                className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 px-3 text-sm text-zinc-200 focus:border-accent focus:outline-none cursor-pointer">
                <option value="any">Любой</option>
                <option value="beginner">Новичок</option>
                <option value="intermediate">Средний</option>
                <option value="advanced">Продвинутый</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Заметка (необязательно)</label>
            <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Берём мяч, нужны бутсы..."
              className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 px-3 text-sm text-zinc-200 placeholder-zinc-600 focus:border-accent focus:outline-none" />
          </div>

          <div className="border-t border-surface-border pt-4">
            <p className="text-xs font-semibold text-zinc-400 mb-3">Твои данные</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Имя</label>
                <input required type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Алишер"
                  className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 px-3 text-sm text-zinc-200 placeholder-zinc-600 focus:border-accent focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Телефон</label>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+992..."
                  className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 px-3 text-sm text-zinc-200 placeholder-zinc-600 focus:border-accent focus:outline-none" />
              </div>
            </div>
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full h-10 rounded-lg bg-accent text-sm font-bold text-black hover:bg-accent-hover disabled:opacity-50 transition-colors cursor-pointer">
            {loading ? 'Создаём...' : 'Создать матч'}
          </button>
        </form>
      </div>
    </div>
  )
}

// ── Join Modal ────────────────────────────────────────────────────────────────
function JoinModal({ game, onClose, onJoined }: {
  game: GameWithSpots
  onClose: () => void
  onJoined: () => void
}) {
  const { user } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`/api/games/${game.id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Ошибка')
      onJoined()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl border border-surface-border bg-surface shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-surface-border">
          <h2 className="font-bold text-zinc-50">Вступить в матч</h2>
          <p className="text-xs text-zinc-500 mt-1">{game.venue?.name} · {formatDate(game.date)} · {game.timeSlot}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Твоё имя</label>
            <input required type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Алишер"
              className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 px-3 text-sm text-zinc-200 placeholder-zinc-600 focus:border-accent focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Телефон</label>
            <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+992..."
              className="w-full h-10 rounded-lg border border-surface-border bg-zinc-900 px-3 text-sm text-zinc-200 placeholder-zinc-600 focus:border-accent focus:outline-none" />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full h-10 rounded-lg bg-accent text-sm font-bold text-black hover:bg-accent-hover disabled:opacity-50 transition-colors cursor-pointer">
            {loading ? 'Вступаем...' : 'Вступить'}
          </button>
        </form>
      </div>
    </div>
  )
}

// ── Game Card ─────────────────────────────────────────────────────────────────
function GameCard({ game, onJoin, isLoggedIn }: { game: GameWithSpots; onJoin: (g: GameWithSpots) => void; isLoggedIn: boolean }) {
  const imageUrl = game.venue?.images?.[0] || 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400&q=80'
  const isFull = game.status === 'full'
  const isCancelled = game.status === 'cancelled'
  const progress = ((game.participants.length) / game.totalPlayers) * 100

  return (
    <div className="rounded-xl border border-surface-border bg-surface overflow-hidden hover:border-zinc-700 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40">
      {/* Image */}
      <div className="relative h-36 overflow-hidden bg-zinc-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={game.venue?.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute top-2.5 left-2.5 right-2.5 flex justify-between">
          <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold border ${LEVEL_COLORS[game.level]}`}>
            {LEVEL_LABELS[game.level]}
          </span>
          {isFull && <span className="rounded-md bg-amber-900/80 border border-amber-700/40 px-2 py-0.5 text-[10px] font-bold text-amber-400">Команда собрана</span>}
          {isCancelled && <span className="rounded-md bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-[10px] font-bold text-zinc-500">Отменён</span>}
        </div>
        <div className="absolute bottom-2.5 left-2.5">
          <p className="text-xs font-bold text-white drop-shadow">{game.venue?.name}</p>
          <p className="text-[10px] text-zinc-300">{game.venue?.address}</p>
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="flex items-center gap-3 text-xs text-zinc-400 mb-3">
          <span className="flex items-center gap-1">
            <svg className="h-3.5 w-3.5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            {formatDate(game.date)}
          </span>
          <span className="flex items-center gap-1">
            <svg className="h-3.5 w-3.5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            {game.timeSlot}
          </span>
        </div>

        {/* Player progress */}
        <div className="mb-3">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-zinc-400">Игроков</span>
            <span className="font-bold text-zinc-200">
              {game.participants.length} / {game.totalPlayers}
              {!isFull && !isCancelled && (
                <span className="text-accent ml-1">({game.spotsLeft} мест)</span>
              )}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>

        {game.note && (
          <p className="text-[11px] text-zinc-500 mb-3 italic">"{game.note}"</p>
        )}

        <div className="flex items-center justify-between">
          <p className="text-[11px] text-zinc-600">Организатор: {game.organizerName}</p>
          {!isFull && !isCancelled ? (
            <button
              type="button"
              onClick={() => onJoin(game)}
              className="h-8 rounded-lg bg-accent px-3 text-xs font-bold text-black hover:bg-accent-hover transition-colors cursor-pointer"
            >
              {isLoggedIn ? 'Вступить' : '🔒 Войти'}
            </button>
          ) : (
            <Link href={`/venues/${game.venueId}`}
              className="h-8 rounded-lg border border-surface-border bg-zinc-900 px-3 text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition-colors flex items-center">
              Площадка
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function GamesPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [games, setGames] = useState<GameWithSpots[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'open' | 'full' | 'all'>('open')
  const [venues, setVenues] = useState<{ id: number; name: string; address: string }[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [joinTarget, setJoinTarget] = useState<GameWithSpots | null>(null)

  const loadGames = useCallback(async () => {
    setLoading(true)
    try {
      const qs = filter === 'all' ? '' : `?status=${filter}`
      const res = await fetch(`/api/games${qs}`)
      const data = await res.json()
      setGames(data.games ?? [])
    } catch {
      setGames([])
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { loadGames() }, [loadGames])

  useEffect(() => {
    fetch('/api/venues').then((r) => r.json()).then((d) => {
      const list = (d.venues ?? d).map((v: { id: number; name: string; address: string; images: string }) => ({
        id: v.id, name: v.name, address: v.address,
      }))
      setVenues(list)
    })
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Header */}
      <div className="border-b border-surface-border bg-surface/30">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <span className="text-[11px] font-bold text-accent uppercase tracking-widest">DushanbeSports</span>
          <h1 className="text-3xl font-extrabold text-zinc-50 mt-1 mb-2">Открытые матчи</h1>
          <p className="text-zinc-500 text-sm mb-6">
            Не хватает игроков? Создай открытый матч — другие присоединятся. <br />
            Или вступи в уже созданный матч рядом с тобой.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => { if (!user) { router.push('/login'); return }; setShowCreate(true) }}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-bold text-black hover:bg-accent-hover transition-colors cursor-pointer"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Создать матч
            </button>
            <div className="flex rounded-lg border border-surface-border overflow-hidden">
              {(['open', 'full', 'all'] as const).map((f) => (
                <button key={f} type="button" onClick={() => setFilter(f)}
                  className={`px-3 h-9 text-xs font-semibold transition-colors cursor-pointer ${filter === f ? 'bg-accent text-black' : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'}`}>
                  {f === 'open' ? 'Открытые' : f === 'full' ? 'Собранные' : 'Все'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-16">
            <svg className="h-8 w-8 animate-spin text-accent" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : games.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <div className="text-5xl mb-4">⚽</div>
            <p className="text-zinc-400 font-semibold mb-2">Открытых матчей пока нет</p>
            <p className="text-zinc-600 text-sm mb-6">Будь первым — создай матч и найди команду</p>
            <button type="button" onClick={() => setShowCreate(true)}
              className="h-9 rounded-lg bg-accent px-4 text-sm font-bold text-black hover:bg-accent-hover transition-colors cursor-pointer">
              Создать матч
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {games.map((g) => (
              <GameCard
                key={g.id}
                game={g}
                isLoggedIn={!!user}
                onJoin={(game) => {
                  if (!user) { router.push('/login'); return }
                  setJoinTarget(game)
                }}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />

      {showCreate && (
        <CreateGameModal
          venues={venues}
          onClose={() => setShowCreate(false)}
          onCreated={loadGames}
        />
      )}
      {joinTarget && (
        <JoinModal
          game={joinTarget}
          onClose={() => setJoinTarget(null)}
          onJoined={loadGames}
        />
      )}
    </div>
  )
}
