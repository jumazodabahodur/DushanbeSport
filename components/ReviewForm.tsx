'use client'

import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ReviewFormProps {
  venueId: number
  onSuccess: () => void
}

export default function ReviewForm({ venueId, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [guestName, setGuestName] = useState('')
  const [text, setText] = useState('')
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 200 * 1024 * 1024) {
      setError('Видео слишком большое. Максимум 200 МБ.')
      return
    }
    setVideoFile(file)
    setVideoPreview(URL.createObjectURL(file))
    setError(null)
  }

  const removeVideo = () => {
    setVideoFile(null)
    if (videoPreview) URL.revokeObjectURL(videoPreview)
    setVideoPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (rating === 0) { setError('Выберите оценку'); return }
    if (!guestName.trim()) { setError('Введите ваше имя'); return }

    setSubmitting(true)
    setError(null)

    try {
      // 1. Upload video if provided
      let videoUrl: string | null = null
      if (videoFile) {
        setUploading(true)
        const fd = new FormData()
        fd.append('file', videoFile)
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: fd })
        if (!uploadRes.ok) {
          const uploadErr = await uploadRes.json()
          throw new Error(uploadErr.error || 'Ошибка загрузки видео')
        }
        const uploadData = await uploadRes.json()
        videoUrl = uploadData.url
        setUploading(false)
      }

      // 2. Submit review
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ venueId, guestName: guestName.trim(), rating, text: text.trim(), videoUrl }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Ошибка при отправке отзыва')
      }

      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        setRating(0)
        setGuestName('')
        setText('')
        removeVideo()
        onSuccess()
      }, 1800)
    } catch (err: any) {
      setError(err.message)
      setUploading(false)
    } finally {
      setSubmitting(false)
    }
  }

  const stars = [1, 2, 3, 4, 5]
  const displayRating = hovered || rating

  return (
    <div className="rounded-2xl border border-surface-border bg-surface/40 backdrop-blur-sm p-6">
      <h3 className="text-base font-bold text-zinc-100 mb-1">Оставить отзыв</h3>
      <p className="text-xs text-zinc-500 mb-5">Поделитесь впечатлением и загрузите видео с игры</p>

      <AnimatePresence mode="wait">
        {success ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center py-8 text-center"
          >
            <div className="h-14 w-14 rounded-full bg-accent/15 flex items-center justify-center mb-4">
              <svg className="h-7 w-7 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-zinc-100">Отзыв опубликован!</p>
            <p className="text-xs text-zinc-500 mt-1">Спасибо за оценку площадки</p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            className="space-y-4"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Star rating */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">
                Оценка
              </label>
              <div className="flex gap-1">
                {stars.map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    onClick={() => setRating(star)}
                    className="text-2xl leading-none transition-transform hover:scale-110 cursor-pointer"
                  >
                    <span className={star <= displayRating ? 'text-amber-400' : 'text-zinc-700'}>
                      ★
                    </span>
                  </button>
                ))}
                {rating > 0 && (
                  <span className="ml-2 text-xs text-zinc-400 self-center">
                    {['', 'Плохо', 'Неплохо', 'Хорошо', 'Отлично', 'Превосходно'][rating]}
                  </span>
                )}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
                Ваше имя
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Например: Сиёвуш"
                maxLength={60}
                className="w-full h-10 rounded-lg border border-surface-border bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none transition-colors"
              />
            </div>

            {/* Text */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
                Комментарий <span className="text-zinc-700 normal-case font-normal">(необязательно)</span>
              </label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Как прошла игра? Что понравилось или нет?"
                rows={3}
                maxLength={500}
                className="w-full rounded-lg border border-surface-border bg-black/40 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:border-accent focus:outline-none transition-colors resize-none"
              />
              <p className="text-right text-[10px] text-zinc-600 mt-0.5">{text.length}/500</p>
            </div>

            {/* Video upload */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">
                Видео с поля <span className="text-zinc-700 normal-case font-normal">(необязательно, до 200 МБ)</span>
              </label>

              {videoPreview ? (
                <div className="relative rounded-xl overflow-hidden border border-surface-border bg-black">
                  <video
                    src={videoPreview}
                    controls
                    className="w-full max-h-48 object-contain"
                  />
                  <button
                    type="button"
                    onClick={removeVideo}
                    className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/70 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-black/90 transition-colors cursor-pointer"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <div className="px-3 py-2 text-[10px] text-zinc-500 truncate">{videoFile?.name}</div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-24 rounded-xl border border-dashed border-surface-border hover:border-accent/40 bg-black/20 hover:bg-accent/5 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer group"
                >
                  <svg className="h-6 w-6 text-zinc-600 group-hover:text-accent transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M4 8a2 2 0 012-2h9a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V8z" />
                  </svg>
                  <span className="text-xs text-zinc-500 group-hover:text-zinc-300 transition-colors">
                    Выбрать видео (MP4, WebM, MOV)
                  </span>
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/x-msvideo"
                onChange={handleVideoChange}
                className="hidden"
              />
            </div>

            {/* Error */}
            {error && (
              <p className="text-xs text-red-400 bg-red-950/30 border border-red-800/30 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || rating === 0}
              className="w-full h-11 rounded-lg bg-accent text-sm font-bold text-black transition-all hover:bg-accent-hover active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Загрузка видео...
                </>
              ) : submitting ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Отправка...
                </>
              ) : (
                'Опубликовать отзыв'
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
