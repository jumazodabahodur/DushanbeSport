'use client'

import React, { useState } from 'react'
import { Review } from '@/types'

interface ReviewListProps {
  reviews: Review[]
  avg: number | null
  count: number
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={`text-sm leading-none ${s <= rating ? 'text-amber-400' : 'text-zinc-700'}`}>
          ★
        </span>
      ))}
    </span>
  )
}

function timeAgo(dateStr: Date | string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'только что'
  if (minutes < 60) return `${minutes} мин. назад`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} ч. назад`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} дн. назад`
  return new Date(dateStr).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ReviewList({ reviews, avg, count }: ReviewListProps) {
  const [expandedVideo, setExpandedVideo] = useState<number | null>(null)

  if (count === 0) {
    return (
      <div className="text-center py-10 rounded-2xl border border-dashed border-surface-border bg-surface/20">
        <svg className="mx-auto h-10 w-10 text-zinc-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        <p className="text-sm text-zinc-500">Пока нет отзывов</p>
        <p className="text-xs text-zinc-600 mt-1">Будьте первым — оставьте отзыв после игры!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="flex items-center gap-4 pb-4 border-b border-surface-border">
        <div className="text-center">
          <div className="text-4xl font-extrabold text-white leading-none">
            {avg !== null ? avg.toFixed(1) : '—'}
          </div>
          <div className="mt-1.5">
            <StarDisplay rating={Math.round(avg ?? 0)} />
          </div>
          <div className="text-[10px] text-zinc-500 mt-1">{count} {count === 1 ? 'отзыв' : count < 5 ? 'отзыва' : 'отзывов'}</div>
        </div>

        {/* Rating distribution bars */}
        <div className="flex-1 space-y-1">
          {[5, 4, 3, 2, 1].map((star) => {
            const starCount = reviews.filter((r) => r.rating === star).length
            const pct = count > 0 ? (starCount / count) * 100 : 0
            return (
              <div key={star} className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-500 w-2">{star}</span>
                <span className="text-amber-400 text-[10px] leading-none">★</span>
                <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-[10px] text-zinc-600 w-4 text-right">{starCount}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Review cards */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="rounded-xl border border-surface-border bg-surface/30 p-5">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                {/* Avatar initials */}
                <div className="h-9 w-9 rounded-full bg-accent/15 border border-accent/20 flex items-center justify-center text-xs font-bold text-accent shrink-0">
                  {review.guestName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-200 leading-tight">{review.guestName}</p>
                  <p className="text-[10px] text-zinc-600">{timeAgo(review.createdAt)}</p>
                </div>
              </div>
              <StarDisplay rating={review.rating} />
            </div>

            {review.text && (
              <p className="text-sm text-zinc-400 leading-relaxed mb-3">{review.text}</p>
            )}

            {/* Video player */}
            {review.videoUrl && (
              <div className="mt-2 rounded-xl overflow-hidden border border-surface-border bg-black">
                {expandedVideo === review.id ? (
                  <div className="relative">
                    <video
                      src={review.videoUrl}
                      controls
                      autoPlay
                      className="w-full max-h-72 object-contain"
                    />
                    <button
                      onClick={() => setExpandedVideo(null)}
                      className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/70 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setExpandedVideo(review.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors cursor-pointer group"
                  >
                    <div className="h-10 w-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0 group-hover:bg-accent/20 transition-colors">
                      <svg className="h-5 w-5 text-accent" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-semibold text-zinc-300 group-hover:text-white transition-colors">
                        Видео с поля
                      </p>
                      <p className="text-[10px] text-zinc-600">Нажмите для просмотра</p>
                    </div>
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
