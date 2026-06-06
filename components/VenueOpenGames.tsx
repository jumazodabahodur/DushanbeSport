'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

interface Participant { id: number; name: string }
interface Game {
  id: number
  date: string
  timeSlot: string
  totalPlayers: number
  level: string
  note?: string | null
  organizerName: string
  status: string
  spotsLeft: number
  participants: Participant[]
}

const LEVEL_LABELS: Record<string, string> = {
  any: 'Любой', beginner: 'Новичок', intermediate: 'Средний', advanced: 'Продвинутый',
}

function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', weekday: 'short' })
}

export default function VenueOpenGames({ venueId, venueName }: { venueId: number; venueName: string }) {
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/games?venueId=${venueId}&status=open`)
      .then((r) => r.json())
      .then((d) => setGames(d.games ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [venueId])

  if (loading || games.length === 0) return null

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 border-t border-surface-border">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[11px] font-bold text-accent uppercase tracking-widest mb-1">Открытые матчи</p>
          <h2 className="text-lg font-bold text-zinc-50">Нужны игроки на {venueName}</h2>
        </div>
        <Link href="/games" className="text-xs font-semibold text-accent hover:underline">
          Все матчи →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {games.slice(0, 3).map((g) => (
          <div key={g.id} className="rounded-xl border border-surface-border bg-surface/60 p-4 hover:border-accent/30 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-bold text-zinc-50">{formatDate(g.date)} · {g.timeSlot}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{LEVEL_LABELS[g.level]}</p>
              </div>
              <span className="rounded bg-accent/10 border border-accent/20 px-2 py-0.5 text-[10px] font-bold text-accent">
                {g.spotsLeft} мест
              </span>
            </div>

            <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden mb-3">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${(g.participants.length / g.totalPlayers) * 100}%` }}
              />
            </div>

            <div className="flex items-center justify-between">
              <p className="text-[11px] text-zinc-600">{g.participants.length}/{g.totalPlayers} игроков</p>
              <Link href="/games"
                className="h-7 rounded-md bg-accent px-3 text-[11px] font-bold text-black hover:bg-accent-hover transition-colors flex items-center cursor-pointer">
                Вступить
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
